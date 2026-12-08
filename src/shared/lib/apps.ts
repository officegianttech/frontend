export const CORPORATE_APP_URL =
  import.meta.env.VITE_CORPORATE_APP_URL ?? "http://localhost:5176";

export function corporateUrl(path = "/") {
  const base = CORPORATE_APP_URL.replace(/\/$/, "");
  const suffix = path.startsWith("/") ? path : `/${path}`;
  return `${base}${suffix}`;
}
