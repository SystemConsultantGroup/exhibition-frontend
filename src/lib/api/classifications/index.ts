import { API_BASE_URL } from "@/config";
import { PaginationResponse, Classification } from "@/types";
import { fetchJson } from "@/lib/api/fetch";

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
