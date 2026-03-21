// middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getSlugByDomain } from "@/lib/api";
// import { PUBLIC_DOMAIN, PUBLIC_LOCALHOST } from "@/config";

export async function middleware(request: NextRequest) {
    const hostname = request.headers.get("host");
    const { pathname } = request.nextUrl;

    // 1. 제외 경로 설정 (정적 파일, API 등)
    if (pathname.startsWith("/_next") || pathname.includes("."))
        return NextResponse.next();

    // 2. 메인 도메인이면 통과
    console.log("Hostname:", hostname);
    // if (hostname === PUBLIC_DOMAIN) return NextResponse.next();
    // if (hostname === PUBLIC_LOCALHOST) return NextResponse.next();

    // 3. API 호출하여 도메인에 연결된 slug 찾기
    // 예: fetch('.../api/get-slug?domain=' + hostname)
    const slugData = hostname ? await getSlugByDomain(hostname) : null;

    if (slugData?.slug) {
        // 4. 핵심: 주소창은 유지하고 내부 경로만 rewrite
        // 예: exhibition.software.skku.ac.kr/intro -> exhibition.scg.sh/software/intro
        return NextResponse.rewrite(
            new URL(`/${slugData.slug}${pathname}`, request.url),
        );
    }

    return NextResponse.next();
}
