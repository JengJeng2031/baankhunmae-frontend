export function getClientBackendUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_BACKEND_URL?.trim() ||
    "http://localhost:3001";
  return raw.replace(/\/+$/, "");
}

