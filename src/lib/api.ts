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
    SlugMapping,
} from "@/types";

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
    const res = await fetch(url, {
        cache: "no-store",
        ...init,
        headers: {
            "Content-Type": "application/json",
            ...init?.headers,
        },
    });
    if (!res.ok) {
        throw new Error(`Failed to fetch ${url}: ${res.statusText}`);
    }
    return res.json();
}

async function fetchEmpty(url: string, init?: RequestInit): Promise<void> {
    const res = await fetch(url, {
        cache: "no-store",
        ...init,
        headers: {
            "Content-Type": "application/json",
            ...init?.headers,
        },
    });
    if (!res.ok) {
        throw new Error(`Failed to fetch ${url}: ${res.statusText}`);
    }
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

export async function getExhibitions(q?: string, init?: RequestInit) {
    const query = q ? `?q=${encodeURIComponent(q)}` : "";
    return fetchJson<PaginationResponse<Exhibition>>(
        `${API_BASE_URL}/exhibitions${query}`,
        init,
    );
}

// 슬러그(URL 경로)로 전시회 찾기
export async function getExhibitionBySlug(slug: string, init?: RequestInit) {
    // slug 검색 기능이 정상작동 하지 않아 undefined로 회피
    // 빈 array를 반환해서 검색이 되지 않음
    // 지금 수정하면 심각한 문제를 초래할 수 있음
    const { items } = await getExhibitions(undefined, init);
    return items.find(
        (e) => e.slug === slug || e.name === decodeURIComponent(slug),
    );
}

export async function getExhibition(id: string, init?: RequestInit) {
    return fetchJson<Exhibition>(`${API_BASE_URL}/exhibitions/${id}`, init);
}

export async function getCategories(exhibitionId: string, init?: RequestInit) {
    return fetchJson<PaginationResponse<Category>>(
        `${API_BASE_URL}/categories?exhibitionId=${exhibitionId}`,
        init,
    );
}

export async function getCategoryBySlug(
    exhibitionId: string,
    slug: string,
    init?: RequestInit,
) {
    const { items } = await getCategories(exhibitionId, init);
    const decodedSlug = decodeURIComponent(slug);
    return items.find((c) => c.name === decodedSlug || c.id === decodedSlug);
}

export async function getClassifications(
    exhibitionId: string,
    init?: RequestInit,
) {
    return fetchJson<PaginationResponse<Classification>>(
        `${API_BASE_URL}/classifications?exhibitionId=${exhibitionId}`,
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
    exhibitionId: string;
    categoryId?: string;
    eventPeriodId?: string;
    classificationId?: string;
    q?: string;
    page?: number;
    size?: number;
    sort?: string;
}

export async function getItems(
    exhibitionId: string,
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
    query.append("exhibitionId", exhibitionId);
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
    exhibitionId: string,
    q: string,
    eventPeriodId?: string,
    token?: string,
    init?: RequestInit,
) {
    return getItems(
        exhibitionId,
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

export async function getBoards(exhibitionId: string, init?: RequestInit) {
    return fetchJson<PaginationResponse<Board>>(
        `${API_BASE_URL}/boards?exhibitionId=${exhibitionId}`,
        init,
    );
}

export async function getBoard(id: string, init?: RequestInit) {
    return fetchJson<Board>(`${API_BASE_URL}/boards/${id}`, init);
}

export async function getEventPeriods(
    exhibitionId: string,
    init?: RequestInit,
) {
    return fetchJson<PaginationResponse<EventPeriod>>(
        `${API_BASE_URL}/event-periods?exhibitionId=${exhibitionId}`,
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

export async function getSlugByDomain(domain: string, init?: RequestInit) {
    return fetchJson<SlugMapping>(
        `${API_BASE_URL}/exhibitions/slug?domain=${domain}`,
        init,
    );
}
