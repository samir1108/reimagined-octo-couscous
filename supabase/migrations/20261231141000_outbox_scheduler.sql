-- F7 scheduler — daily memory synthesis trigger.
--
-- pg_cron is optional (the repo previously noted it is not enabled everywhere).
-- This migration is guarded: when the extension is unavailable it raises a
-- NOTICE and does nothing, so it never blocks a deploy. Once pg_cron is enabled
-- the daily job enqueues one `memory.synthesize` outbox row per active reader.

do $$
begin
  begin
    create extension if not exists pg_cron;
  exception when others then
    raise notice 'pg_cron unavailable (scheduler skipped): %', sqlerrm;
  end;

  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    begin
      perform cron.unschedule(jobid)
        from cron.job
       where jobname = 'consciousos-daily-memory-synthesis';
    exception when others then
      null;
    end;

    perform cron.schedule(
      'consciousos-daily-memory-synthesis',
      '15 2 * * *',
      $cron$select public.enqueue_daily_memory_synthesis()$cron$
    );
  end if;
end $$;
