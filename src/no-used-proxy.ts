import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getSlugByDomain } from "@/lib/api";

const PUBLIC_DOMAIN = process.env.NEXT_PUBLIC_PUBLIC_DOMAIN;
const PUBLIC_LOCALHOST = process.env.NEXT_PUBLIC_LOCALHOST;

// export async function proxy(request: NextRequest) {
//     const hostHeader = request.headers.get("host") || "";
//     const hostname = hostHeader.split(":")[0];
//     const { pathname } = request.nextUrl;

//     // Exclude static assets, API routes, and auth routes.
//     if (
//         pathname.startsWith("/_next") ||
//         pathname.startsWith("/api") ||
//         pathname.startsWith("/auth") ||
//         pathname.includes(".")
//     ) {
//         return NextResponse.next();
//     }

//     const slugData = hostname ? await getSlugByDomain(hostname) : null;

//     if (slugData?.slug) {
//         const slugPrefix = `/${slugData.slug}`;
//         const isPublicMainDomain =
//             hostname === PUBLIC_DOMAIN || hostname === PUBLIC_LOCALHOST;

//         // On custom domains, keep URL slugless: /slug/path -> /path
//         if (
//             !isPublicMainDomain &&
//             (pathname === slugPrefix || pathname.startsWith(`${slugPrefix}/`))
//         ) {
//             const strippedPath = pathname.slice(slugPrefix.length) || "/";
//             const redirectUrl = request.nextUrl.clone();
//             redirectUrl.pathname = strippedPath;
//             return NextResponse.redirect(redirectUrl);
//         }

//         // On the main domain, keep explicit slug path as-is.
//         if (
//             isPublicMainDomain &&
//             (pathname === slugPrefix || pathname.startsWith(`${slugPrefix}/`))
//         ) {
//             return NextResponse.next();
//         }

//         // Internally rewrite slugless path to slug-prefixed route.
//         return NextResponse.rewrite(
//             new URL(`/${slugData.slug}${pathname}`, request.url),
//         );
//     }

//     return NextResponse.next();
// }
