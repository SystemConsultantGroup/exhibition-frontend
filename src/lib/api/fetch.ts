function toOrigin(value: string, fallbackProtocol: "http" | "https"): string {
    const trimmed = value.trim();
    if (/^https?:\/\//i.test(trimmed)) {
        return trimmed.replace(/\/$/, "");
    }
    return `${fallbackProtocol}://${trimmed.replace(/\/$/, "")}`;
}

async function getServerOrigin(): Promise<string | undefined> {
    if (typeof window !== "undefined") {
        return undefined;
    }

    try {
        const { headers } = await import("next/headers");
        const reqHeaders = await headers();
        const forwardedHost = reqHeaders
            .get("x-forwarded-host")
            ?.split(",")[0]
            .trim();
        const host = forwardedHost || reqHeaders.get("host");

        const forwardedProto = reqHeaders
            .get("x-forwarded-proto")
            ?.split(",")[0]
            .trim();

        if (host) {
            const isLocal =
                host.startsWith("localhost") || host.startsWith("127.0.0.1");
            const protocol = forwardedProto || (isLocal ? "http" : "https");

            return toOrigin(host, protocol as "http" | "https");
        }
    } catch {
        // 요청 컨텍스트 외부 (빌드 시 등)
    }

    // 헤더에서 host를 얻지 못한 경우에만 환경변수 fallback 사용
    const explicitOrigin = process.env.NEXT_PUBLIC_SITE_ORIGIN;
    if (explicitOrigin) {
        return toOrigin(explicitOrigin, "https");
    }

    const localHost = process.env.NEXT_PUBLIC_LOCALHOST;
    const productionHost = process.env.NEXT_PUBLIC_PRODUCTION;
    if (process.env.NODE_ENV !== "production" && localHost) {
        return toOrigin(localHost, "http");
    }
    if (productionHost) {
        return toOrigin(productionHost, "https");
    }

    return undefined;
}

async function buildRequestHeaders(init?: RequestInit): Promise<Headers> {
    const reqHeaders = new Headers(init?.headers);

    if (!reqHeaders.has("Content-Type")) {
        reqHeaders.set("Content-Type", "application/json");
    }

    // 브라우저에서는 Origin 헤더를 JS로 강제 지정할 수 없어,
    // 서버 fetch 경로에서만 Origin을 명시적으로 세팅한다.
    if (typeof window === "undefined") {
        const origin = await getServerOrigin();
        if (origin) {
            reqHeaders.set("Origin", origin);
        }
    }

    return reqHeaders;
}

export class FetchError extends Error {
    status: number;
    constructor(message: string, status: number) {
        super(message);
        this.name = "FetchError";
        this.status = status;
    }
}

export async function fetchJson<T>(
    url: string,
    init?: RequestInit,
): Promise<T> {
    const res = await fetch(url, {
        cache: "no-store",
        ...init,
        headers: await buildRequestHeaders(init),
    });
    if (!res.ok) {
        throw new FetchError(
            `Failed to fetch ${url}: ${res.statusText}`,
            res.status,
        );
    }
    const data = await res.json();
    return data;
}

export async function fetchEmpty(
    url: string,
    init?: RequestInit,
): Promise<void> {
    const res = await fetch(url, {
        cache: "no-store",
        ...init,
        headers: await buildRequestHeaders(init),
    });
    if (!res.ok) {
        throw new FetchError(
            `Failed to fetch ${url}: ${res.statusText}`,
            res.status,
        );
    }
}
