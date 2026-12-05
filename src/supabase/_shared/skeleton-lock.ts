// Re-export of the canonical Deno skeleton lock so the client and the edge
// composer agree, byte for byte, on what the engines own versus the model.
export * from "../../../supabase/functions/_shared/skeleton-lock";