export type HandoffTarget =
    | { kind: "same-origin"; path: string }
    | { kind: "cross-origin"; targetUrl: URL; path: string }
    | { kind: "invalid" };

function isLocalHostname(hostname: string): boolean {
    return hostname === "localhost" || hostname === "127.0.0.1";
}

function toRelativePath(url: URL): string {
    const path = `${url.pathname}${url.search}${url.hash}`;
    return path.startsWith("/") ? path : "/";
}

/**
 * OAuth 콜백에서 받은 redirect URL을 현재 origin 기준으로 안전하게 해석한다.
 * - http(s) 외 스킴(javascript:, data: 등)과 사용자 정보(user:pass@)가 포함된 URL을 차단한다.
 * - cross-origin 대상은 HTTPS(로컬호스트 제외)만 허용하고, 호출자가 등록 도메인 여부를 검증해야 한다.
 */
export function resolveHandoffTarget(
    rawRedirectUrl: string,
    currentOrigin: string,
): HandoffTarget {
    const trimmed = rawRedirectUrl.trim();
    if (!trimmed) {
        return { kind: "same-origin", path: "/" };
    }

    let base: URL;
    let targetUrl: URL;
    try {
        base = new URL(currentOrigin);
        targetUrl = new URL(trimmed, base);
    } catch {
        return { kind: "invalid" };
    }

    if (targetUrl.protocol !== "https:" && targetUrl.protocol !== "http:") {
        return { kind: "invalid" };
    }
    if (targetUrl.username || targetUrl.password) {
        return { kind: "invalid" };
    }

    const path = toRelativePath(targetUrl);
    if (targetUrl.origin === base.origin) {
        return { kind: "same-origin", path };
    }

    if (targetUrl.protocol !== "https:" && !isLocalHostname(targetUrl.hostname)) {
        return { kind: "invalid" };
    }

    return {
        kind: "cross-origin",
        targetUrl,
        path,
    };
}

/**
 * /auth/token 수신 페이지에서 redirectTo를 현재 origin 내부의 상대 경로로만 제한한다.
 */
export function resolveSameOriginRedirectPath(
    rawRedirectUrl: string | null,
    currentOrigin: string,
    fallback = "/",
): string {
    if (!rawRedirectUrl) {
        return fallback;
    }

    const resolved = resolveHandoffTarget(rawRedirectUrl, currentOrigin);
    if (resolved.kind !== "same-origin") {
        return fallback;
    }

    return resolved.path;
}
