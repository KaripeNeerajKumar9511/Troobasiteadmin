export const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
export const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

/** Resolve stored image paths so previews load from the public site or Django media. */
export function previewSrc(src: string | undefined | null): string {
  const value = (src || "").trim();
  if (!value) return "";
  if (/^https?:\/\//i.test(value) || value.startsWith("data:")) return value;
  if (value.startsWith("//")) return `http:${value}`;
  if (value.startsWith("/media/") || value.startsWith("media/")) {
    const path = value.startsWith("/") ? value : `/${value}`;
    return `${API.replace(/\/$/, "")}${path}`;
  }
  const path = value.startsWith("/") ? value : `/${value}`;
  return `${SITE.replace(/\/$/, "")}${path}`;
}
