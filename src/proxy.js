import { NextResponse } from "next/server";
import { SESSION_COOKIE, readSessionToken } from "@/lib/session-token";

// Early redirects for the staff area. This is a convenience, not the lock:
// every page and action under /manage checks the login itself (src/lib/auth.js).
//   /manage            already logged in → that role's page
//   /manage/doctor/…   not the doctor → /manage
//   /manage/receptionist/… not the receptionist → /manage
export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const role = await readSessionToken(request.cookies.get(SESSION_COOKIE)?.value);
  const area = pathname.split("/")[2];

  let response;
  if (!area && role) {
    response = NextResponse.redirect(new URL(`/manage/${role}`, request.url));
  } else if (area && area !== role) {
    response = NextResponse.redirect(new URL("/manage", request.url));
  } else {
    response = NextResponse.next();
  }
  // Keep staff pages out of search engines and shared caches.
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: ["/manage", "/manage/:path*"],
};
