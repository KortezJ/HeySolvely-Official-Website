-- Give support a small, server-authorized inbox with account usage totals.
-- Refund decisions are recorded here; Stripe refunds still require a separate action.

DROP POLICY IF EXISTS refund_requests_owner_select ON public.refund_requests;
DROP POLICY IF EXISTS refund_requests_support_select ON public.refund_requests;
CREATE POLICY refund_requests_owner_or_support_select
  ON public.refund_requests FOR SELECT TO authenticated
  USING (
    (SELECT auth.uid()) = user_id
    OR coalesce((SELECT auth.jwt() -> 'app_metadata' ->> 'role'), '') IN ('support_admin', 'admin')
  );

CREATE OR REPLACE FUNCTION public.list_refund_requests(
  p_status text DEFAULT 'open',
  p_limit integer DEFAULT 100
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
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

  SELECT coalesce(jsonb_agg(jsonb_build_object(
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
    'successful_scans', q.successful_scans
  ) ORDER BY q.created_at ASC), '[]'::jsonb)
    INTO v_result
  FROM (
    SELECT r.id, r.user_id, u.email, r.reason, r.details, r.status,
      r.review_note, r.created_at, r.updated_at,
      coalesce(usage.total_attempts, 0) AS total_attempts,
      coalesce(usage.successful_usages, 0) AS successful_usages,
      coalesce(usage.successful_scans, 0) AS successful_scans
    FROM public.refund_requests r
    LEFT JOIN auth.users u ON u.id = r.user_id
    LEFT JOIN LATERAL (
      SELECT
        coalesce(sum(greatest(1, coalesce((e.metadata ->> 'rejection_count')::integer, 1))), 0) AS total_attempts,
        count(*) FILTER (WHERE e.event_type IN ('ai_request', 'auto_scan') AND e.status = 'succeeded') AS successful_usages,
        count(*) FILTER (WHERE e.event_type = 'auto_scan' AND e.status = 'succeeded') AS successful_scans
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

REVOKE ALL ON FUNCTION public.list_refund_requests(text, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.list_refund_requests(text, integer) TO authenticated;
