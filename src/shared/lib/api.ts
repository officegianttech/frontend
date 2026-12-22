import axios from "axios";

function resolveApiUrl() {
  const configured =
    import.meta.env.VITE_API_URL?.trim() || "http://localhost:4000/api/v1";

  if (typeof window === "undefined" || !import.meta.env.DEV) {
    return configured.replace(/\/$/, "");
  }

  try {
    const url = new URL(configured, window.location.origin);
    const pageHost = window.location.hostname;
    const apiIsLoopback =
      url.hostname === "localhost" || url.hostname === "127.0.0.1";
    const pageIsLoopback =
      pageHost === "localhost" || pageHost === "127.0.0.1";

    if (apiIsLoopback && !pageIsLoopback) {
      url.hostname = pageHost;
    }

    return url.toString().replace(/\/$/, "");
  } catch {
    return configured.replace(/\/$/, "");
  }
}

const API_URL = resolveApiUrl();

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

export { API_URL };
