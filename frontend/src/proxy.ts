import { NextResponse, type NextRequest } from "next/server";

// First line of defence: a visitor with no login cookie is sent to /login.
// The real checks (logged in? admin? your own order?) happen on the server for every API call.
export function proxy(request: NextRequest) {
  if (!request.cookies.get("wn_token")) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(request.nextUrl.pathname + request.nextUrl.search)}`;
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/cart", "/wishlist", "/checkout/:path*", "/orders/:path*", "/admin/:path*"],
};
