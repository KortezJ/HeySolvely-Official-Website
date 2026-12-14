-- Keep direct refund-row reads limited to the request owner. Support reads go
-- through role-checked security-definer RPCs so support roles cannot query the
-- table directly through PostgREST.
DROP POLICY IF EXISTS refund_requests_owner_or_support_select ON public.refund_requests;
DROP POLICY IF EXISTS refund_requests_support_select ON public.refund_requests;
DROP POLICY IF EXISTS refund_requests_owner_select ON public.refund_requests;
CREATE POLICY refund_requests_owner_select
  ON public.refund_requests FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);
