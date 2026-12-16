-- Persist desktop assistant sessions and keep legacy transcript rows compatible
-- with the current dashboard and overlay clients.

CREATE TABLE IF NOT EXISTS public.assistant_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  client_session_id text NOT NULL,
  title text NOT NULL DEFAULT 'New session',
  status text NOT NULL DEFAULT 'idle' CHECK (status IN ('idle', 'starting', 'active', 'capturing', 'thinking', 'responding', 'paused', 'stopped', 'error')),
  source text NOT NULL DEFAULT 'desktop_overlay',
  started_at timestamptz,
  paused_at timestamptz,
  stopped_at timestamptz,
  duration_ms bigint NOT NULL DEFAULT 0 CHECK (duration_ms >= 0),
  transcript text NOT NULL DEFAULT '',
  transcript_segments jsonb NOT NULL DEFAULT '[]'::jsonb,
  summary text NOT NULL DEFAULT '',
  context_metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  usage jsonb NOT NULL DEFAULT '{}'::jsonb,
  last_error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT assistant_sessions_user_client_key UNIQUE (user_id, client_session_id),
  CONSTRAINT assistant_sessions_id_user_key UNIQUE (id, user_id)
);

CREATE TABLE IF NOT EXISTS public.assistant_session_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL,
  user_id uuid NOT NULL,
  sequence integer NOT NULL CHECK (sequence >= 0),
  role text NOT NULL CHECK (role IN ('system', 'user', 'assistant')),
  content text NOT NULL DEFAULT '',
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT assistant_session_messages_session_user_fkey
    FOREIGN KEY (session_id, user_id)
    REFERENCES public.assistant_sessions (id, user_id)
    ON DELETE CASCADE,
  CONSTRAINT assistant_session_messages_session_sequence_key UNIQUE (session_id, sequence)
);

ALTER TABLE public.transcripts
  ADD COLUMN IF NOT EXISTS source text,
  ADD COLUMN IF NOT EXISTS summary text,
  ADD COLUMN IF NOT EXISTS key_takeaways text,
  ADD COLUMN IF NOT EXISTS metadata jsonb NOT NULL DEFAULT '{}'::jsonb;

CREATE INDEX IF NOT EXISTS assistant_sessions_user_updated_idx
  ON public.assistant_sessions (user_id, updated_at DESC);

CREATE INDEX IF NOT EXISTS assistant_session_messages_session_sequence_idx
  ON public.assistant_session_messages (session_id, sequence);

CREATE INDEX IF NOT EXISTS transcripts_profile_created_idx
  ON public.transcripts (profile_id, created_at DESC);

ALTER TABLE public.assistant_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assistant_session_messages ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.assistant_sessions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.assistant_session_messages TO authenticated;

DO $policy$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'assistant_sessions'
      AND policyname = 'assistant_sessions_owner'
  ) THEN
    CREATE POLICY assistant_sessions_owner
      ON public.assistant_sessions
      FOR ALL
      TO authenticated
      USING ((SELECT auth.uid()) = user_id)
      WITH CHECK ((SELECT auth.uid()) = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'assistant_session_messages'
      AND policyname = 'assistant_session_messages_owner'
  ) THEN
    CREATE POLICY assistant_session_messages_owner
      ON public.assistant_session_messages
      FOR ALL
      TO authenticated
      USING ((SELECT auth.uid()) = user_id)
      WITH CHECK (
        (SELECT auth.uid()) = user_id
        AND EXISTS (
          SELECT 1
          FROM public.assistant_sessions
          WHERE assistant_sessions.id = assistant_session_messages.session_id
            AND assistant_sessions.user_id = (SELECT auth.uid())
        )
      );
  END IF;
END
$policy$;
