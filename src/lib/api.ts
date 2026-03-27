import { API_BASE_URL } from "@/config";
import {
    PaginationResponse,
    Exhibition,
    Category,
    Item,
    Board,
    EventPeriod,
    Classification,
    User,
    UserRegistration,
    TokenResponse,
    KakaoLoginRequest,
    RefreshTokenRequest,
} from "@/types";

async function getServerOrigin(): Promise<string | undefined> {
    if (typeof window !== "undefined") {
        return undefined;
    }
    try {
        const { headers } = await import("next/headers");
        const reqHeaders = await headers();
        const host = reqHeaders.get("host");
        if (host) {
            const isLocal =
                host.startsWith("localhost") || host.startsWith("127.0.0.1");
            const protocol = isLocal ? "http" : "https";
            return `${protocol}://${host}`;
        }
    } catch {
        // 요청 컨텍스트 외부 (빌드 시 등)
    }
    return undefined;
}

async function buildRequestHeaders(init?: RequestInit): Promise<Headers> {
    const reqHeaders = new Headers(init?.headers);

    if (!reqHeaders.has("Content-Type")) {
        reqHeaders.set("Content-Type", "application/json");
    }

    const origin = await getServerOrigin();
    // console.log("[API] Origin:", origin);
    if (origin && !reqHeaders.has("Origin")) {
        reqHeaders.set("Origin", origin);
    }

    return reqHeaders;
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
    const res = await fetch(url, {
        cache: "no-store",
        ...init,
        headers: await buildRequestHeaders(init),
    });
    if (!res.ok) {
        throw new Error(`Failed to fetch ${url}: ${res.statusText}`);
    }
    const data = await res.json();
    // console.log(`[API] Success ${res.status} ${url}:`, data);
    return data;
}

async function fetchEmpty(url: string, init?: RequestInit): Promise<void> {
    const res = await fetch(url, {
        cache: "no-store",
        ...init,
        headers: await buildRequestHeaders(init),
    });
    if (!res.ok) {
        throw new Error(`Failed to fetch ${url}: ${res.statusText}`);
    }
    // console.log(`[API] Success ${res.status} ${url}`);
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

export async function getMyInfo(token: string, init?: RequestInit) {
    return fetchJson<User>(`${API_BASE_URL}/users/me`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
        ...init,
    });
}

export async function getExhibitions(init?: RequestInit) {
    return fetchJson<PaginationResponse<Exhibition>>(
        `${API_BASE_URL}/exhibitions`,
        init,
    );
}

export async function getExhibition(id: string, init?: RequestInit) {
    return fetchJson<Exhibition>(`${API_BASE_URL}/exhibitions/${id}`, init);
}

export async function getCategories(init?: RequestInit) {
    return fetchJson<PaginationResponse<Category>>(
        `${API_BASE_URL}/categories`,
        init,
    );
}

export async function getCategoryByPath(pathValue: string, init?: RequestInit) {
    const { items } = await getCategories(init);
    const decodedValue = decodeURIComponent(pathValue);
    return items.find((c) => c.name === decodedValue || c.id === decodedValue);
}

export async function getClassifications(init?: RequestInit) {
    return fetchJson<PaginationResponse<Classification>>(
        `${API_BASE_URL}/classifications`,
        init,
    );
}

export async function getClassification(id: string, init?: RequestInit) {
    return fetchJson<Classification>(
        `${API_BASE_URL}/classifications/${id}`,
        init,
    );
}

export interface GetItemsParams {
    categoryId?: string;
    eventPeriodId?: string;
    classificationId?: string;
    q?: string;
    page?: number;
    size?: number;
    sort?: string;
}

export async function getItems(
    categoryId?: string,
    eventPeriodId?: string,
    classificationId?: string,
    q?: string,
    page?: number,
    size?: number,
    sort?: string,
    token?: string,
    init?: RequestInit,
) {
    const query = new URLSearchParams();
    if (categoryId) query.append("categoryId", categoryId);
    if (eventPeriodId) query.append("eventPeriodId", eventPeriodId);
    if (classificationId) query.append("classificationId", classificationId);
    if (q) query.append("q", q);
    if (page !== undefined) query.append("page", page.toString());
    if (size !== undefined) query.append("size", size.toString());
    if (sort) query.append("sort", sort);

    const headers: HeadersInit = {};
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    return fetchJson<PaginationResponse<Item>>(
        `${API_BASE_URL}/items?${query.toString()}`,
        {
            ...init,
            headers,
        },
    );
}

export async function getItemsByQuery(
    q: string,
    eventPeriodId?: string,
    token?: string,
    init?: RequestInit,
) {
    return getItems(
        undefined,
        eventPeriodId,
        undefined,
        q,
        undefined,
        undefined,
        undefined,
        token,
        init,
    );
}

export async function getItem(id: string, token?: string, init?: RequestInit) {
    const headers: HeadersInit = {};
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    return fetchJson<Item>(`${API_BASE_URL}/items/${id}`, {
        ...init,
        headers,
    });
}

export async function likeItem(
    itemId: string,
    token: string,
    init?: RequestInit,
) {
    return fetchEmpty(`${API_BASE_URL}/items/${itemId}/like`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
        },
        ...init,
    });
}

export async function unlikeItem(
    itemId: string,
    token: string,
    init?: RequestInit,
) {
    return fetchEmpty(`${API_BASE_URL}/items/${itemId}/like`, {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${token}`,
        },
        ...init,
    });
}

export async function getBoards(init?: RequestInit) {
    return fetchJson<PaginationResponse<Board>>(`${API_BASE_URL}/boards`, init);
}

export async function getBoard(id: string, init?: RequestInit) {
    return fetchJson<Board>(`${API_BASE_URL}/boards/${id}`, init);
}

export async function getEventPeriods(init?: RequestInit) {
    return fetchJson<PaginationResponse<EventPeriod>>(
        `${API_BASE_URL}/event-periods`,
        init,
    );
}

export async function getEventPeriod(id: string, init?: RequestInit) {
    return fetchJson<EventPeriod>(`${API_BASE_URL}/event-periods/${id}`, init);
}

// 미디어 ID를 통해 전체 URL 생성
export const getMediaUrl = (mediaId?: string | null) => {
    if (!mediaId) return undefined;
    return `${process.env.NEXT_PUBLIC_API_BASE_URL}/media/${mediaId}`;
};
