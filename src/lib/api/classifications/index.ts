import { API_BASE_URL } from "@/config";
import { PaginationResponse, Classification } from "@/types";
import { fetchJson } from "@/lib/api/fetch";

export async function getClassifications(init?: RequestInit) {
    return fetchJson<PaginationResponse<Classification>>(
        `${API_BASE_URL}/classifications`,
        init,
    );
}
