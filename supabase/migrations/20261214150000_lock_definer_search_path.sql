-- These routines operate on explicitly schema-qualified objects. Keep
-- SECURITY DEFINER name resolution pinned to pg_catalog only.
ALTER FUNCTION public.reserve_assistant_usage(uuid, text, boolean, boolean, text, text)
  SET search_path = '';
ALTER FUNCTION public.complete_assistant_usage(uuid, uuid, text, integer, integer, bigint, boolean, text)
  SET search_path = '';
ALTER FUNCTION public.submit_refund_request(text, text)
  SET search_path = '';
ALTER FUNCTION public.review_refund_request(uuid, text, text)
  SET search_path = '';
ALTER FUNCTION public.get_user_usage_review(uuid)
  SET search_path = '';
ALTER FUNCTION public.list_refund_requests(text, integer)
  SET search_path = '';
