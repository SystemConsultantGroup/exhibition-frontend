import { API_BASE_URL } from "@/config";
import { PaginationResponse, Item } from "@/types";
import { fetchJson, fetchEmpty } from "@/lib/api/fetch";

export interface GetItemsParams {
    categorySlug?: string;
    eventPeriodId?: string;
    classificationId?: string;
    q?: string;
    page?: number;
    size?: number;
    sort?: string;
}

export async function getItems(
    categorySlug?: string,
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
    if (categorySlug) query.append("categorySlug", categorySlug);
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
