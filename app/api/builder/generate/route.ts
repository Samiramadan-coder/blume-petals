import { NextRequest } from "next/server";
import type { Flower, Product } from "@/types/products";
import { clientIpHeaders } from "@/lib/client-ip";
import { generateBouquet, prepareBouquet } from "@/lib/generateBouquet";
import {
  BouquetGenerationError,
  type BouquetGenerationErrorCode,
} from "@/lib/bouquet-generation-errors";
import {
  canGenerate,
  reserveGeneration,
  secondsUntilReset,
} from "@/lib/generation-limit";

/**
 * Generates the /builder bouquet preview with Gemini on the server, so the
 * Gemini key (GEMINI_API_KEY) never reaches the browser.
 *
 * Every call costs money, so it requires a signed-in user and is limited per
 * user per day (lib/generation-limit.ts). The browser sends only ids; the
 * container and flower images are looked up in our own catalog here, so the
 * request cannot make Gemini (or this server) fetch arbitrary URLs.
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

type GenerateRequest = {
  template_id: number;
  slots: { variant_id: number; qty: number }[];
};

const STATUS: Record<BouquetGenerationErrorCode, number> = {
  unauthorized: 401,
  rate_limited: 429,
  invalid_request: 400,
  missing_container: 400,
  no_flowers: 400,
  flower_unavailable: 400,
  invalid_image: 400,
  too_many_flowers: 400,
  missing_api_key: 500,
  no_image_returned: 502,
  request_failed: 502,
};

function errorResponse(code: BouquetGenerationErrorCode, init?: ResponseInit) {
  return Response.json(
    { code },
    {
      ...init,
      status: STATUS[code],
      headers: { "Cache-Control": "no-store", ...init?.headers },
    },
  );
}

async function apiGet<T>(
  request: NextRequest,
  path: string,
  token?: string,
): Promise<T | null> {
  const headers: Record<string, string> = {
    Accept: "application/json",
    ...clientIpHeaders(request.headers),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    const response = await fetch(new URL(path, API_URL), {
      headers,
      cache: "no-store",
    });

    return response.ok ? ((await response.json()) as T) : null;
  } catch (error) {
    console.error(`Builder generate: GET ${path} failed`, error);
    return null;
  }
}

function isPositiveInt(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

function parseBody(body: unknown): GenerateRequest | null {
  if (!body || typeof body !== "object") return null;

  const { template_id, slots } = body as Record<string, unknown>;

  if (!isPositiveInt(template_id) || !Array.isArray(slots)) return null;
  if (slots.length > 100) return null;

  const parsed: GenerateRequest["slots"] = [];

  for (const slot of slots) {
    if (!slot || typeof slot !== "object") return null;

    const { variant_id, qty } = slot as Record<string, unknown>;

    if (!isPositiveInt(variant_id)) return null;
    if (typeof qty !== "number" || !Number.isInteger(qty) || qty < 0) {
      return null;
    }

    parsed.push({ variant_id, qty });
  }

  return { template_id, slots: parsed };
}

export async function POST(request: NextRequest) {
  // A cross-site form cannot send JSON without a CORS preflight
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return errorResponse("invalid_request");
  }

  const token = request.cookies.get("token")?.value;
  if (!token) return errorResponse("unauthorized");

  const me = await apiGet<{ data?: { user?: { id?: number } } }>(
    request,
    "/api/v1/auth/me",
    token,
  );
  const userId = me?.data?.user?.id;
  if (!isPositiveInt(userId)) return errorResponse("unauthorized");

  const retryAfter = { headers: { "Retry-After": String(secondsUntilReset()) } };

  // Fail fast before the catalog lookups; the real reservation is below
  if (!canGenerate(userId)) return errorResponse("rate_limited", retryAfter);

  const body = parseBody(await request.json().catch(() => null));
  if (!body) return errorResponse("invalid_request");

  const [templates, flowers] = await Promise.all([
    apiGet<{ data: { items: Product[] } }>(
      request,
      "/api/v1/products?made_to_order=1",
    ),
    apiGet<{ data: { items: Flower[] } }>(
      request,
      "/api/v1/builder/flowers",
    ),
  ]);

  if (!templates || !flowers) return errorResponse("request_failed");

  const template = templates.data.items.find(
    (item) => item.id === body.template_id,
  );

  let assets;
  try {
    assets = await prepareBouquet(
      { containerUrl: template?.image_url, slots: body.slots },
      flowers.data.items,
    );
  } catch (error) {
    return error instanceof BouquetGenerationError
      ? errorResponse(error.code)
      : errorResponse("request_failed");
  }

  const release = reserveGeneration(userId);
  if (!release) return errorResponse("rate_limited", retryAfter);

  try {
    const result = await generateBouquet(assets);
    release({ refund: false });

    return Response.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const code =
      error instanceof BouquetGenerationError ? error.code : "request_failed";

    // A request Gemini rejected is not billed, so it does not use up the
    // user's allowance; an answer without an image may be, so it does
    release({ refund: code !== "no_image_returned" });

    return errorResponse(code);
  }
}
