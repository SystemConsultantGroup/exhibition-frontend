import { KAKAO_CLIENT_ID, KAKAO_REDIRECT_URI, PUBLIC_DOMAIN } from "@/config";

const REDIRECT_URL_KEY = "redirectUrl";

export interface RouterLike {
    push: (url: string) => void;
}

export interface TokenHandoffPayload {
    accessToken: string;
    refreshToken: string;
    registrationRequired: boolean;
    redirectTo: string;
}

export function getKakaoRedirectUri(): string {
    const configuredDomain = (PUBLIC_DOMAIN || "").trim();
    const configuredBaseUrl = configuredDomain
        ? configuredDomain.startsWith("http")
            ? configuredDomain
            : `https://${configuredDomain}`
        : "";
    const baseUrl = configuredBaseUrl.replace(/\/$/, "");

    if (!baseUrl) {
        return "";
    }

    const redirectPath = KAKAO_REDIRECT_URI || "/auth/login/kakao";
    const normalizedRedirectPath = redirectPath.startsWith("/")
        ? redirectPath
        : `/${redirectPath}`;

    return `${baseUrl}${normalizedRedirectPath}`;
}

export function getKakaoLoginUrl(state?: string): string {
    const redirectUri = getKakaoRedirectUri();

    if (!redirectUri || !KAKAO_CLIENT_ID) {
        return "";
    }

    const params = new URLSearchParams({
        client_id: KAKAO_CLIENT_ID,
        redirect_uri: redirectUri,
        response_type: "code",
    });

    if (state) {
        params.set("state", state);
    }

    return `https://kauth.kakao.com/oauth/authorize?${params.toString()}`;
}

export function saveRedirectUrl(path: string): void {
    if (typeof window === "undefined") {
        return;
    }

    localStorage.setItem(REDIRECT_URL_KEY, path);
}

export function consumeRedirectUrl(fallback = "/"): string {
    if (typeof window === "undefined") {
        return fallback;
    }

    const redirectUrl = localStorage.getItem(REDIRECT_URL_KEY) || fallback;
    localStorage.removeItem(REDIRECT_URL_KEY);

    return redirectUrl;
}

export function isAbsoluteUrl(url: string): boolean {
    return /^https?:\/\//i.test(url);
}

export function navigateToRedirectUrl(url: string, router: RouterLike): void {
    if (isAbsoluteUrl(url)) {
        window.location.href = url;
        return;
    }

    router.push(url);
}

export function createTokenHandoffHash(payload: TokenHandoffPayload): string {
    const hashParams = new URLSearchParams({
        accessToken: payload.accessToken,
        refreshToken: payload.refreshToken,
        registrationRequired: payload.registrationRequired.toString(),
        redirectTo: payload.redirectTo,
    });

    return hashParams.toString();
}

export function parseTokenHandoffHash(hash: string): {
    accessToken: string | null;
    refreshToken: string | null;
    redirectTo: string | null;
    registrationRequired: boolean;
} {
    const hashParams = new URLSearchParams(hash.replace(/^#/, ""));

    return {
        accessToken: hashParams.get("accessToken"),
        refreshToken: hashParams.get("refreshToken"),
        redirectTo: hashParams.get("redirectTo"),
        registrationRequired: hashParams.get("registrationRequired") === "true",
    };
}

export function decodeKakaoState(state: string | null): string | null {
    if (!state) {
        return null;
    }

    return state;
}

export {
    resolveHandoffTarget,
    resolveSameOriginRedirectPath,
    type HandoffTarget,
} from "./handoff";

export function startKakaoLogin(loginUrl: string): void {
    if (typeof window === "undefined" || !loginUrl) {
        return;
    }

    saveRedirectUrl(window.location.href);
    window.location.href = loginUrl;
}
