-- Bound payload size in the Edge Function and enforce screenshot-scan quotas
-- from server-observed image presence, not only the client autoScan flag.
CREATE INDEX IF NOT EXISTS usage_events_screen_request_window_idx
  ON public.usage_events (user_id, occurred_at DESC)
  WHERE metadata @> '{"screen_request": true}'::jsonb;

DROP FUNCTION IF EXISTS public.reserve_assistant_usage(uuid, text, boolean, boolean, text, text);

CREATE OR REPLACE FUNCTION public.reserve_assistant_usage(
  p_user_id uuid,
  p_request_id text,
  p_is_paid boolean,
  p_auto_scan boolean,
  p_has_image boolean,
  p_feature text,
  p_model text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_profile public.profiles%ROWTYPE;
  v_existing public.usage_events%ROWTYPE;
  v_event_id uuid;
  v_now timestamptz := pg_catalog.clock_timestamp();
  v_reason text;
  v_request_count integer;
  v_daily_count integer;
  v_screen_count integer;
  v_last_screen timestamptz;
  v_free_remaining integer;
  v_rejection_request_id text;
  v_event_type text := CASE WHEN p_auto_scan THEN 'auto_scan' ELSE 'ai_request' END;
  v_screen_request boolean := coalesce(p_auto_scan, false) OR coalesce(p_has_image, false);
BEGIN
  IF p_user_id IS NULL OR p_request_id IS NULL OR pg_catalog.length(pg_catalog.btrim(p_request_id)) NOT BETWEEN 1 AND 120 THEN
    RAISE EXCEPTION 'Invalid assistant usage reservation';
  END IF;

  SELECT * INTO v_existing
    FROM public.usage_events
    WHERE source = 'desktop_overlay' AND request_id = p_request_id;
  IF FOUND THEN
    IF v_existing.user_id = p_user_id THEN
      RETURN pg_catalog.jsonb_build_object('allowed', false, 'duplicate', true, 'status', v_existing.status);
    END IF;
    RETURN pg_catalog.jsonb_build_object('allowed', false, 'duplicate', true);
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

  IF v_reason IS NULL AND v_screen_request THEN
    SELECT count(*), max(occurred_at)
      INTO v_screen_count, v_last_screen
      FROM public.usage_events
      WHERE user_id = p_user_id
        AND metadata @> '{"screen_request": true}'::jsonb
        AND occurred_at >= v_now - interval '1 hour'
        AND status IN ('started', 'succeeded', 'failed', 'cancelled');
    IF v_screen_count >= 60 THEN
      v_reason := 'screen_request_hourly_limit';
    ELSIF v_last_screen IS NOT NULL AND v_last_screen > v_now - interval '5 seconds' THEN
      v_reason := 'screen_request_interval';
    END IF;
  END IF;

  IF v_reason IS NULL AND NOT coalesce(p_is_paid, false) AND v_profile.free_ai_uses >= 5 THEN
    v_reason := 'free_usage_limit';
  END IF;

  IF v_reason IS NOT NULL THEN
    v_rejection_request_id := CASE
      WHEN v_reason IN ('rate_limit', 'daily_limit', 'screen_request_hourly_limit', 'screen_request_interval', 'free_usage_limit')
        THEN 'rejected-' || p_user_id::text || '-' || pg_catalog.floor(extract(epoch FROM v_now) / 60)::bigint::text
      ELSE p_request_id
    END;
    INSERT INTO public.usage_events AS existing (
      request_id, user_id, event_type, status, source, feature, model, metadata, occurred_at
    ) VALUES (
      v_rejection_request_id, p_user_id, v_event_type, 'rejected', 'desktop_overlay', p_feature, p_model,
      pg_catalog.jsonb_build_object(
        'auto_scan', coalesce(p_auto_scan, false),
        'has_image', coalesce(p_has_image, false),
        'screen_request', v_screen_request,
        'useful_answer', false,
        'rejection_code', v_reason,
        'rejection_count', 1
      ), v_now
    ) ON CONFLICT (source, request_id) DO UPDATE
      SET metadata = existing.metadata || pg_catalog.jsonb_build_object(
        'rejection_count', coalesce((existing.metadata ->> 'rejection_count')::integer, 1) + 1
      );
    RETURN pg_catalog.jsonb_build_object('allowed', false, 'reason', v_reason);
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
    pg_catalog.jsonb_build_object(
      'auto_scan', coalesce(p_auto_scan, false),
      'has_image', coalesce(p_has_image, false),
      'screen_request', v_screen_request,
      'useful_answer', false,
      'free_reserved', NOT coalesce(p_is_paid, false)
    ), v_now
  ) RETURNING id INTO v_event_id;

  v_free_remaining := CASE WHEN coalesce(p_is_paid, false) THEN NULL ELSE greatest(0, 5 - v_profile.free_ai_uses) END;
  RETURN pg_catalog.jsonb_build_object('allowed', true, 'event_id', v_event_id, 'free_uses_remaining', v_free_remaining);
END;
$function$;

REVOKE ALL ON FUNCTION public.reserve_assistant_usage(uuid, text, boolean, boolean, boolean, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_assistant_usage(uuid, text, boolean, boolean, boolean, text, text) TO service_role;
