import { API_BASE_URL } from "@/config";
import { PaginationResponse, Category } from "@/types";
import { fetchJson } from "@/lib/api/fetch";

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
