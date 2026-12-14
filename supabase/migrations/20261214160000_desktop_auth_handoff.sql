-- Desktop sign-in tokens are exchanged through a short-lived, single-use
-- code, never embedded in the custom-protocol URL.
CREATE TABLE IF NOT EXISTS public.desktop_auth_handoffs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  code_hash text NOT NULL UNIQUE CHECK (length(code_hash) = 64),
  verifier_hash text NOT NULL CHECK (length(verifier_hash) = 64),
  access_token text NOT NULL,
  refresh_token text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  expires_at timestamptz NOT NULL,
  CHECK (expires_at > created_at AND expires_at <= created_at + interval '3 minutes')
);

CREATE INDEX IF NOT EXISTS desktop_auth_handoffs_user_created_idx
  ON public.desktop_auth_handoffs (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS desktop_auth_handoffs_expiry_idx
  ON public.desktop_auth_handoffs (expires_at);

ALTER TABLE public.desktop_auth_handoffs ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.desktop_auth_handoffs FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.desktop_auth_handoffs TO service_role;

CREATE OR REPLACE FUNCTION public.consume_desktop_auth_handoff(
  p_code_hash text,
  p_verifier_hash text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_handoff record;
BEGIN
  IF p_code_hash IS NULL OR length(p_code_hash) <> 64
    OR p_verifier_hash IS NULL OR length(p_verifier_hash) <> 64 THEN
    RETURN NULL;
  END IF;

  DELETE FROM public.desktop_auth_handoffs
    WHERE code_hash = p_code_hash
      AND verifier_hash = p_verifier_hash
      AND expires_at > pg_catalog.clock_timestamp()
    RETURNING user_id, access_token, refresh_token INTO v_handoff;

  IF NOT FOUND THEN RETURN NULL; END IF;
  RETURN pg_catalog.jsonb_build_object(
    'user_id', v_handoff.user_id,
    'access_token', v_handoff.access_token,
    'refresh_token', v_handoff.refresh_token
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.consume_desktop_auth_handoff(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_desktop_auth_handoff(text, text) TO service_role;
