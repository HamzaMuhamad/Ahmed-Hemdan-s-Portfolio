import { sendWhatsApp } from "@/lib/sendWhatsApp";

const RATE_LIMIT_MAX_REQUESTS = 5;
const RATE_LIMIT_WINDOW_MILLISECONDS = 10 * 60 * 1000;

interface RateLimitWindow {
  requestCount: number;
  windowStartedAt: number;
}

// This in-memory limit is per server instance; move it to Redis/Upstash for serverless deployments.
const rateLimitWindowsByIp = new Map<string, RateLimitWindow>();

function isRecord(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function getCorsHeaders(requestOrigin: string | null): Headers {
  const headers = new Headers({ Vary: "Origin" });
  const allowedOrigin = process.env.ALLOWED_ORIGIN;

  if (allowedOrigin && requestOrigin === allowedOrigin) {
    headers.set("Access-Control-Allow-Origin", allowedOrigin);
    headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
    headers.set("Access-Control-Allow-Headers", "Content-Type");
    headers.set("Access-Control-Max-Age", "86400");
  }

  return headers;
}

function jsonResponse(
  body: Record<string, boolean | string>,
  status: number,
  requestOrigin: string | null,
): Response {
  return Response.json(body, {
    status,
    headers: getCorsHeaders(requestOrigin),
  });
}

function hasExceededRateLimit(requestIpAddress: string, currentTime: number) {
  for (const [storedIpAddress, rateLimitWindow] of rateLimitWindowsByIp) {
    if (
      currentTime - rateLimitWindow.windowStartedAt >=
      RATE_LIMIT_WINDOW_MILLISECONDS
    ) {
      rateLimitWindowsByIp.delete(storedIpAddress);
    }
  }

  const currentRateLimitWindow = rateLimitWindowsByIp.get(requestIpAddress);
  if (!currentRateLimitWindow) {
    rateLimitWindowsByIp.set(requestIpAddress, {
      requestCount: 1,
      windowStartedAt: currentTime,
    });
    return false;
  }

  if (currentRateLimitWindow.requestCount >= RATE_LIMIT_MAX_REQUESTS) {
    return true;
  }

  currentRateLimitWindow.requestCount += 1;
  return false;
}

function getRequestIpAddress(request: Request) {
  const forwardedIpAddress = request.headers
    .get("x-forwarded-for")
    ?.split(",")[0]
    ?.trim();

  return (
    forwardedIpAddress ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

export function OPTIONS(request: Request) {
  const allowedOrigin = process.env.ALLOWED_ORIGIN;
  const requestOrigin = request.headers.get("origin");

  if (!allowedOrigin) {
    return new Response(null, { status: 500 });
  }

  if (requestOrigin !== allowedOrigin) {
    return new Response(null, {
      status: 403,
      headers: { Vary: "Origin" },
    });
  }

  return new Response(null, {
    status: 204,
    headers: getCorsHeaders(requestOrigin),
  });
}

export async function POST(request: Request) {
  const allowedOrigin = process.env.ALLOWED_ORIGIN;
  const requestOrigin = request.headers.get("origin");

  if (!allowedOrigin) {
    return jsonResponse(
      { ok: false, error: "Contact service is not configured." },
      500,
      requestOrigin,
    );
  }

  if (requestOrigin !== allowedOrigin) {
    return jsonResponse(
      { ok: false, error: "This origin is not allowed." },
      403,
      requestOrigin,
    );
  }

  let requestBody: unknown;
  try {
    requestBody = await request.json();
  } catch {
    return jsonResponse(
      { ok: false, error: "Submit a valid JSON request." },
      400,
      requestOrigin,
    );
  }

  if (!isRecord(requestBody)) {
    return jsonResponse(
      { ok: false, error: "Submit a valid contact request." },
      400,
      requestOrigin,
    );
  }

  const honeypotValue =
    typeof requestBody.website === "string"
      ? requestBody.website.trim()
      : "";

  if (honeypotValue) {
    return jsonResponse({ ok: true }, 200, requestOrigin);
  }

  const requestIpAddress = getRequestIpAddress(request);
  if (
    hasExceededRateLimit(requestIpAddress, Date.now())
  ) {
    return jsonResponse(
      { ok: false, error: "Too many requests. Please try again later." },
      429,
      requestOrigin,
    );
  }

  const name =
    typeof requestBody.name === "string" ? requestBody.name.trim() : "";
  const email =
    typeof requestBody.email === "string" ? requestBody.email.trim() : "";
  const phone =
    typeof requestBody.phone === "string"
      ? requestBody.phone.trim()
      : "";
  const budget =
    typeof requestBody.budget === "string" ? requestBody.budget.trim() : "";
  const message =
    typeof requestBody.message === "string"
      ? requestBody.message.trim()
      : "";

  if (
    requestBody.budget !== undefined &&
    typeof requestBody.budget !== "string"
  ) {
    return jsonResponse(
      { ok: false, error: "Budget range must be text." },
      400,
      requestOrigin,
    );
  }

  if (!name || !email || !phone || !message) {
    return jsonResponse(
      { ok: false, error: "Name, email, phone, and message are required." },
      400,
      requestOrigin,
    );
  }

  if (
    name.length > 100 ||
    email.length > 254 ||
    phone.length > 30 ||
    budget.length > 100 ||
    message.length > 1000
  ) {
    return jsonResponse(
      {
        ok: false,
        error:
          "Name must be at most 100 characters, email 254, phone 30, budget 100, and message 1,000.",
      },
      400,
      requestOrigin,
    );
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return jsonResponse(
      { ok: false, error: "Enter a valid email address." },
      400,
      requestOrigin,
    );
  }

  if (!/^\+?[0-9\s().-]+$/.test(phone) || phone.replace(/\D/g, "").length < 7) {
    return jsonResponse(
      { ok: false, error: "Enter a valid phone number." },
      400,
      requestOrigin,
    );
  }

  try {
    await sendWhatsApp({ name, email, phone, budget, message });
    return jsonResponse({ ok: true }, 200, requestOrigin);
  } catch (error) {
    console.error(
      "WhatsApp contact delivery failed.",
      error instanceof Error ? error.message : error,
    );
    return jsonResponse(
      { ok: false, error: "We could not send your request right now." },
      500,
      requestOrigin,
    );
  }
}
