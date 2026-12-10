import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

const DEV_FALLBACK_SECRET = "dusol_dev_only_jwt_secret_change_in_production";

function getJwtSecret(): Uint8Array | null {
  const secret = process.env.ADMIN_JWT_SECRET?.trim();
  if (secret) {
    return new TextEncoder().encode(secret);
  }
  if (process.env.NODE_ENV === "production") {
    return null;
  }
  return new TextEncoder().encode(DEV_FALLBACK_SECRET);
}

async function isValidSession(token: string): Promise<boolean> {
  const secret = getJwtSecret();
  if (!secret) return false;
  try {
    const { payload } = await jwtVerify(token, secret);
    const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
    const allowedEmail = process.env.ADMIN_ALLOWED_EMAIL?.trim().toLowerCase();
    if (!email) return false;
    if (allowedEmail && email !== allowedEmail) return false;
    return true;
  } catch {
    return false;
  }
}

const COOKIE_NAME = "dusol_admin_session";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Only protect /admin routes
  if (pathname.startsWith("/admin")) {
    // Allow public access to login page and login API
    if (pathname === "/admin/login" || pathname === "/admin/login/") {
      // If user is already authenticated and visits login page, redirect to dashboard
      const token = request.cookies.get(COOKIE_NAME)?.value;
      if (token && (await isValidSession(token))) {
        return NextResponse.redirect(new URL("/admin/dashboard", request.url));
      }
      return NextResponse.next();
    }

    // Protect all other /admin routes
    const token = request.cookies.get(COOKIE_NAME)?.value;
    if (!token) {
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }

    if (await isValidSession(token)) {
      return NextResponse.next();
    }

    // Invalid/expired token
    const loginUrl = new URL("/admin/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    loginUrl.searchParams.set("error", "session_expired");
    const response = NextResponse.redirect(loginUrl);
    response.cookies.delete(COOKIE_NAME);
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
