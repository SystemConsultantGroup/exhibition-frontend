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

export async function kakaoLogin(request: KakaoLoginRequest, init?: RequestInit) {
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

// 슬러그(URL 경로)로 전시회 찾기 (API가 지원하지 않으면 목록에서 검색)
export async function getExhibitionBySlug(slug: string, init?: RequestInit) {
    const { items } = await getExhibitions(undefined, init);
    return items.find((e) => e.slug === slug || e.name === slug);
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
    {
        exhibitionId,
        categoryId,
        eventPeriodId,
        classificationId,
        q,
        page,
        size,
        sort,
    }: GetItemsParams,
    init?: RequestInit,
) {
    const params = new URLSearchParams({ exhibitionId });
    if (categoryId) params.append("categoryId", categoryId);
    if (eventPeriodId) params.append("eventPeriodId", eventPeriodId);
    if (classificationId) params.append("classificationId", classificationId);
    if (q) params.append("q", q);
    if (page) params.append("page", page.toString());
    if (size) params.append("size", size.toString());
    if (sort) params.append("sort", sort);

    const url = `${API_BASE_URL}/items?${params.toString()}`;
    return fetchJson<PaginationResponse<Item>>(url, init);
}

export async function getItem(id: string, init?: RequestInit) {
    return fetchJson<Item>(`${API_BASE_URL}/items/${id}`, init);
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
    return `${API_BASE_URL}/media/${mediaId}`;
};
