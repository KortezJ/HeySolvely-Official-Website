import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Cache-Control": "no-store",
};

function response(body: Record<string, unknown>, status = 200) {
  return Response.json(body, { status, headers: corsHeaders });
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders });
  if (request.method !== "POST") return response({ error: "method_not_allowed" }, 405);

  const authorization = request.headers.get("Authorization") || "";
  const accessToken = authorization.match(/^Bearer\s+(\S+)$/i)?.[1];
  const publishableKey = request.headers.get("apikey") || "";
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  if (!accessToken || !publishableKey || !supabaseUrl) return response({ error: "unauthorized" }, 401);

  const authClient = createClient(supabaseUrl, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const { data: userData, error: userError } = await authClient.auth.getUser(accessToken);
  if (userError || !userData.user) return response({ error: "unauthorized" }, 401);

  const baseUrl = (Deno.env.get("APP_BASE_URL") || "https://www.heysolvely.com").replace(/\/$/, "");
  const passResponse = await fetch(`${baseUrl}/api/pass-status`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  }).catch(() => null);
  if (!passResponse || !passResponse.ok) return response({ error: "billing_unavailable" }, 503);
  const passBody = await passResponse.json().catch(() => null);
  if (passBody?.pass?.tier !== "pro" || passBody?.pass?.status !== "active") {
    return response({ error: "pro_required" }, 403);
  }

  const deepgramKey = Deno.env.get("DEEPGRAM_API_KEY")?.trim();
  if (!deepgramKey) return response({ error: "transcription_unavailable" }, 503);

  const grantResponse = await fetch("https://api.deepgram.com/v1/auth/grant", {
    method: "POST",
    headers: {
      Authorization: `Token ${deepgramKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ ttl_seconds: 30 }),
  }).catch(() => null);
  if (!grantResponse?.ok) return response({ error: "transcription_unavailable" }, 502);
  const grant = await grantResponse.json().catch(() => null);
  if (typeof grant?.access_token !== "string" || !grant.access_token) {
    return response({ error: "transcription_unavailable" }, 502);
  }
  return response({ accessToken: grant.access_token, expiresIn: Number(grant.expires_in) || 30 });
});
