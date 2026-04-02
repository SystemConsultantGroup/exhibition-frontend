"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getItems } from "@/lib/api";
import { EventPeriod, Item } from "@/types";
import ItemCardGrid from "@/components/item/ItemCardGrid";

type InfiniteItemCardGridProps = {
    categorySlug?: string;
    searchQuery?: string;
    eventPeriodId?: string;
    sort?: string;
    pageSize: number;
    eventPeriodMap?: Record<string, EventPeriod>;
    categoryMap?: Record<string, string>;
    fixedCategoryPath?: string;
    emptyMessage: string;
    skipFetch?: boolean;
    onTotalChange?: (total: number) => void;
};

export default function InfiniteItemCardGrid({
    categorySlug,
    searchQuery,
    eventPeriodId,
    sort,
    pageSize,
    eventPeriodMap,
    categoryMap,
    fixedCategoryPath,
    emptyMessage,
    skipFetch = false,
    onTotalChange,
}: InfiniteItemCardGridProps) {
    const [items, setItems] = useState<Item[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [page, setPage] = useState(0);
    const [total, setTotal] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const sentinelRef = useRef<HTMLDivElement | null>(null);

    const updateTotal = useCallback(
        (nextTotal: number) => {
            setTotal(nextTotal);
            onTotalChange?.(nextTotal);
        },
        [onTotalChange],
    );

    const mergeUniqueById = useCallback((prev: Item[], next: Item[]) => {
        const map = new Map<string, Item>();
        prev.forEach((item) => map.set(item.id, item));
        next.forEach((item) => map.set(item.id, item));
        return Array.from(map.values());
    }, []);

    const fetchNextPage = useCallback(async () => {
        if (skipFetch || loading || loadingMore || !hasMore) {
            return;
        }

        setLoadingMore(true);
        setErrorMessage(null);

        try {
            const token = localStorage.getItem("accessToken") || undefined;
            const nextPage = page + 1;
            const response = await getItems(
                categorySlug,
                eventPeriodId,
                undefined,
                searchQuery,
                nextPage,
                pageSize,
                sort,
                token,
            );

            setItems((prev) => {
                const merged = mergeUniqueById(prev, response.items);
                const reachedEndByTotal =
                    response.total > 0 && merged.length >= response.total;
                const reachedEndByPageSize = response.items.length < pageSize;
                const noGrowth = merged.length === prev.length;
                setHasMore(
                    !(reachedEndByTotal || reachedEndByPageSize || noGrowth),
                );
                return merged;
            });

            setPage(response.page);
            updateTotal(response.total);
        } catch (error) {
            console.error("Failed to fetch next page:", error);
            setHasMore(false);
            setErrorMessage(
                "추가 작품을 불러오는 중 문제가 발생했습니다. 잠시 후 다시 시도해주세요.",
            );
        } finally {
            setLoadingMore(false);
        }
    }, [
        categorySlug,
        eventPeriodId,
        hasMore,
        loading,
        loadingMore,
        mergeUniqueById,
        page,
        pageSize,
        searchQuery,
        skipFetch,
        sort,
        updateTotal,
    ]);

    useEffect(() => {
        if (skipFetch) {
            setItems([]);
            setLoading(false);
            setLoadingMore(false);
            setPage(0);
            setHasMore(false);
            setErrorMessage(null);
            updateTotal(0);
            return;
        }

        const fetchInitialPage = async () => {
            setLoading(true);
            setLoadingMore(false);
            setErrorMessage(null);
            setPage(0);
            setHasMore(true);

            try {
                const token = localStorage.getItem("accessToken") || undefined;
                const response = await getItems(
                    categorySlug,
                    eventPeriodId,
                    undefined,
                    searchQuery,
                    undefined,
                    pageSize,
                    sort,
                    token,
                );

                setItems(response.items);
                setPage(response.page);
                updateTotal(response.total);
                setHasMore(
                    response.items.length === pageSize &&
                        (response.total === 0 ||
                            response.items.length < response.total),
                );
            } catch (error) {
                console.error("Failed to fetch items:", error);
                setItems([]);
                setHasMore(false);
                setErrorMessage(
                    "작품 목록을 불러오는 중 문제가 발생했습니다. 잠시 후 다시 시도해주세요.",
                );
            } finally {
                setLoading(false);
            }
        };

        fetchInitialPage();
    }, [
        categorySlug,
        eventPeriodId,
        pageSize,
        searchQuery,
        skipFetch,
        sort,
        updateTotal,
    ]);

    useEffect(() => {
        if (
            !sentinelRef.current ||
            loading ||
            loadingMore ||
            !hasMore ||
            skipFetch
        ) {
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting) {
                    fetchNextPage();
                }
            },
            { rootMargin: "200px" },
        );

        observer.observe(sentinelRef.current);
        return () => {
            observer.disconnect();
        };
    }, [fetchNextPage, hasMore, loading, loadingMore, skipFetch]);

    const resolveHref = useCallback(
        (item: Item) => {
            if (fixedCategoryPath) {
                return `/${fixedCategoryPath}/${item.id}`;
            }

            const categoryResolved =
                categoryMap?.[item.categoryId] || item.categoryId;
            return `/${categoryResolved}/${item.id}`;
        },
        [categoryMap, fixedCategoryPath],
    );

    if (loading) {
        return <p>불러오는 중...</p>;
    }

    return (
        <>
            {errorMessage && <p>{errorMessage}</p>}

            {items.length > 0 ? (
                <>
                    <ItemCardGrid
                        items={items}
                        eventPeriodMap={eventPeriodMap}
                        getHref={resolveHref}
                    />

                    <div ref={sentinelRef}>
                        {loadingMore && <p>더 불러오는 중...</p>}
                        {!hasMore && total > 0 && (
                            <p>모든 작품을 불러왔습니다.</p>
                        )}
                    </div>
                </>
            ) : (
                <p>{emptyMessage}</p>
            )}
        </>
    );
}
