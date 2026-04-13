import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Check for auth — supports both Supabase session cookie and dummy token
    const hasSupabaseSession = request.cookies.getAll().some(
        (c) => c.name.includes("sb-") && c.name.includes("auth-token")
    );
    const hasDummyToken = !!request.cookies.get("auth-token")?.value;
    const isAuthenticated = hasSupabaseSession || hasDummyToken;

    // Protect admin routes
    if (pathname.startsWith("/admin")) {
        if (!isAuthenticated) {
            const loginUrl = new URL("/login", request.url);
            return NextResponse.redirect(loginUrl);
        }
    }

    // Prevent logged-in users from seeing login page
    if (pathname === "/login") {
        if (isAuthenticated) {
            const adminUrl = new URL("/admin", request.url);
            return NextResponse.redirect(adminUrl);
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/admin/:path*", "/login"],
};
