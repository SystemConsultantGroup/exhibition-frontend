import { API_BASE_URL } from "@/config/api";
import { PaginationResponse, Exhibition, Category, Item, Board } from "@/types";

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
