import { NextRequest, NextResponse } from "next/server";

const COOKIE_NAME = "sanctum_token";

const PROTECTED_PREFIXES = ["/posts/create", "/my-posts"];

const AUTH_ROUTES = ["/login", "/register"];

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasToken = request.cookies.has(COOKIE_NAME);

  const isProtectedRoute = PROTECTED_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );
  const isAuthRoute = AUTH_ROUTES.includes(pathname);

  if (isProtectedRoute && !hasToken) {
    const loginUrl = new URL("/login", request.url);
    const fullTargetPath = `${pathname}${search}`;
    if (fullTargetPath && fullTargetPath !== "/") {
      loginUrl.searchParams.set("callbackUrl", fullTargetPath);
    }
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthRoute && hasToken) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/posts/create",
    "/posts/create/:path*",
    "/my-posts",
    "/my-posts/:path*",
    "/login",
    "/register",
  ],
};