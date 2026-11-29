// db-exec: temporary admin SQL executor (remove after bootstrap)
import postgres from "npm:postgres@3.4.5";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const url = Deno.env.get("SUPABASE_DB_URL");
  if (!url) {
    return new Response(JSON.stringify({ error: "SUPABASE_DB_URL missing" }), {
      status: 500, headers: { ...cors, "Content-Type": "application/json" },
    });
  }
  const body = await req.json().catch(() => ({}));
  const sqlText = body.sql as string;
  if (!sqlText) {
    return new Response(JSON.stringify({ error: "sql required" }), {
      status: 400, headers: { ...cors, "Content-Type": "application/json" },
    });
  }
  const sql = postgres(url, { prepare: false, max: 1 });
  try {
    const result = await sql.unsafe(sqlText);
    return new Response(JSON.stringify({ ok: true, result }), {
      headers: { ...cors, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: (e as Error).message }), {
      status: 500, headers: { ...cors, "Content-Type": "application/json" },
    });
  } finally {
    await sql.end({ timeout: 5 });
  }
});