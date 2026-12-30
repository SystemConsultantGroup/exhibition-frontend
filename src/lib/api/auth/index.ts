import { API_BASE_URL } from "@/config";
import {
    DomainVerificationResponse,
    TokenResponse,
    UserRegistration,
    KakaoLoginRequest,
    RefreshTokenRequest,
} from "@/types";
import { fetchJson, fetchEmpty } from "@/lib/api/fetch";

export async function verifyAuthDomain(domain: string, init?: RequestInit) {
    const query = new URLSearchParams({ domain });
    return fetchJson<DomainVerificationResponse>(
        `${API_BASE_URL}/auth/verify-domain?${query.toString()}`,
        init,
    );
}

export async function kakaoLogin(
    request: KakaoLoginRequest,
    init?: RequestInit,
) {
    return fetchJson<TokenResponse>(`${API_BASE_URL}/auth/kakao/login`, {
        method: "POST",
        body: JSON.stringify(request),
        ...init,
    });
}

export async function refreshToken(
    request: RefreshTokenRequest,
    init?: RequestInit,
) {
    return fetchJson<TokenResponse>(`${API_BASE_URL}/auth/refresh`, {
        method: "POST",
        body: JSON.stringify(request),
        ...init,
    });
}

export async function registerUser(
    request: UserRegistration,
    token: string,
    init?: RequestInit,
) {
    return fetchEmpty(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(request),
        ...init,
    });
}
