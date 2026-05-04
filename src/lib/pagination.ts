import { Item } from "@/types";

export function mergeUniqueItems(prev: Item[], next: Item[]): Item[] {
    const map = new Map<string, Item>();
    for (const item of prev) map.set(item.id, item);
    for (const item of next) map.set(item.id, item);
    return Array.from(map.values());
}

export function calculateHasMore(
    mergedLength: number,
    prevLength: number,
    fetchedCount: number,
    pageSize: number,
    total: number,
): boolean {
    if (total > 0) {
        return mergedLength < total;
    }
    // total을 알 수 없는 경우 휴리스틱으로 판단
    const reachedEndByPageSize = fetchedCount < pageSize;
    const noGrowth = mergedLength === prevLength;
    return !(reachedEndByPageSize || noGrowth);
}
