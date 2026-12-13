// Re-export of the canonical Deno brain lock so the client and the edge
// composer agree, byte for byte, on what the session brain decides versus what
// the composer is allowed to write around it.
export * from "../../../supabase/functions/_shared/brain-lock";