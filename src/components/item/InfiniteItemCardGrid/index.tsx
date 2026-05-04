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
    const [total, setTotal] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const sentinelRef = useRef<HTMLDivElement | null>(null);

    const pageRef = useRef(0);
    const itemsRef = useRef<Item[]>([]);
    const isFetchingRef = useRef(false);

    const updateTotal = useCallback(
        (nextTotal: number) => {
            setTotal(nextTotal);
            onTotalChange?.(nextTotal);
        },
        [onTotalChange],
    );

    const fetchNextPage = useCallback(async () => {
        if (skipFetch || loading || isFetchingRef.current || !hasMore) {
            return;
        }

        isFetchingRef.current = true;
        setLoadingMore(true);
        setErrorMessage(null);

        try {
            const token = localStorage.getItem("accessToken") || undefined;
            const nextPage = pageRef.current; // response.page는 다음에 요청할 페이지 번호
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

            const prevCount = itemsRef.current.length;
            const merged = mergeUniqueItems(itemsRef.current, response.items);
            itemsRef.current = merged;
            pageRef.current = response.page; // 서버가 반환하는 다음 페이지 번호

            const nextHasMore = calculateHasMore(
                merged.length,
                prevCount,
                response.items.length,
                pageSize,
                response.total,
            );

            setItems(merged);
            setHasMore(nextHasMore);
            updateTotal(response.total);
        } catch (error) {
            console.error("Failed to fetch next page:", error);
            setHasMore(false);
            setErrorMessage(
                "\ucd94\uac00 \uc791\ud488\uc744 \ubd88\ub7ec\uc624\ub294 \uc911 \ubb38\uc81c\uac00 \ubc1c\uc0dd\ud588\uc2b5\ub2c8\ub2e4. \uc7a0\uc2dc \ud6c4 \ub2e4\uc2dc \uc2dc\ub3c4\ud574\uc8fc\uc138\uc694.",
            );
        } finally {
            isFetchingRef.current = false;
            setLoadingMore(false);
        }
    }, [
        awarded,
        categorySlug,
        eventPeriodId,
        hasMore,
        loading,
        pageSize,
        searchQuery,
        skipFetch,
        sort,
        updateTotal,
    ]);

    const fetchNextPageRef = useRef(fetchNextPage);
    fetchNextPageRef.current = fetchNextPage;

    // observer는 최초 마운트 시 1번만 등록 (sentinel은 항상 DOM에 존재)
    useEffect(() => {
        if (!sentinelRef.current) return;
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting) {
                    fetchNextPageRef.current();
                }
            },
            { rootMargin: "200px" },
        );
        observer.observe(sentinelRef.current);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (skipFetch) {
            setItems([]);
            itemsRef.current = [];
            pageRef.current = 0;
            setLoading(false);
            setLoadingMore(false);
            setHasMore(false);
            setErrorMessage(null);
            updateTotal(0);
            return;
        }

        let cancelled = false;

        const fetchInitialPage = async () => {
            setLoading(true);
            setLoadingMore(false);
            setErrorMessage(null);
            itemsRef.current = [];
            pageRef.current = 0;
            isFetchingRef.current = false;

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

                if (cancelled) return;

                itemsRef.current = response.items;
                pageRef.current = response.page; // 다음에 요청할 페이지 번호

                const initialHasMore = calculateHasMore(
                    response.items.length,
                    0,
                    response.items.length,
                    pageSize,
                    response.total,
                );

                setItems(response.items);
                updateTotal(response.total);
                setHasMore(initialHasMore);
            } catch (error) {
                if (cancelled) return;
                console.error("Failed to fetch items:", error);
                setItems([]);
                setHasMore(false);
                setErrorMessage(
                    "\uc791\ud488 \ubaa9\ub85d\uc744 \ubd88\ub7ec\uc624\ub294 \uc911 \ubb38\uc81c\uac00 \ubc1c\uc0dd\ud588\uc2b5\ub2c8\ub2e4. \uc7a0\uc2dc \ud6c4 \ub2e4\uc2dc \uc2dc\ub3c4\ud574\uc8fc\uc138\uc694.",
                );
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        fetchInitialPage();
        return () => {
            cancelled = true;
        };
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

    return (
        <>
            {loading ? (
                <p>불러오는 중...</p>
            ) : (
                <>
                    {errorMessage && <p>{errorMessage}</p>}
                    {items.length > 0 ? (
                        <ItemCardGrid items={items} getHref={resolveHref} />
                    ) : (
                        <p>{emptyMessage}</p>
                    )}
                </>
            )}

            {/* sentinel은 항상 DOM에 존재해야 observer가 등록됨 */}
            <div ref={sentinelRef}>
                {loadingMore && <p>더 불러오는 중...</p>}
                {!loading && !hasMore && total > 0 && (
                    <p>모든 작품을 불러왔습니다.</p>
                )}
            </div>
        </>
    );
}
