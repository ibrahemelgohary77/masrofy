/** عنوان السيرفر. في الويب العادي فاضي (نفس الأصل)، وفي تطبيق الموبايل لازم يتحدد وقت البناء. */
export function apiBaseUrl(): string {
  const raw = (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_API_BASE_URL;
  return (raw ?? "").trim().replace(/\/+$/, "");
}

export function apiUrl(path: string): string {
  return `${apiBaseUrl()}${path}`;
}

/** هل التطبيق شغال جوه غلاف Capacitor (APK)؟ */
export function isNativeApp(): boolean {
  if (typeof window === "undefined") return false;
  const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
  return Boolean(cap?.isNativePlatform?.());
}
