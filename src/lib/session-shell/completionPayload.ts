// Normalises the payload a widget hands back into the one shape every consumer
// understands.
//
// Two shapes circulate in the shell:
//   • widgets return flat result data: `{ text, chars, durationSec, ... }`
//   • the ledger / server read a nested shape: `{ data: { text } }`
//
// Passing flat data straight into `CompletionContract.validateCompletion` made
// journals, breathwork and readings fail their own rule and get recorded as
// skipped. This function makes one payload that satisfies both readers.

export function normalizeCompletionPayload(
  payload?: Record<string, unknown> | null,
): Record<string, unknown> {
  if (!payload) return {};

  const nested =
    payload.data && typeof payload.data === "object" && !Array.isArray(payload.data)
      ? (payload.data as Record<string, unknown>)
      : null;

  const merged: Record<string, unknown> = { ...(nested ?? {}), ...payload };

  const text = typeof merged.text === "string" ? merged.text.trim() : "";
  const reflection = typeof merged.reflection === "string" ? merged.reflection.trim() : "";
  const chars = Number(merged.chars);
  const length = Number(merged.length);

  // Journal/free-write contracts and telemetry read `length`; widgets emit
  // `chars` or raw text. Fill the gap once, here.
  if (!Number.isFinite(length) || length <= 0) {
    const measured =
      Number.isFinite(chars) && chars > 0 ? chars : (text || reflection).length;
    if (measured > 0) merged.length = measured;
  }
  if (!Number.isFinite(chars) && text) merged.chars = text.length;

  // Server-side readers (`session-complete`, `unifiedSessionCompletion`) expect
  // `payload.data.text`. Preserve a nested copy without changing the input.
  if (!nested) merged.data = payload;

  return merged;
}
