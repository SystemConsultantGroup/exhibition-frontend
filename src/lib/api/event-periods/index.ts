import { API_BASE_URL } from "@/config";
import { PaginationResponse, EventPeriod } from "@/types";
import { fetchJson } from "@/lib/api/fetch";

export async function getEventPeriods(init?: RequestInit) {
    return fetchJson<PaginationResponse<EventPeriod>>(
        `${API_BASE_URL}/event-periods`,
        init,
    );
}

export async function getEventPeriod(id: string, init?: RequestInit) {
    return fetchJson<EventPeriod>(`${API_BASE_URL}/event-periods/${id}`, init);
}
