/** أصول (origins) تطبيق الموبايل المغلّف بـ Capacitor. الويب العادي نفس الأصل فمش محتاج CORS. */
const NATIVE_APP_ORIGINS = ["https://localhost", "http://localhost", "capacitor://localhost", "ionic://localhost"];

export function allowedOrigins(extra: string | undefined = process.env.ALLOWED_ORIGINS): string[] {
  const fromEnv = (extra ?? "")
    .split(",")
    .map((item) => item.trim().replace(/\/+$/, ""))
    .filter(Boolean);
  return [...NATIVE_APP_ORIGINS, ...fromEnv];
}

/** بيرجّع الأصل لو مسموح له، غير كده null. من غير wildcard عشان الطلبات فيها Authorization. */
export function resolveAllowedOrigin(origin: string | undefined, extra?: string): string | null {
  if (!origin) return null;
  return allowedOrigins(extra).includes(origin) ? origin : null;
}
