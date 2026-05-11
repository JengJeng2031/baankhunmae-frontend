/**
 * Base URL for **browser** fetches to Nest.
 *
 * - If `NEXT_PUBLIC_BACKEND_URL` is set → call the API directly (needs CORS on Nest).
 * - Otherwise → same-origin `/api-backend` (Next `rewrites` to `BACKEND_URL`). Use this
 *   on Vercel when you only set `BACKEND_URL`: no CORS, no `NEXT_PUBLIC_*` required.
 * - In development, default to `http://localhost:3001` when neither path applies.
 */
export function getClientBackendUrl(): string {
  const direct = process.env.NEXT_PUBLIC_BACKEND_URL?.trim();
  if (direct) return direct.replace(/\/+$/, "");

  if (process.env.NODE_ENV === "development") {
    return "http://localhost:3001";
  }

  return "/api-backend";
}

