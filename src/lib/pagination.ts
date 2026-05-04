import { Item } from "@/types";

export function mergeUniqueItems(prev: Item[], next: Item[]): Item[] {
    const map = new Map<string, Item>();
    for (const item of prev) map.set(item.id, item);
    for (const item of next) map.set(item.id, item);
    return Array.from(map.values());
}

export function calculateHasMore(
    page: number,
    pageSize: number,
    total: number,
    fetchedCount: number,
): boolean {
    if (total > 0) {
        // 다음 페이지 시작 인덱스가 total 미만이면 더 있음
        return (page + 1) * pageSize < total;
    }
    // total을 알 수 없는 경우 휴리스틱으로 판단
    return fetchedCount >= pageSize;
}
