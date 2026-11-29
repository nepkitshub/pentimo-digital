import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.119.2";

type OrderBody = {
  tenant_slug?: string;
  customer_name?: string;
  customer_phone?: string;
  customer_address?: string;
  fulfillment_type?: "pickup" | "delivery";
  customer_note?: string;
  items?: Array<{ id: string; quantity: number }>;
};

const allowedHeaders = {
  "Access-Control-Allow-Headers": "apikey, authorization, x-client-info, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

function isAllowedOrigin(origin: string | null): boolean {
  if (!origin) return true;
  if (origin === "http://localhost:3000") return true;
  try {
    const url = new URL(origin);
    return url.protocol === "https:" &&
      (url.hostname === "daddys-kitchen.vercel.app" ||
        (url.hostname.startsWith("daddys-kitchen-") && url.hostname.endsWith(".vercel.app")));
  } catch {
    return false;
  }
}

function responseJson(
  body: Record<string, unknown>,
  status: number,
  origin: string | null,
): Response {
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...allowedHeaders,
  });
  if (origin && isAllowedOrigin(origin)) headers.set("Access-Control-Allow-Origin", origin);
  else headers.set("Access-Control-Allow-Origin", "https://daddys-kitchen.vercel.app");
  return new Response(JSON.stringify(body), { status, headers });
}

function hex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function hashClient(ip: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(ip));
  return hex(signature);
}

Deno.serve(async (request: Request) => {
  const origin = request.headers.get("origin");

  if (request.method === "OPTIONS") {
    if (!isAllowedOrigin(origin)) return new Response("Forbidden", { status: 403 });
    return new Response("ok", {
      headers: {
        ...allowedHeaders,
        "Access-Control-Allow-Origin": origin || "https://daddys-kitchen.vercel.app",
      },
    });
  }

  if (request.method !== "POST") {
    return responseJson({ error: "Method not allowed." }, 405, origin);
  }

  if (!isAllowedOrigin(origin)) {
    return responseJson({ error: "Origin not allowed." }, 403, origin);
  }

  const contentLength = Number(request.headers.get("content-length") || "0");
  if (contentLength > 32_000) {
    return responseJson({ error: "Order details are too large." }, 413, origin);
  }

  let body: OrderBody;
  try {
    body = await request.json() as OrderBody;
  } catch {
    return responseJson({ error: "Invalid order details." }, 400, origin);
  }

  const customerName = String(body.customer_name || "").trim();
  const customerPhone = String(body.customer_phone || "").trim();
  const customerAddress = String(body.customer_address || "").trim();
  const fulfillmentType = body.fulfillment_type;
  const customerNote = String(body.customer_note || "").trim();
  const items = body.items;

  if (body.tenant_slug && body.tenant_slug !== "daddys-kitchen") {
    return responseJson({ error: "This ordering page is not available." }, 400, origin);
  }
  if (customerName.length < 2 || customerName.length > 100) {
    return responseJson({ error: "Enter your name to continue." }, 400, origin);
  }
  if (!/^[0-9+() .-]{7,25}$/.test(customerPhone)) {
    return responseJson({ error: "Enter a valid contact number." }, 400, origin);
  }
  if (fulfillmentType !== "pickup" && fulfillmentType !== "delivery") {
    return responseJson({ error: "Choose pickup or delivery." }, 400, origin);
  }
  if (fulfillmentType === "delivery" && customerAddress.length < 8) {
    return responseJson({ error: "Enter your delivery address." }, 400, origin);
  }
  if (customerNote.length > 500) {
    return responseJson({ error: "Special instructions must be 500 characters or fewer." }, 400, origin);
  }
  if (!Array.isArray(items) || items.length < 1 || items.length > 20) {
    return responseJson({ error: "Your basket is empty or contains too many items." }, 400, origin);
  }

  const cleanItems: Array<{ id: string; quantity: number }> = [];
  for (const item of items) {
    if (!item || typeof item.id !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(item.id) ||
      !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 10) {
      return responseJson({ error: "One of the basket items is invalid." }, 400, origin);
    }
    cleanItems.push({ id: item.id, quantity: item.quantity });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  let secretKey = "";
  try {
    const secretKeys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}") as Record<string, string>;
    secretKey = secretKeys.default || "";
  } catch {
    secretKey = "";
  }
  secretKey ||= Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

  if (!supabaseUrl || !secretKey) {
    console.error("Supabase server credentials are not configured for the order function.");
    return responseJson({ error: "Ordering is temporarily unavailable. Please try again later." }, 503, origin);
  }

  const admin = createClient(supabaseUrl, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  try {
    const { data: tenant, error: tenantError } = await admin
      .from("pd_cafe_tenants")
      .select("id,status,features,settings")
      .eq("slug", "daddys-kitchen")
      .maybeSingle();

    if (tenantError || !tenant || tenant.status !== "active") {
      return responseJson({ error: "This kitchen is not currently accepting orders." }, 409, origin);
    }

    const ip = request.headers.get("cf-connecting-ip") ||
      request.headers.get("x-real-ip") ||
      "unknown";
    const clientHash = await hashClient(ip, secretKey);
    const bucketStart = new Date(Math.floor(Date.now() / 60_000) * 60_000).toISOString();

    const { data: requestCount, error: rateError } = await admin.rpc(
      "pd_cafe_consume_order_rate_limit",
      {
        p_tenant_id: tenant.id,
        p_client_hash: clientHash,
        p_bucket_start: bucketStart,
      },
    );

    if (rateError) {
      console.error("Order rate-limit check failed:", rateError.message);
      return responseJson({ error: "Ordering is temporarily unavailable. Please try again later." }, 503, origin);
    }
    if (Number(requestCount) > 5) {
      return responseJson({ error: "Too many order attempts. Please wait a minute and try again." }, 429, origin);
    }

    const { data: result, error: orderError } = await admin.rpc(
      "pd_cafe_submit_order_internal",
      {
        p_tenant_slug: "daddys-kitchen",
        p_customer_name: customerName,
        p_customer_phone: customerPhone,
        p_customer_address: customerAddress,
        p_fulfillment_type: fulfillmentType,
        p_customer_note: customerNote,
        p_items: cleanItems,
      },
    );

    if (orderError) {
      const message = orderError.message || "";
      const status = message.toLowerCase().includes("not open") ? 409 : 400;
      return responseJson(
        { error: status === 409 ? "Online ordering is not open yet. Please try again later." : message },
        status,
        origin,
      );
    }

    return responseJson({ order: result }, 201, origin);
  } catch (error) {
    console.error("Order submission failed:", error instanceof Error ? error.message : "Unknown error");
    return responseJson({ error: "We could not submit your order. Please try again." }, 500, origin);
  }
});
