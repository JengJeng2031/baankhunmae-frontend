import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const LOGIN = "/login";

function hasToken(req: NextRequest) {
  return Boolean(req.cookies.get("access_token")?.value);
}

export function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const authed = hasToken(req);

  if (path === "/") {
    return NextResponse.redirect(new URL(LOGIN, req.url));
  }

  if (path.startsWith("/dashboard") && !authed) {
    return NextResponse.redirect(new URL(LOGIN, req.url));
  }

  if (path.startsWith("/api/files") && !authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (path === LOGIN && authed) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/login", "/dashboard", "/dashboard/:path*", "/api/files/:path*"],
};
