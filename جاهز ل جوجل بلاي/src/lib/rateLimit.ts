import type { NextFunction, Request, Response } from "express";

type RateBucket = { count: number; resetAt: number };

/**
 * حد بسيط للطلبات لكل عنوان IP (في الذاكرة).
 * بيحمي مفتاح الذكاء الاصطناعي من الاستهلاك الزايد، ومناسب لسيرفر واحد.
 * لو هتشغّل أكتر من سيرفر، استبدله بـ Redis أو بخدمة على مستوى الـ proxy.
 */
export function createRateLimiter(options: { windowMs: number; max: number; message: string }) {
  const buckets = new Map<string, RateBucket>();
  const sweep = setInterval(() => {
    const now = Date.now();
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(key);
    }
  }, options.windowMs);
  sweep.unref();

  return (req: Request, res: Response, next: NextFunction) => {
    const key = req.ip || req.socket.remoteAddress || "unknown";
    const now = Date.now();
    const bucket = buckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + options.windowMs });
      next();
      return;
    }
    bucket.count += 1;
    if (bucket.count > options.max) {
      res.setHeader("Retry-After", String(Math.ceil((bucket.resetAt - now) / 1000)));
      res.status(429).json({ error: options.message });
      return;
    }
    next();
  };
}

