-- Twin snapshot writes from the client were silently 403ing forever:
-- user_state_snapshot was created as a server-written cache (SELECT/DELETE
-- for authenticated, service_role writes), and the Personal Twin store
-- (twinStore.saveTwin: DELETE + INSERT) later piggybacked on it from the
-- browser. Reads worked; every client-side Twin write was denied.
--
-- Grant the missing INSERT with the same own-row discipline as SELECT/DELETE.

GRANT INSERT ON public.user_state_snapshot TO authenticated;

DROP POLICY IF EXISTS "Users insert own snapshot" ON public.user_state_snapshot;
CREATE POLICY "Users insert own snapshot"
  ON public.user_state_snapshot FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
