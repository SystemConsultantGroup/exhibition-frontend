import { API_BASE_URL } from "@/config";
import { PaginationResponse, Exhibition } from "@/types";
import { fetchJson } from "@/lib/api/fetch";

export async function getExhibitions(init?: RequestInit) {
    return fetchJson<PaginationResponse<Exhibition>>(
        `${API_BASE_URL}/exhibitions`,
        init,
    );
}

export async function getExhibition(id: string, init?: RequestInit) {
    return fetchJson<Exhibition>(`${API_BASE_URL}/exhibitions/${id}`, init);
}
