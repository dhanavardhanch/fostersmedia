import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import {
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifySessionToken,
} from "@/lib/auth/edge-token";
import { isSupabaseConfigured } from "@/lib/env";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAdminRoute = pathname.startsWith("/admin") && pathname !== "/admin/login";
  const isCreatorRoute = pathname.startsWith("/creator");

  if (!isAdminRoute && !isCreatorRoute) {
    return NextResponse.next();
  }

  // 1. Creator routes ALWAYS validate signed Email + Campaign PIN cookie (both Supabase & local mode)
  if (isCreatorRoute) {
    const rawToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    const session = await verifySessionToken(rawToken);
    if (
      !session ||
      session.role !== "influencer" ||
      !Array.isArray(session.allowedCampaignIds) ||
      session.allowedCampaignIds.length === 0
    ) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }

    const response = NextResponse.next();
    const refreshed = await signSessionToken({
      ...session,
      lastActiveAt: Date.now(),
    });
    response.cookies.set(SESSION_COOKIE_NAME, refreshed, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 12 * 60 * 60,
    });
    return response;
  }

  // 2. Admin routes (direct password auth — no TOTP MFA or email OTP redirect)
  if (isSupabaseConfigured()) {
    let response = NextResponse.next({ request });
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(
            cookiesToSet: Array<{ name: string; value: string; options?: Record<string, unknown> }>
          ) {
            cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
            response = NextResponse.next({ request });
            cookiesToSet.forEach(({ name, value, options }) =>
              response.cookies.set(name, value, options)
            );
          },
        },
      }
    );

    // Fast cookie check + automatic refresh only when access token expires.
    // Full cryptographic getUser() + profiles.role verification runs once per request in
    // requireAdminSession() (AdminConsoleLayout) and requireAdminApi() (all /api/admin/** routes).
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.user) {
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }

    return response;
  }

  // Local preview mode Admin HMAC cookie verification + sliding idle refresh
  const rawToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(rawToken);
  if (!session || session.role !== "admin") {
    const loginUrl = new URL("/admin/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const response = NextResponse.next();
  const refreshedToken = await signSessionToken({
    ...session,
    lastActiveAt: Date.now(),
  });
  response.cookies.set(SESSION_COOKIE_NAME, refreshedToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 12 * 60 * 60,
  });
  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/creator/:path*"],
};
