interface RateLimitBucket {
  count: number;
  resetAt: number;
}

declare global {
  // eslint-disable-next-line no-var
  var __cefrProRateLimits: Map<string, RateLimitBucket> | undefined;
}

function getBucketMap(): Map<string, RateLimitBucket> {
  if (!globalThis.__cefrProRateLimits) {
    globalThis.__cefrProRateLimits = new Map<string, RateLimitBucket>();
  }
  return globalThis.__cefrProRateLimits;
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

export function checkRateLimit(params: {
  key: string;
  limit: number;
  windowMs: number;
}): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
  const map = getBucketMap();
  const now = Date.now();

  // Opportunistic cleanup so memory stays tiny
  if (map.size > 2000) {
    for (const [k, v] of map.entries()) {
      if (v.resetAt <= now) map.delete(k);
    }
  }

  const existing = map.get(params.key);
  if (!existing || existing.resetAt <= now) {
    map.set(params.key, { count: 1, resetAt: now + params.windowMs });
    return {
      allowed: true,
      remaining: Math.max(0, params.limit - 1),
      retryAfterSeconds: 0,
    };
  }

  if (existing.count >= params.limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, params.limit - existing.count),
    retryAfterSeconds: 0,
  };
}
