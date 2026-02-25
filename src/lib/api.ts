import { API_BASE_URL } from "@/config";
import {
    PaginationResponse,
    Exhibition,
    Category,
    Item,
    Board,
    EventPeriod,
    Classification,
} from "@/types";

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
    const res = await fetch(url, {
        // 기본값은 no-store (SSR)로 설정하되, 외부에서 덮어쓸 수 있게 함
        cache: "no-store",
        ...init,
    });
    if (!res.ok) {
        throw new Error(`Failed to fetch ${url}: ${res.statusText}`);
    }
    return res.json();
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

export async function getItems(
    exhibitionId: string,
    categoryId?: string,
    init?: RequestInit,
) {
    let url = `${API_BASE_URL}/items?exhibitionId=${exhibitionId}`;
    if (categoryId) url += `&categoryId=${categoryId}`;
    return fetchJson<PaginationResponse<Item>>(url, init);
}

export async function getItem(id: string, init?: RequestInit) {
    return fetchJson<Item>(`${API_BASE_URL}/items/${id}`, init);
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
