-- Give support an aggregate count of image-bearing screen analyses as well as
-- the client-reported auto-scan count. This makes mislabelled client requests
-- visible in the broader server-observed screen usage total.
CREATE OR REPLACE FUNCTION public.get_user_usage_review(p_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_result jsonb;
BEGIN
  IF coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') NOT IN ('support_admin', 'admin') THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  SELECT pg_catalog.jsonb_build_object(
    'user_id', p_user_id,
    'total_attempts', coalesce(sum(greatest(1, coalesce((metadata ->> 'rejection_count')::integer, 1))), 0),
    'successful_usages', count(*) FILTER (WHERE event_type IN ('ai_request', 'auto_scan') AND status = 'succeeded'),
    'successful_scans', count(*) FILTER (WHERE event_type = 'auto_scan' AND status = 'succeeded'),
    'successful_screen_requests', count(*) FILTER (WHERE status = 'succeeded' AND metadata @> '{"screen_request": true}'::jsonb),
    'useful_answers', count(*) FILTER (WHERE status = 'succeeded' AND coalesce((metadata ->> 'useful_answer')::boolean, false)),
    'failed', count(*) FILTER (WHERE status = 'failed'),
    'rejected', coalesce(sum(coalesce((metadata ->> 'rejection_count')::integer, 1)) FILTER (WHERE status = 'rejected'), 0),
    'cancelled', count(*) FILTER (WHERE status = 'cancelled'),
    'started', count(*) FILTER (WHERE status = 'started'),
    'events', coalesce((
      SELECT pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
        'request_id', e.request_id, 'event_type', e.event_type, 'status', e.status,
        'source', e.source, 'feature', e.feature, 'model', e.model,
        'input_chars', e.input_chars, 'output_chars', e.output_chars,
        'duration_ms', e.duration_ms, 'metadata', e.metadata, 'occurred_at', e.occurred_at
      ) ORDER BY e.occurred_at DESC)
      FROM (SELECT * FROM public.usage_events WHERE user_id = p_user_id ORDER BY occurred_at DESC LIMIT 100) e
    ), '[]'::jsonb),
    'billing_events', coalesce((
      SELECT pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
        'event_type', b.event_type, 'status', b.status, 'source', b.source,
        'amount', b.amount, 'currency', b.currency, 'stripe_customer_id', b.stripe_customer_id,
        'stripe_subscription_id', b.stripe_subscription_id, 'stripe_invoice_id', b.stripe_invoice_id,
        'stripe_charge_id', b.stripe_charge_id, 'stripe_refund_id', b.stripe_refund_id,
        'stripe_dispute_id', b.stripe_dispute_id, 'occurred_at', b.occurred_at
      ) ORDER BY b.occurred_at DESC)
      FROM (SELECT * FROM public.billing_audit_events WHERE user_id = p_user_id ORDER BY occurred_at DESC LIMIT 100) b
    ), '[]'::jsonb),
    'refund_requests', coalesce((
      SELECT pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
        'id', r.id, 'reason', r.reason, 'details', r.details, 'status', r.status,
        'reviewed_by', r.reviewed_by, 'reviewed_at', r.reviewed_at,
        'review_note', r.review_note, 'created_at', r.created_at, 'updated_at', r.updated_at
      ) ORDER BY r.created_at DESC)
      FROM (SELECT * FROM public.refund_requests WHERE user_id = p_user_id ORDER BY created_at DESC LIMIT 100) r
    ), '[]'::jsonb)
  ) INTO v_result
  FROM public.usage_events
  WHERE user_id = p_user_id;

  RETURN coalesce(v_result, pg_catalog.jsonb_build_object(
    'user_id', p_user_id, 'total_attempts', 0, 'successful_usages', 0,
    'successful_scans', 0, 'successful_screen_requests', 0, 'useful_answers', 0, 'failed', 0,
    'rejected', 0, 'cancelled', 0, 'started', 0,
    'events', '[]'::jsonb, 'billing_events', '[]'::jsonb, 'refund_requests', '[]'::jsonb
  ));
END;
$function$;

CREATE OR REPLACE FUNCTION public.list_refund_requests(
  p_status text DEFAULT 'open',
  p_limit integer DEFAULT 100
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_role text := coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '');
  v_result jsonb;
BEGIN
  IF v_role NOT IN ('support_admin', 'admin') THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;
  IF p_status IS NOT NULL AND p_status NOT IN ('open', 'pending', 'in_review', 'approved', 'denied') THEN
    RAISE EXCEPTION 'Invalid refund status filter';
  END IF;

  SELECT coalesce(pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'id', q.id,
    'user_id', q.user_id,
    'email', q.email,
    'reason', q.reason,
    'details', q.details,
    'status', q.status,
    'review_note', q.review_note,
    'created_at', q.created_at,
    'updated_at', q.updated_at,
    'total_attempts', q.total_attempts,
    'successful_usages', q.successful_usages,
    'successful_scans', q.successful_scans,
    'successful_screen_requests', q.successful_screen_requests
  ) ORDER BY q.created_at ASC), '[]'::jsonb)
    INTO v_result
  FROM (
    SELECT r.id, r.user_id, u.email, r.reason, r.details, r.status,
      r.review_note, r.created_at, r.updated_at,
      coalesce(usage.total_attempts, 0) AS total_attempts,
      coalesce(usage.successful_usages, 0) AS successful_usages,
      coalesce(usage.successful_scans, 0) AS successful_scans,
      coalesce(usage.successful_screen_requests, 0) AS successful_screen_requests
    FROM public.refund_requests r
    LEFT JOIN auth.users u ON u.id = r.user_id
    LEFT JOIN LATERAL (
      SELECT
        coalesce(sum(greatest(1, coalesce((e.metadata ->> 'rejection_count')::integer, 1))), 0) AS total_attempts,
        count(*) FILTER (WHERE e.event_type IN ('ai_request', 'auto_scan') AND e.status = 'succeeded') AS successful_usages,
        count(*) FILTER (WHERE e.event_type = 'auto_scan' AND e.status = 'succeeded') AS successful_scans,
        count(*) FILTER (WHERE e.status = 'succeeded' AND e.metadata @> '{"screen_request": true}'::jsonb) AS successful_screen_requests
      FROM public.usage_events e
      WHERE e.user_id = r.user_id
    ) usage ON true
    WHERE p_status IS NULL
      OR (p_status = 'open' AND r.status IN ('pending', 'in_review'))
      OR r.status = p_status
    ORDER BY r.created_at ASC
    LIMIT least(greatest(coalesce(p_limit, 100), 1), 200)
  ) q;

  RETURN coalesce(v_result, '[]'::jsonb);
END;
$function$;

REVOKE ALL ON FUNCTION public.get_user_usage_review(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_usage_review(uuid) TO authenticated;
REVOKE ALL ON FUNCTION public.list_refund_requests(text, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.list_refund_requests(text, integer) TO authenticated;
