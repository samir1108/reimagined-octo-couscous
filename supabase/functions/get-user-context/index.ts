// ============================================================
// get-user-context — thin HTTP wrapper over _shared/user-context
// ------------------------------------------------------------
// The composite snapshot builder (_shared/user-context.ts:getUserContext)
// existed as shared code but had no edge entrypoint, so every HTTP caller
// (the client via supabase.functions.invoke, and the composers' old fetch)
// hit a function that did not exist in source-control terms.
//
// This wrapper is deliberately boring: authenticate via middleware, read the
// caller's own id (a body-supplied userId is ignored — a reader may only read
// their own context), build, return { ok, context }.
// ============================================================
import { withMiddleware, successResponse } from "../_shared/middleware.ts";
import { getUserContext, type Energy, type Gate } from "../_shared/user-context.ts";

Deno.serve(withMiddleware(async (req, context) => {
  const { user, admin } = context;

  const body = await req.json().catch(() => ({} as Record<string, unknown>));

  const ctx = await getUserContext(admin, user.id, {
    timeBudgetMin: Number(body.timeBudgetMin ?? 8),
    energy: body.energy as Energy | undefined,
    gate: body.gate as Gate | undefined,
    extra: {
      intent: typeof body.intent === "string" ? body.intent : undefined,
      includeMemory: body.includeMemory === true,
    },
  });

  return successResponse({ context: ctx });
}));
