-- Remove abandoned sign-in sessions shortly after they expire and keep the
-- pg_cron run-history table bounded.
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;
GRANT USAGE ON SCHEMA cron TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA cron TO postgres;

SELECT cron.schedule(
  'heysolvely-auth-handoff-expiry',
  '* * * * *',
  'DELETE FROM public.desktop_auth_handoffs WHERE expires_at <= clock_timestamp();'
);

SELECT cron.schedule(
  'heysolvely-cron-history-cleanup',
  '0 4 * * *',
  'DELETE FROM cron.job_run_details WHERE end_time < clock_timestamp() - interval ''7 days'';'
);
