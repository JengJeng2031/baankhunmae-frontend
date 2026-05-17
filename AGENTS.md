<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# baankhunmae-frontend — agent guide

Dormitory management UI (Thai). Monorepo sibling: **`../baankhunmae-backend`** (NestJS + Prisma + PostgreSQL). Read backend `AGENTS.md` when changing APIs or schema.

## Stack

- Next.js **16** App Router, React 19, TypeScript, Tailwind v4
- Auth: JWT in cookie `access_token` (set on login)
- API: Nest on port **3001** (dev)

## Before exploring the repo

1. Check this file and the feature folder you touch (e.g. `app/dashboard/rooms/[id]/lease/`).
2. Reuse existing helpers — do not reinvent fetch, auth, alerts, or pagination.
3. Prefer **small, focused diffs**; match surrounding style; no drive-by refactors.

## API calls

| Context | Use |
|--------|-----|
| Server Components / RSC | `backendFetch(path)` from `@/lib/server-backend-fetch` — sends Bearer from cookie, `cache: "no-store"` |
| Client Components (forms, uploads) | `fetch(\`${getClientBackendUrl()}${path}\`, { headers: clientAuthHeaders(), ... })` |
| File images from uploads | `fileProxySrc(path)` → `/api/files/...` |

Env: `BACKEND_URL` for server rewrites; browser may use `/api-backend` or `NEXT_PUBLIC_BACKEND_URL` (see `lib/client-backend.ts`).

## App structure

```
app/
  login/              # client login → cookie → /dashboard
  dashboard/
    layout.tsx        # DashboardShell (sidebar)
    page.tsx          # floor plan
    overview/ audit/ admins/
    rooms/[id]/       # room subnav: overview | lease | inventory
lib/                  # server-backend, client-auth-headers, swal, file-proxy
components/           # shared UI (pagination-bar, font-awesome-icon, …)
public/               # static assets, fonts (TH Sarabun PSK for lease PDF)
```

## UI conventions

- Language: **Thai** copy for users; code/comments English OK.
- Theme: CSS vars `--brand`, `--brand-hover`, `text-brand`, `bg-brand`, `dark:` variants.
- Feedback: `swalAlert` / `swalToast` / `swalConfirm` from `@/lib/swal` (not `alert()`).
- Navigation loading: `useStartNavigationLoading()` before `router.push`.
- Lists with pages: server page + `searchParams` Promise + `PaginationBar` (see `app/dashboard/admins/page.tsx`).
- **Font Awesome**: Kit replaces `<i>` with `<svg>` → hydration errors. Use `FontAwesomeIcon` from `@/components/font-awesome-icon`, not raw `<i className="fa-solid …">`.

## Next.js patterns here

- `params` / `searchParams` are **Promises** — `const { id } = await params`.
- `"use client"` only when needed (forms, modals, browser APIs).
- Do not use Framer Motion; never write `motion.div` — use plain `div`.
- Lease PDF: `html2pdf.js` bundle via `load-html2pdf.ts`; fonts in `public/fonts/th-sarabun/`; export `export-lease-pdf.ts`.

## Do not

- Commit unless the user asks.
- Add markdown docs the user did not request.
- Put secrets in `NEXT_PUBLIC_*`.
- Fetch PII into audit logs (backend rule; frontend should not log renter payloads).

## Common tasks → start here

| Task | Location |
|------|----------|
| Floor plan / rooms | `app/dashboard/floor-plan.tsx`, `rooms-data.ts` |
| Room / renter CRUD | `app/dashboard/rooms/[id]/` |
| Lease contract PDF | `app/dashboard/rooms/[id]/lease/` |
| Admins | `app/dashboard/admins/`, API `GET/POST /admins` |
| Overview stats | `app/dashboard/overview/` → `/reports/overview` |

## Verify

```bash
npm run lint
npx tsc --noEmit
```

After backend schema changes: `cd ../baankhunmae-backend && npx prisma migrate deploy`.
