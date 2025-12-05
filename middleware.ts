import { NextRequest, NextResponse } from "next/server"

const PUBLIC_PATHS = ["/login", "/api/login"]

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Allow login page, login API, and system files
  if (
    PUBLIC_PATHS.some((p) => pathname.startsWith(p)) ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon")
  ) {
    return NextResponse.next()
  }

  // Check login cookie
  const role = req.cookies.get("md_pos_role")?.value

  // If no cookie, redirect to login
  if (!role) {
    const loginUrl = new URL("/login", req.url)
    loginUrl.searchParams.set("from", pathname)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}
