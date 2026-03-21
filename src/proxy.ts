import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getSlugByDomain } from "@/lib/api";

export async function proxy(request: NextRequest) {
    const hostHeader = request.headers.get("host") || "";
    const hostname = hostHeader.split(":")[0];
    const { pathname } = request.nextUrl;

    // Exclude static assets, API routes, and auth routes.
    if (
        pathname.startsWith("/_next") ||
        pathname.startsWith("/api") ||
        pathname.startsWith("/auth") ||
        pathname.includes(".")
    ) {
        return NextResponse.next();
    }

    const slugData = hostname ? await getSlugByDomain(hostname) : null;

    if (slugData?.slug) {
        // Prevent rewriting when slug already exists in the path.
        if (
            pathname === `/${slugData.slug}` ||
            pathname.startsWith(`/${slugData.slug}/`)
        ) {
            return NextResponse.next();
        }

        return NextResponse.rewrite(
            new URL(`/${slugData.slug}${pathname}`, request.url),
        );
    }

    return NextResponse.next();
}
