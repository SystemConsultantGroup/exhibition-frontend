import { Item } from "@/types";

export function mergeUniqueItems(prev: Item[], next: Item[]): Item[] {
    const map = new Map<string, Item>();
    for (const item of prev) map.set(item.id, item);
    for (const item of next) map.set(item.id, item);
    return Array.from(map.values());
}

export function calculateHasMore(
    accumulatedCount: number,
    prevCount: number,
    fetchedCount: number,
    pageSize: number,
    total: number,
): boolean {
    // 빈 응답이거나 새 항목이 없으면 종료 (무한 루프 방지)
    if (fetchedCount === 0 || accumulatedCount === prevCount) return false;
    if (total > 0) return accumulatedCount < total;
    // total을 알 수 없는 경우 휴리스틱으로 판단
    return fetchedCount >= pageSize;
}
