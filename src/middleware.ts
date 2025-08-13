// middleware.ts
import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"
// Reuse your cookie name constant
import { AUTH_COOKIE_NAME } from "./app/lib/env"

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  if (pathname.startsWith("/account")) {
    const hasAuth = Boolean(req.cookies.get(AUTH_COOKIE_NAME)?.value)

    if (!hasAuth) {
      const url = req.nextUrl.clone()
      url.pathname = "/"
      url.searchParams.set("login", "1")
      // preserve exact destination (including its query)
      const returnTo = pathname + (req.nextUrl.search || "")
      url.searchParams.set("returnTo", returnTo)
      return NextResponse.redirect(url)
    }
  }
  return NextResponse.next()
}

export const config = {
  matcher: ["/account/:path*"],
}
