-- Server-owned assistant usage metering and refund-review access.
-- Provider prompts, screenshots, transcripts, and answers are never stored here.

CREATE INDEX IF NOT EXISTS usage_events_auto_scan_window_idx
  ON public.usage_events (user_id, occurred_at DESC)
  WHERE event_type = 'auto_scan';

CREATE OR REPLACE FUNCTION public.reserve_assistant_usage(
  p_user_id uuid,
  p_request_id text,
  p_is_paid boolean,
  p_auto_scan boolean,
  p_feature text,
  p_model text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $function$
DECLARE
  v_profile public.profiles%ROWTYPE;
  v_existing public.usage_events%ROWTYPE;
  v_event_id uuid;
  v_now timestamptz := clock_timestamp();
  v_reason text;
  v_request_count integer;
  v_daily_count integer;
  v_scan_count integer;
  v_last_scan timestamptz;
  v_free_remaining integer;
  v_rejection_request_id text;
  v_event_type text := CASE WHEN p_auto_scan THEN 'auto_scan' ELSE 'ai_request' END;
BEGIN
  IF p_user_id IS NULL OR p_request_id IS NULL OR length(trim(p_request_id)) NOT BETWEEN 1 AND 120 THEN
    RAISE EXCEPTION 'Invalid assistant usage reservation';
  END IF;

  SELECT * INTO v_existing
    FROM public.usage_events
    WHERE source = 'desktop_overlay' AND request_id = p_request_id;
  IF FOUND THEN
    IF v_existing.user_id = p_user_id THEN
      RETURN jsonb_build_object('allowed', false, 'duplicate', true, 'status', v_existing.status);
    END IF;
    RETURN jsonb_build_object('allowed', false, 'duplicate', true);
  END IF;

  SELECT * INTO v_profile
    FROM public.profiles
    WHERE id = p_user_id
    FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Assistant profile not found';
  END IF;

  SELECT count(*) INTO v_request_count
    FROM public.usage_events
    WHERE user_id = p_user_id
      AND occurred_at >= v_now - interval '1 minute'
      AND status IN ('started', 'succeeded', 'failed', 'cancelled');
  IF v_request_count >= 60 THEN
    v_reason := 'rate_limit';
  END IF;

  IF v_reason IS NULL THEN
    SELECT count(*) INTO v_daily_count
      FROM public.usage_events
      WHERE user_id = p_user_id
        AND occurred_at >= v_now - interval '24 hours'
        AND status IN ('started', 'succeeded', 'failed', 'cancelled');
    IF v_daily_count >= 500 THEN
      v_reason := 'daily_limit';
    END IF;
  END IF;

  IF v_reason IS NULL AND p_auto_scan THEN
    SELECT count(*), max(occurred_at)
      INTO v_scan_count, v_last_scan
      FROM public.usage_events
      WHERE user_id = p_user_id
        AND event_type = 'auto_scan'
        AND occurred_at >= v_now - interval '1 hour'
        AND status IN ('started', 'succeeded', 'failed', 'cancelled');
    IF v_scan_count >= 60 THEN
      v_reason := 'auto_scan_hourly_limit';
    ELSIF v_last_scan IS NOT NULL AND v_last_scan > v_now - interval '5 seconds' THEN
      v_reason := 'auto_scan_interval';
    END IF;
  END IF;

  IF v_reason IS NULL AND NOT coalesce(p_is_paid, false) AND v_profile.free_ai_uses >= 5 THEN
    v_reason := 'free_usage_limit';
  END IF;

  IF v_reason IS NOT NULL THEN
    v_rejection_request_id := CASE
      WHEN v_reason IN ('rate_limit', 'daily_limit', 'auto_scan_hourly_limit', 'auto_scan_interval', 'free_usage_limit')
        THEN 'rejected-' || p_user_id::text || '-' || floor(extract(epoch FROM v_now) / 60)::bigint::text
      ELSE p_request_id
    END;
    INSERT INTO public.usage_events AS existing (
      request_id, user_id, event_type, status, source, feature, model, metadata, occurred_at
    ) VALUES (
      v_rejection_request_id, p_user_id, v_event_type, 'rejected', 'desktop_overlay', p_feature, p_model,
      jsonb_build_object('auto_scan', p_auto_scan, 'useful_answer', false, 'rejection_code', v_reason, 'rejection_count', 1), v_now
    ) ON CONFLICT (source, request_id) DO UPDATE
      SET metadata = existing.metadata || jsonb_build_object(
        'rejection_count', coalesce((existing.metadata ->> 'rejection_count')::integer, 1) + 1
      );
    RETURN jsonb_build_object('allowed', false, 'reason', v_reason);
  END IF;

  IF NOT coalesce(p_is_paid, false) THEN
    UPDATE public.profiles
      SET free_ai_uses = free_ai_uses + 1
      WHERE id = p_user_id
      RETURNING free_ai_uses INTO v_profile.free_ai_uses;
  END IF;

  INSERT INTO public.usage_events (
    request_id, user_id, event_type, status, source, feature, model, metadata, occurred_at
  ) VALUES (
    p_request_id, p_user_id, v_event_type, 'started', 'desktop_overlay', p_feature, p_model,
    jsonb_build_object(
      'auto_scan', p_auto_scan,
      'useful_answer', false,
      'free_reserved', NOT coalesce(p_is_paid, false)
    ), v_now
  ) RETURNING id INTO v_event_id;

  v_free_remaining := CASE WHEN coalesce(p_is_paid, false) THEN NULL ELSE greatest(0, 5 - v_profile.free_ai_uses) END;
  RETURN jsonb_build_object('allowed', true, 'event_id', v_event_id, 'free_uses_remaining', v_free_remaining);
END;
$function$;

CREATE OR REPLACE FUNCTION public.complete_assistant_usage(
  p_user_id uuid,
  p_event_id uuid,
  p_status text,
  p_input_chars integer,
  p_output_chars integer,
  p_duration_ms bigint,
  p_useful_answer boolean,
  p_failure_code text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $function$
DECLARE
  v_event public.usage_events%ROWTYPE;
  v_free_uses integer;
BEGIN
  IF p_status NOT IN ('succeeded', 'failed', 'cancelled') THEN
    RAISE EXCEPTION 'Invalid assistant usage status';
  END IF;
  IF p_input_chars < 0 OR p_output_chars < 0 OR p_duration_ms < 0 THEN
    RAISE EXCEPTION 'Invalid assistant usage metrics';
  END IF;

  SELECT * INTO v_event
    FROM public.usage_events
    WHERE id = p_event_id AND user_id = p_user_id AND source = 'desktop_overlay'
    FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Assistant usage event not found';
  END IF;
  IF v_event.status <> 'started' THEN
    SELECT free_ai_uses INTO v_free_uses FROM public.profiles WHERE id = p_user_id;
    RETURN jsonb_build_object('updated', false, 'status', v_event.status, 'free_uses_remaining', greatest(0, 5 - coalesce(v_free_uses, 0)));
  END IF;

  UPDATE public.usage_events
    SET status = p_status,
        input_chars = p_input_chars,
        output_chars = p_output_chars,
        duration_ms = p_duration_ms,
        metadata = metadata || jsonb_build_object(
          'useful_answer', coalesce(p_useful_answer, false),
          'failure_code', CASE WHEN p_status = 'failed' THEN left(coalesce(p_failure_code, 'provider_error'), 48) ELSE NULL END
        )
    WHERE id = p_event_id;

  IF p_status IN ('failed', 'cancelled') AND coalesce((v_event.metadata ->> 'free_reserved')::boolean, false) THEN
    UPDATE public.profiles
      SET free_ai_uses = greatest(0, free_ai_uses - 1)
      WHERE id = p_user_id;
  END IF;

  SELECT free_ai_uses INTO v_free_uses FROM public.profiles WHERE id = p_user_id;
  RETURN jsonb_build_object('updated', true, 'status', p_status, 'free_uses_remaining', greatest(0, 5 - coalesce(v_free_uses, 0)));
END;
$function$;

REVOKE ALL ON FUNCTION public.reserve_assistant_usage(uuid, text, boolean, boolean, text, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.complete_assistant_usage(uuid, uuid, text, integer, integer, bigint, boolean, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_assistant_usage(uuid, text, boolean, boolean, text, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.complete_assistant_usage(uuid, uuid, text, integer, integer, bigint, boolean, text) TO service_role;

CREATE TABLE IF NOT EXISTS public.refund_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reason text NOT NULL CHECK (reason IN ('charged_by_mistake', 'unused', 'technical_issue', 'other')),
  details text NOT NULL DEFAULT '' CHECK (length(details) <= 2000),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_review', 'approved', 'denied')),
  reviewed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  review_note text CHECK (review_note IS NULL OR length(review_note) <= 2000),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS refund_requests_user_created_idx
  ON public.refund_requests (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS refund_requests_status_created_idx
  ON public.refund_requests (status, created_at DESC);

ALTER TABLE public.refund_requests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.refund_requests FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.refund_requests TO authenticated;
CREATE POLICY refund_requests_owner_select
  ON public.refund_requests FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);
CREATE POLICY refund_requests_support_select
  ON public.refund_requests FOR SELECT TO authenticated
  USING (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') IN ('support_admin', 'admin'));

CREATE OR REPLACE FUNCTION public.submit_refund_request(p_reason text, p_details text DEFAULT '')
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
  v_request_id uuid;
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  IF p_reason NOT IN ('charged_by_mistake', 'unused', 'technical_issue', 'other') THEN
    RAISE EXCEPTION 'Invalid refund request reason';
  END IF;
  IF length(coalesce(p_details, '')) > 2000 THEN RAISE EXCEPTION 'Refund request details are too long'; END IF;
  PERFORM 1 FROM public.profiles WHERE id = v_user_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Profile not found'; END IF;
  IF (SELECT count(*) FROM public.refund_requests
      WHERE user_id = v_user_id AND created_at >= now() - interval '90 days') >= 3 THEN
    RAISE EXCEPTION 'Refund request limit reached';
  END IF;

  INSERT INTO public.refund_requests (user_id, reason, details)
    VALUES (v_user_id, p_reason, coalesce(p_details, ''))
    RETURNING id INTO v_request_id;
  RETURN v_request_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.review_refund_request(
  p_request_id uuid,
  p_status text,
  p_review_note text DEFAULT NULL
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $function$
BEGIN
  IF coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') NOT IN ('support_admin', 'admin') THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;
  IF p_status NOT IN ('in_review', 'approved', 'denied') THEN
    RAISE EXCEPTION 'Invalid refund review status';
  END IF;
  IF p_review_note IS NOT NULL AND length(p_review_note) > 2000 THEN
    RAISE EXCEPTION 'Review note is too long';
  END IF;

  UPDATE public.refund_requests
    SET status = p_status,
        review_note = p_review_note,
        reviewed_by = auth.uid(),
        reviewed_at = now(),
        updated_at = now()
    WHERE id = p_request_id;
  RETURN FOUND;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_user_usage_review(p_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $function$
DECLARE
  v_result jsonb;
BEGIN
  IF coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') NOT IN ('support_admin', 'admin') THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  SELECT jsonb_build_object(
    'user_id', p_user_id,
    'total_attempts', coalesce(sum(greatest(1, coalesce((metadata ->> 'rejection_count')::integer, 1))), 0),
    'successful_usages', count(*) FILTER (WHERE event_type IN ('ai_request', 'auto_scan') AND status = 'succeeded'),
    'successful_scans', count(*) FILTER (WHERE event_type = 'auto_scan' AND status = 'succeeded'),
    'useful_answers', count(*) FILTER (WHERE status = 'succeeded' AND coalesce((metadata ->> 'useful_answer')::boolean, false)),
    'failed', count(*) FILTER (WHERE status = 'failed'),
    'rejected', coalesce(sum(coalesce((metadata ->> 'rejection_count')::integer, 1)) FILTER (WHERE status = 'rejected'), 0),
    'cancelled', count(*) FILTER (WHERE status = 'cancelled'),
    'started', count(*) FILTER (WHERE status = 'started'),
    'events', coalesce((
      SELECT jsonb_agg(jsonb_build_object(
        'request_id', e.request_id, 'event_type', e.event_type, 'status', e.status,
        'source', e.source, 'feature', e.feature, 'model', e.model,
        'input_chars', e.input_chars, 'output_chars', e.output_chars,
        'duration_ms', e.duration_ms, 'metadata', e.metadata, 'occurred_at', e.occurred_at
      ) ORDER BY e.occurred_at DESC)
      FROM (SELECT * FROM public.usage_events WHERE user_id = p_user_id ORDER BY occurred_at DESC LIMIT 100) e
    ), '[]'::jsonb),
    'billing_events', coalesce((
      SELECT jsonb_agg(jsonb_build_object(
        'event_type', b.event_type, 'status', b.status, 'source', b.source,
        'amount', b.amount, 'currency', b.currency, 'stripe_customer_id', b.stripe_customer_id,
        'stripe_subscription_id', b.stripe_subscription_id, 'stripe_invoice_id', b.stripe_invoice_id,
        'stripe_charge_id', b.stripe_charge_id, 'stripe_refund_id', b.stripe_refund_id,
        'stripe_dispute_id', b.stripe_dispute_id, 'occurred_at', b.occurred_at
      ) ORDER BY b.occurred_at DESC)
      FROM (SELECT * FROM public.billing_audit_events WHERE user_id = p_user_id ORDER BY occurred_at DESC LIMIT 100) b
    ), '[]'::jsonb),
    'refund_requests', coalesce((
      SELECT jsonb_agg(jsonb_build_object(
        'id', r.id, 'reason', r.reason, 'details', r.details, 'status', r.status,
        'reviewed_by', r.reviewed_by, 'reviewed_at', r.reviewed_at,
        'review_note', r.review_note, 'created_at', r.created_at, 'updated_at', r.updated_at
      ) ORDER BY r.created_at DESC)
      FROM (SELECT * FROM public.refund_requests WHERE user_id = p_user_id ORDER BY created_at DESC LIMIT 100) r
    ), '[]'::jsonb)
  ) INTO v_result
  FROM public.usage_events
  WHERE user_id = p_user_id;

  RETURN coalesce(v_result, jsonb_build_object(
    'user_id', p_user_id, 'total_attempts', 0, 'successful_usages', 0,
    'successful_scans', 0, 'useful_answers', 0, 'failed', 0,
    'rejected', 0, 'cancelled', 0, 'started', 0,
    'events', '[]'::jsonb, 'billing_events', '[]'::jsonb, 'refund_requests', '[]'::jsonb
  ));
END;
$function$;

REVOKE ALL ON FUNCTION public.submit_refund_request(text, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.review_refund_request(uuid, text, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.get_user_usage_review(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_refund_request(text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.review_refund_request(uuid, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_usage_review(uuid) TO authenticated;

ALTER TABLE public.billing_audit_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.billing_webhook_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stripe_event_log ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.billing_audit_events FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.billing_webhook_events FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.stripe_event_log FROM PUBLIC, anon, authenticated;
