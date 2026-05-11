"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { useStartNavigationLoading } from "@/components/navigation-loading";
import { getClientBackendUrl } from "@/lib/client-backend";

const COOKIE_MAX_AGE_SEC = 60 * 60 * 24 * 7;

export default function LoginPage() {
  const router = useRouter();
  const startNavLoading = useStartNavigationLoading();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`${getClientBackendUrl()}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json().catch(() => null)) as
        | { access_token?: string; message?: unknown }
        | null;
      if (!res.ok) {
        const msg =
          typeof data?.message === "string"
            ? data.message
            : Array.isArray(data?.message)
              ? String(data.message[0])
              : "Login failed";
        throw new Error(msg);
      }
      const access = data?.access_token;
      if (!access) throw new Error("No access token in response");

      document.cookie = `access_token=${encodeURIComponent(access)}; Path=/; Max-Age=${COOKIE_MAX_AGE_SEC}; SameSite=Lax`;
      startNavLoading();
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      const network =
        err instanceof TypeError ||
        msg === "Failed to fetch" ||
        msg.toLowerCase().includes("network");
      setError(
        network
          ? [
              "Cannot reach the API.",
              "Vercel: set BACKEND_URL to your Railway Nest URL for Production and Preview, redeploy. Delete NEXT_PUBLIC_BACKEND_URL if it is localhost.",
              "If you call Railway directly (NEXT_PUBLIC_*), enable CORS on Nest (e.g. CORS_ALLOW_VERCEL=1).",
            ].join(" ")
          : msg,
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-background px-4 py-12">
      <div className="mx-auto flex w-full max-w-7xl flex-col items-center">
        <div className="w-full max-w-md rounded-2xl border border-brand/20 bg-white p-8 shadow-sm dark:border-brand/25 dark:bg-[#171916]">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Sign in
        </h1>
        <p className="mt-2 text-sm text-foreground/70">
          Use the credentials configured in the API{" "}
          <code className="rounded bg-brand-muted px-1 py-0.5 text-xs text-foreground">
            .env
          </code>
          .
        </p>
        <form className="mt-6 flex flex-col gap-4" onSubmit={onSubmit}>
          <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground">
            Email
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(ev) => setEmail(ev.target.value)}
              className="rounded-lg border border-brand/25 bg-white px-3 py-2 text-base font-normal text-foreground outline-none transition-shadow focus:border-brand focus:ring-2 focus:ring-brand/35 dark:border-brand/30 dark:bg-[#1c1f19]"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground">
            Password
            <input
              type="password"
              autoComplete="current-password"
              required
              minLength={8}
              value={password}
              onChange={(ev) => setPassword(ev.target.value)}
              className="rounded-lg border border-brand/25 bg-white px-3 py-2 text-base font-normal text-foreground outline-none transition-shadow focus:border-brand focus:ring-2 focus:ring-brand/35 dark:border-brand/30 dark:bg-[#1c1f19]"
            />
          </label>
          {error ? (
            <p
              role="alert"
              className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800 dark:bg-red-950/40 dark:text-red-300"
            >
              {error}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex h-11 items-center justify-center rounded-lg bg-brand px-4 text-sm font-medium text-brand-foreground transition-colors hover:bg-brand-hover disabled:opacity-60"
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
      </div>
    </div>
  );
}
