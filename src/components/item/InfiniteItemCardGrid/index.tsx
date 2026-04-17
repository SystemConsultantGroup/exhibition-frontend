"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getItems } from "@/lib/api";
import { Item } from "@/types";
import { mergeUniqueItems, calculateHasMore } from "@/lib/pagination";
import { useItemLookups } from "@/lib/contexts/ItemLookupsContext";
import ItemCardGrid from "@/components/item/ItemCardGrid";

type InfiniteItemCardGridProps = {
    categorySlug?: string;
    searchQuery?: string;
    eventPeriodId?: string;
    sort?: string;
    pageSize?: number;
    emptyMessage: string;
    skipFetch?: boolean;
    onTotalChange?: (total: number) => void;
    awarded?: boolean | null;
};

export default function InfiniteItemCardGrid({
    categorySlug,
    searchQuery,
    eventPeriodId,
    sort,
    pageSize = 24,
    emptyMessage,
    skipFetch = false,
    onTotalChange,
    awarded,
}: InfiniteItemCardGridProps) {
    const { getCategorySlug } = useItemLookups();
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
                undefined,
                awarded,
            );

            setItems((prev) => {
                const merged = mergeUniqueItems(prev, response.items);
                setHasMore(
                    calculateHasMore(
                        merged.length,
                        prev.length,
                        response.items.length,
                        pageSize,
                        response.total,
                    ),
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
        awarded,
        categorySlug,
        eventPeriodId,
        hasMore,
        loading,
        loadingMore,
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
                    undefined,
                    awarded,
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
        awarded,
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
            const slug =
                categorySlug ||
                getCategorySlug(item.categoryId) ||
                item.categoryId;
            return `/${slug}/${item.id}`;
        },
        [categorySlug, getCategorySlug],
    );

    if (loading) {
        return <p>불러오는 중...</p>;
    }

    return (
        <>
            {errorMessage && <p>{errorMessage}</p>}

            {items.length > 0 ? (
                <>
                    <ItemCardGrid items={items} getHref={resolveHref} />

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
