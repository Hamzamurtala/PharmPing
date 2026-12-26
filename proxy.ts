import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "./lib/auth";

const AUTH_PAGES = ["/login", "/register"];
const PATIENT_PREFIXES = ["/dashboard", "/requests"];
const PHARMACIST_PREFIXES = ["/pharmacy"];
const SHARED_PROTECTED_PREFIXES = ["/reservations", "/settings", "/notifications"];

function matchesPrefix(pathname: string, prefixes: string[]): boolean {
  return prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await verifySessionToken(token) : null;

  const isAuthPage = AUTH_PAGES.includes(pathname);
  const isPatientRoute = matchesPrefix(pathname, PATIENT_PREFIXES);
  const isPharmacistRoute = matchesPrefix(pathname, PHARMACIST_PREFIXES);
  const isSharedProtected = matchesPrefix(pathname, SHARED_PROTECTED_PREFIXES);

  if (isAuthPage && session) {
    const dest =
      session.role === "PHARMACIST" ? "/pharmacy/dashboard" : "/dashboard";
    return NextResponse.redirect(new URL(dest, request.url));
  }

  if (isPatientRoute || isPharmacistRoute || isSharedProtected) {
    if (!session) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }

    if (isPatientRoute && session.role !== "PATIENT") {
      return NextResponse.redirect(new URL("/pharmacy/dashboard", request.url));
    }

    if (isPharmacistRoute && session.role !== "PHARMACIST") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|images|favicon.ico|sw.js|manifest.webmanifest|.*\\.(?:png|svg|ico|jpg|jpeg|webp)$).*)",
  ],
};
