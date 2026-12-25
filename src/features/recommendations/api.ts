import type { ProductSummary } from "@/components/marketplace/ProductCard";

export type RecommendationConstraints = {
  minPrice: number | null;
  maxPrice: number | null;
  category: string | null;
};

export type RecommendationResult = ProductSummary & {
  reason: string | null;
};

export type RecommendationResponse = {
  query: string;
  constraints: RecommendationConstraints;
  mode: "ai" | "fallback";
  notice: string | null;
  results: RecommendationResult[];
};

export class RecommendationRequestError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly status = 0,
  ) {
    super(message);
  }
}

export class RecommendationCancelled extends Error {}

const timeoutMs = 20_000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

// Defensive shape check: the browser renders only what React escapes, and only known fields.
function isEnvelope(value: unknown): value is { data: RecommendationResponse } {
  if (!isRecord(value) || !isRecord(value.data)) return false;
  const data = value.data;
  const constraints = data.constraints;
  const notice = data.notice;
  const category = isRecord(constraints) ? constraints.category : undefined;
  return typeof data.query === "string"
    && (data.mode === "ai" || data.mode === "fallback")
    && (notice === null || typeof notice === "string")
    && isRecord(constraints)
    && (constraints.minPrice === null || typeof constraints.minPrice === "number")
    && (constraints.maxPrice === null || typeof constraints.maxPrice === "number")
    && (category === null || typeof category === "string")
    && Array.isArray(data.results)
    && data.results.every(item =>
      isRecord(item)
      && typeof item.id === "string"
      && typeof item.name === "string"
      && (item.reason === null || typeof item.reason === "string"));
}

function errorFromBody(body: unknown, status: number) {
  const error = isRecord(body) && isRecord(body.error) ? body.error : undefined;
  if (error && typeof error.code === "string" && typeof error.message === "string") {
    return new RecommendationRequestError(error.code, error.message, status);
  }
  return new RecommendationRequestError("REQUEST_FAILED", "Could not get AI recommendations. Please try again.", status);
}

function requestFailure(signal: AbortSignal, timeout: AbortSignal) {
  if (signal.aborted) return new RecommendationCancelled();
  if (timeout.aborted) return new RecommendationRequestError("TIMEOUT", "The AI search took too long. Please try again.");
  return new RecommendationRequestError("NETWORK", "Could not reach the recommendation service. Check your connection and try again.");
}

// Same-origin POST through the Next.js rewrite. A caller-supplied signal cancels the request
// (Stop or a newer search); a 20s timer covers the server's 12s provider budget plus margin.
export async function fetchRecommendations(query: string, signal: AbortSignal): Promise<RecommendationResponse> {
  const timeout = AbortSignal.timeout(timeoutMs);
  const combined = AbortSignal.any([signal, timeout]);
  let response: Response;
  try {
    response = await fetch("/api/recommendations", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ query }),
      cache: "no-store",
      redirect: "error",
      signal: combined,
    });
  } catch {
    throw requestFailure(signal, timeout);
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    if (signal.aborted || timeout.aborted) throw requestFailure(signal, timeout);
    if (!response.ok) throw new RecommendationRequestError("REQUEST_FAILED", "Could not get AI recommendations. Please try again.", response.status);
    throw new RecommendationRequestError("INVALID_RESPONSE", "The recommendation service returned an unexpected answer. Please try again.", response.status);
  }

  if (!response.ok) throw errorFromBody(body, response.status);
  if (!isEnvelope(body)) {
    throw new RecommendationRequestError("INVALID_RESPONSE", "The recommendation service returned an unexpected answer. Please try again.");
  }
  return {
    ...body.data,
    results: body.data.results.map(item => ({
      ...item,
      reason: typeof item.reason === "string" && item.reason.trim() ? item.reason : null,
    })),
  };
}
