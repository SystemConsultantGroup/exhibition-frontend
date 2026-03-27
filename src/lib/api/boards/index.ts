import { API_BASE_URL } from "@/config";
import { PaginationResponse, Board } from "@/types";
import { fetchJson } from "@/lib/api/fetch";

export async function getBoards(init?: RequestInit) {
    return fetchJson<PaginationResponse<Board>>(`${API_BASE_URL}/boards`, init);
}

export async function getBoard(id: string, init?: RequestInit) {
    return fetchJson<Board>(`${API_BASE_URL}/boards/${id}`, init);
}
