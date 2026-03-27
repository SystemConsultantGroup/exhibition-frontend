import { API_BASE_URL } from "@/config";
import { User } from "@/types";
import { fetchJson } from "@/lib/api/fetch";

export async function getMyInfo(token: string, init?: RequestInit) {
    return fetchJson<User>(`${API_BASE_URL}/users/me`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
        ...init,
    });
}
