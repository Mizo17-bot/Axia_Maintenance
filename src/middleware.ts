import { jwtVerify } from "jose";
import { NextResponse, type NextRequest } from "next/server";
import { AUTH_COOKIE } from "@/lib/auth/constants";
import { canAccessPath, dashboardPathForRole } from "@/lib/auth/redirects";

const issuer = "AxiaMaintenance";
const audience = "AxiaMaintenanceClients";

async function verifyToken(token: string) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET manquant.");
  const { payload } = await jwtVerify(token, new TextEncoder().encode(secret), {
    issuer,
    audience,
  });
  const role = typeof payload.role === "string" ? payload.role : "";
  return { role };
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const token = request.cookies.get(AUTH_COOKIE)?.value;

  if (pathname === "/register") {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (pathname.startsWith("/dashboard")) {
    if (!token) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("from", pathname);
      return NextResponse.redirect(url);
    }
    try {
      const { role } = await verifyToken(token);
      if (!canAccessPath(role, pathname)) {
        const url = request.nextUrl.clone();
        url.pathname = dashboardPathForRole(role);
        url.search = "";
        return NextResponse.redirect(url);
      }
    } catch {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("expired", "1");
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  if (pathname === "/login") {
    if (!token) return NextResponse.next();
    try {
      const { role } = await verifyToken(token);
      const url = request.nextUrl.clone();
      url.pathname = dashboardPathForRole(role);
      url.search = "";
      return NextResponse.redirect(url);
    } catch {
      const res = NextResponse.next();
      res.cookies.set(AUTH_COOKIE, "", { maxAge: 0, path: "/" });
      return res;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/register"],
};
