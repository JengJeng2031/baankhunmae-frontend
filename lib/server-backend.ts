/**
 * Nest base URL for Server Components / Route Handlers only (no NEXT_PUBLIC_ required).
 */
export function getServerBackendUrl(): string {
  const raw =
    process.env.BACKEND_URL?.trim() ||
    "http://localhost:3001";
  return raw.replace(/\/+$/, "");
}
