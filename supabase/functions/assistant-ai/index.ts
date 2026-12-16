import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Cache-Control": "no-store",
};
const maxTextChars = 8_000;
const maxImageChars = 12_000_000;
const maxRequestBytes = 13_000_000;

function response(body: Record<string, unknown>, status = 200) {
  return Response.json(body, { status, headers: corsHeaders });
}

async function readJsonBody(request: Request): Promise<unknown> {
  const declaredLength = request.headers.get("content-length");
  if (declaredLength && Number(declaredLength) > maxRequestBytes) {
    throw new Error("request_too_large");
  }
  if (!request.body) throw new Error("invalid_request");

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    totalBytes += value.byteLength;
    if (totalBytes > maxRequestBytes) {
      await reader.cancel();
      throw new Error("request_too_large");
    }
    chunks.push(value);
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
}

function defaultKey(keyName: string): string | null {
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

function parseImage(value: unknown) {
  if (typeof value !== "string" || !value.trim()) return null;
  let data = value.trim();
  let mimeType = "image/png";
  if (data.startsWith("data:")) {
    const comma = data.indexOf(",");
    const [mime, encoding] = comma >= 0 ? data.slice(5, comma).split(";") : [];
    if (!mime || encoding?.toLowerCase() !== "base64") throw new Error("invalid_image");
    mimeType = mime.toLowerCase();
    data = data.slice(comma + 1);
  }
  data = data.replace(/\s/g, "");
  if (!/^image\/(png|jpeg|webp)$/.test(mimeType) || !/^[a-z0-9+/=]+$/i.test(data)) {
    throw new Error("invalid_image");
  }
  return { inlineData: { mimeType, data } };
}

function isUsefulAnswer(value: string) {
  return !/NO_NEW_QUESTION|no (?:clear )?(?:question|useful context) (?:is )?visible|no (?:readable )?question (?:detected|found|visible)/i.test(value);
}

async function callBillingPass(accessToken: string) {
  const baseUrl = (Deno.env.get("APP_BASE_URL") || "https://www.heysolvely.com").replace(/\/$/, "");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5_000);
  try {
    const result = await fetch(`${baseUrl}/api/pass-status`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: controller.signal,
    });
    if (result.status === 401) throw new Error("unauthorized");
    if (!result.ok) return false; // Fail closed to the free quota if billing is unavailable.
    const body = await result.json().catch(() => null);
    return body?.pass?.tier === "pro" && body?.pass?.status === "active";
  } finally {
    clearTimeout(timeout);
  }
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders });
  if (request.method !== "POST") return response({ error: "method_not_allowed" }, 405);

  const authorization = request.headers.get("Authorization") || "";
  const accessToken = authorization.match(/^Bearer\s+(\S+)$/i)?.[1];
  const publishableKey = request.headers.get("apikey") || "";
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  if (!accessToken || !publishableKey || !supabaseUrl) return response({ error: "unauthorized" }, 401);

  let parsedBody: unknown;
  try {
    parsedBody = await readJsonBody(request);
  } catch (error) {
    if (error instanceof Error && error.message === "request_too_large") {
      return response({ error: "request_too_large" }, 413);
    }
    return response({ error: "invalid_request" }, 400);
  }
  if (!parsedBody || typeof parsedBody !== "object" || Array.isArray(parsedBody)) {
    return response({ error: "invalid_request" }, 400);
  }
  const body = parsedBody as Record<string, unknown>;
  const requestId = typeof body.requestId === "string" ? body.requestId.trim() : "";
  const text = typeof body.text === "string" ? body.text.trim().slice(0, maxTextChars) : "";
  const system = typeof body.system === "string" ? body.system.trim().slice(0, maxTextChars) : "";
  const autoScan = body.autoScan === true;
  const feature = autoScan ? "auto_scan" : body.feature === "screen_help" ? "screen_help" : "homework_help";
  const isSmart = body.isSmart === true;
  const isAnswerOnly = body.isAnswerOnly === true;
  const responseStyle = ["concise", "hints", "steps", "tutor", "adaptive"].includes(String(body.responseStyle))
    ? String(body.responseStyle)
    : "adaptive";
  if (!requestId || requestId.length > 120 || !text || !system) return response({ error: "invalid_request" }, 400);

  let imagePart: ReturnType<typeof parseImage> = null;
  try {
    if (typeof body.imageBase64 === "string" && body.imageBase64.length > maxImageChars) {
      return response({ error: "image_too_large" }, 413);
    }
    imagePart = parseImage(body.imageBase64);
  } catch {
    return response({ error: "invalid_image" }, 400);
  }

  const userClient = createClient(supabaseUrl, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const { data: userData, error: userError } = await userClient.auth.getUser(accessToken);
  if (userError || !userData.user) return response({ error: "unauthorized" }, 401);

  let isPaid = false;
  try {
    isPaid = await callBillingPass(accessToken);
  } catch (error) {
    if (error instanceof Error && error.message === "unauthorized") return response({ error: "unauthorized" }, 401);
    return response({ error: "billing_unavailable" }, 503);
  }

  const serviceKey = defaultKey("SUPABASE_SECRET_KEYS") || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!serviceKey) return response({ error: "assistant_unavailable" }, 503);
  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });

  const model = Deno.env.get("GEMINI_OVERLAY_MODEL") || "gemini-3.5-flash-lite";
  const { data: reservation, error: reserveError } = await admin.rpc("reserve_assistant_usage", {
    p_user_id: userData.user.id,
    p_request_id: requestId,
    p_is_paid: isPaid,
    p_auto_scan: autoScan,
      p_has_image: imagePart !== null,
    p_feature: feature,
    p_model: model,
  });
  if (reserveError) {
    console.error("Assistant usage reservation failed", reserveError.code || "database_error");
    return response({ error: "assistant_unavailable" }, 503);
  }
  if (!reservation?.allowed) {
    const status = reservation?.reason === "free_usage_limit" ? 402 : 429;
    return response({ error: reservation?.reason || "request_rejected" }, status);
  }

  const eventId = reservation.event_id as string;
  const startedAt = Date.now();
  const apiKey = Deno.env.get("GEMINI_API_KEY")?.trim();
  const complete = async (status: "succeeded" | "failed" | "cancelled", outputChars: number, useful: boolean, failureCode: string | null) => {
    const { data, error } = await admin.rpc("complete_assistant_usage", {
      p_user_id: userData.user.id,
      p_event_id: eventId,
      p_status: status,
      p_input_chars: text.length,
      p_output_chars: outputChars,
      p_duration_ms: Math.max(0, Date.now() - startedAt),
      p_useful_answer: useful,
      p_failure_code: failureCode,
    });
    if (error) console.error("Assistant usage completion failed", error.code || "database_error");
    return data;
  };

  if (!apiKey) {
    const usage = await complete("failed", 0, false, "provider_unconfigured");
    return response({ error: "assistant_unavailable", freeUsesRemaining: usage?.free_uses_remaining ?? reservation.free_uses_remaining }, 503);
  }

  const parts: Array<Record<string, unknown>> = [{ text }];
  if (imagePart) parts.push(imagePart);
  const outputTokenLimit = isAnswerOnly ? 450 : responseStyle === "concise" || responseStyle === "hints" ? 650 : responseStyle === "steps" ? 1400 : responseStyle === "tutor" ? 2800 : 1200;
  const payload = {
    systemInstruction: { parts: [{ text: system }] },
    contents: [{ role: "user", parts }],
    generationConfig: {
      maxOutputTokens: outputTokenLimit,
      thinkingConfig: { thinkingLevel: isSmart ? "high" : "minimal" },
    },
  };

  try {
    const providerResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify(payload),
        signal: request.signal,
      },
    );
    if (!providerResponse.ok) {
      const status = providerResponse.status;
      const providerErrorBody = await providerResponse.text().catch(() => "");
      console.error("Gemini provider request failed", JSON.stringify({
        status,
        model,
        body: providerErrorBody.slice(0, 800),
      }));
      const usage = await complete("failed", 0, false, status === 429 ? "provider_rate_limit" : "provider_error");
      return response({ error: status === 429 ? "provider_rate_limit" : "provider_error", freeUsesRemaining: usage?.free_uses_remaining }, status === 429 ? 429 : 502);
    }

    const providerBody = await providerResponse.json();
    const answer = (providerBody?.candidates?.[0]?.content?.parts || [])
      .filter((part: Record<string, unknown>) => !part.thought)
      .map((part: Record<string, unknown>) => typeof part.text === "string" ? part.text : "")
      .join("")
      .trim();
    if (!answer) {
      const usage = await complete("failed", 0, false, "empty_provider_response");
      return response({ error: "empty_provider_response", freeUsesRemaining: usage?.free_uses_remaining }, 502);
    }

    const useful = isUsefulAnswer(answer);
    const usage = await complete("succeeded", answer.length, useful, null);
    return response({
      answer,
      usage: {
        status: "succeeded",
        autoScan,
        successfulScan: autoScan,
        usefulAnswer: useful,
        freeUsesRemaining: usage?.free_uses_remaining ?? reservation.free_uses_remaining,
      },
    });
  } catch (error) {
    const cancelled = error instanceof Error && error.name === "AbortError";
    const usage = await complete(cancelled ? "cancelled" : "failed", 0, false, cancelled ? "cancelled" : "provider_error");
    return response({ error: cancelled ? "cancelled" : "provider_error", freeUsesRemaining: usage?.free_uses_remaining }, cancelled ? 499 : 502);
  }
});
