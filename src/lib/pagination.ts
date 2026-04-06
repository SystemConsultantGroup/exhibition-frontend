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
    const reachedEndByTotal = total > 0 && mergedLength >= total;
    const reachedEndByPageSize = fetchedCount < pageSize;
    const noGrowth = mergedLength === prevLength;
    return !(reachedEndByTotal || reachedEndByPageSize || noGrowth);
}
