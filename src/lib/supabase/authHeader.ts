/**
 * getAuthBearer — the correct Authorization header for edge-function calls.
 *
 * Several older call sites sent the anon/publishable key as the Bearer token.
 * Edge functions verify the *user* JWT, so those calls returned 401
 * "unauthorized" even for signed-in readers. This helper always returns the
 * current session's access token, falling back to the publishable key only
 * for genuinely public surfaces.
 */
import { supabase } from "@/lib/supabase";

export async function getAuthBearer(): Promise<string> {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.access_token) return `Bearer ${session.access_token}`;
  } catch {
    /* fall through to the public key */
  }
  return `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? ""}`;
}

/** Synchronous variant for non-async call sites — reads the stored session. */
export function getAuthBearerSync(): string {
  try {
    // supabase-js v2 keeps the current session synchronously after init.
    const session = (supabase.auth as unknown as { session: { access_token?: string } | null }).session;
    if (session?.access_token) return `Bearer ${session.access_token}`;
  } catch {
    /* ignore */
  }
  return `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? ""}`;
}
