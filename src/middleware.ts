import { NextResponse, type NextRequest } from "next/server";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/exam",
  "/admin",
  "/teacher",
  "/mistakes",
  "/vocabulary",
  "/writing",
  "/speaking",
];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );

  if (isProtected) {
    const sessionCookie = req.cookies.get("cefrpro_session")?.value;
    if (!sessionCookie) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/exam/:path*",
    "/admin/:path*",
    "/teacher/:path*",
    "/mistakes/:path*",
    "/vocabulary/:path*",
    "/writing/:path*",
    "/speaking/:path*",
  ],
};
