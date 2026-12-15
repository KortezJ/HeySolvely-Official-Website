import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-api-version",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Cache-Control": "no-store",
};

function response(body: Record<string, unknown>, status = 200) {
  return Response.json(body, { status, headers: corsHeaders });
}

function defaultKey(keyName: string) {
  const raw = Deno.env.get(keyName);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") return parsed.default || null;
  } catch {
    return raw;
  }
  return null;
}

function randomCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function sha256(value: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function pkceChallenge(verifier: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  let binary = "";
  for (const byte of new Uint8Array(digest)) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders });
  if (request.method !== "POST") return response({ error: "method_not_allowed" }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = defaultKey("SUPABASE_SECRET_KEYS") || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const publishableKey = request.headers.get("apikey") || "";
  if (!supabaseUrl || !serviceKey || !publishableKey) return response({ error: "handoff_unavailable" }, 503);

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return response({ error: "invalid_request" }, 400);
  }

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });

  if (body.action === "create") {
    const accessToken = request.headers.get("Authorization")?.match(/^Bearer\s+(\S+)$/i)?.[1];
    const refreshToken = typeof body.refreshToken === "string" ? body.refreshToken.trim() : "";
    const codeChallenge = typeof body.codeChallenge === "string" ? body.codeChallenge.trim() : "";
    if (!accessToken || !refreshToken || refreshToken.length > 4_096 || !/^[A-Za-z0-9_-]{43}$/.test(codeChallenge)) {
      return response({ error: "invalid_request" }, 400);
    }

    const userClient = createClient(supabaseUrl, publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    const { data: userData, error: userError } = await userClient.auth.getUser(accessToken);
    if (userError || !userData.user) return response({ error: "unauthorized" }, 401);

    const now = new Date();
    const expiresAt = new Date(now.getTime() + 120_000).toISOString();
    const { error: expiredCleanupError } = await admin.from("desktop_auth_handoffs").delete()
      .lte("expires_at", now.toISOString());
    const { error: userCleanupError } = await admin.from("desktop_auth_handoffs").delete()
      .eq("user_id", userData.user.id);
    if (expiredCleanupError || userCleanupError) {
      console.error("Desktop auth handoff cleanup failed", expiredCleanupError?.code || userCleanupError?.code || "database_error");
      return response({ error: "handoff_unavailable" }, 503);
    }

    const code = randomCode();
    const [codeHash, verifierHash] = await Promise.all([
      sha256(code),
      sha256(codeChallenge),
    ]);

    const { error: insertError } = await admin.from("desktop_auth_handoffs").insert({
      user_id: userData.user.id,
      code_hash: codeHash,
      verifier_hash: verifierHash,
      access_token: accessToken,
      refresh_token: refreshToken,
      expires_at: expiresAt,
    });
    if (insertError) {
      console.error("Desktop auth handoff insert failed", insertError.code || "database_error");
      return response({ error: "handoff_unavailable" }, 503);
    }
    return response({ code });
  }

  if (body.action === "exchange") {
    const code = typeof body.code === "string" ? body.code.trim() : "";
    const verifier = typeof body.verifier === "string" ? body.verifier.trim() : "";
    if (!/^[A-Za-z0-9_-]{43}$/.test(code) || !/^[A-Za-z0-9_-]{43}$/.test(verifier)) {
      return response({ error: "invalid_handoff" }, 400);
    }

    const [codeHash, verifierHash] = await Promise.all([sha256(code), pkceChallenge(verifier).then(sha256)]);
    const { data, error } = await admin.rpc("consume_desktop_auth_handoff", {
      p_code_hash: codeHash,
      p_verifier_hash: verifierHash,
    });
    if (error) {
      console.error("Desktop auth handoff exchange failed", error.code || "database_error");
      return response({ error: "handoff_unavailable" }, 503);
    }
    if (!data?.access_token || !data?.refresh_token) return response({ error: "invalid_handoff" }, 401);
    return response({
      session: {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        token_type: "bearer",
      },
    });
  }

  return response({ error: "invalid_action" }, 400);
});
