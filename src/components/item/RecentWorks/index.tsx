"use client";

import { useMemo, useState } from "react";
import { Item, Category, EventPeriod } from "@/types";
import ItemCard from "@/components/item/ItemCard";
import styles from "@/styles/item/Exhibition/index.module.css";
import { getItems } from "@/lib/api";
import { mergeUniqueItems, calculateHasMore } from "@/lib/pagination";
import {
    createCategorySlugLookup,
    createEventPeriodLookup,
} from "@/lib/mappers/itemMaps";

interface RecentWorksProps {
    items: Item[];
    categories: Category[];
    eventPeriods: EventPeriod[];
    eventPeriodId?: string;
    sort?: string;
    initialPage: number;
    initialPageSize: number;
    totalItems: number;
}

const INITIAL_SHOW_COUNT = 4;
const SHOW_MORE_COUNT = 4;

export default function RecentWorks({
    items,
    categories,
    eventPeriods,
    eventPeriodId,
    sort,
    initialPage,
    initialPageSize,
    totalItems,
}: RecentWorksProps) {
    const [visibleCount, setVisibleCount] = useState(INITIAL_SHOW_COUNT);
    const [loadedItems, setLoadedItems] = useState(items);
    const [nextPageToLoad, setNextPageToLoad] = useState(initialPage + 1);
    const [loadingMore, setLoadingMore] = useState(false);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [hasMore, setHasMore] = useState(
        items.length === initialPageSize &&
            (totalItems === 0 || items.length < totalItems),
    );

    const getCategorySlug = useMemo(
        () => createCategorySlugLookup(categories),
        [categories],
    );

    const getEventPeriod = useMemo(
        () => createEventPeriodLookup(eventPeriods),
        [eventPeriods],
    );

    const visibleItems = loadedItems.slice(0, visibleCount);
    const canShowMoreLoadedItems = visibleCount < loadedItems.length;
    const canFetchMoreItems = hasMore;

    const showMore = async () => {
        if (loadingMore) {
            return;
        }

        const nextVisibleCount = visibleCount + SHOW_MORE_COUNT;
        setVisibleCount(nextVisibleCount);

        const shouldFetchMore =
            canFetchMoreItems && nextVisibleCount >= loadedItems.length;

        if (!shouldFetchMore) {
            return;
        }

        setLoadError(null);
        setLoadingMore(true);
        try {
            const nextPageResponse = await getItems(
                undefined,
                eventPeriodId,
                undefined,
                undefined,
                nextPageToLoad,
                initialPageSize,
                sort,
                undefined,
                undefined,
                true,
            );

            setLoadedItems((prevItems) => {
                const merged = mergeUniqueItems(
                    prevItems,
                    nextPageResponse.items,
                );
                setHasMore(
                    calculateHasMore(
                        merged.length,
                        prevItems.length,
                        nextPageResponse.items.length,
                        initialPageSize,
                        nextPageResponse.total,
                    ),
                );

                return merged;
            });

            setNextPageToLoad((prevPage) => prevPage + 1);
        } catch {
            setLoadError("작품을 더 불러오지 못했습니다. 다시 시도해주세요.");
            setHasMore(false);
        } finally {
            setLoadingMore(false);
        }
    };

    return (
        <section className={styles.mainSection}>
            <div className={styles.titleContainer}>
                <h2 className={styles.sectionTitle}>최근 우수작</h2>
            </div>

            <div className={styles.grid}>
                {visibleItems.map((item) => {
                    const categorySlug =
                        getCategorySlug(item.categoryId) || item.categoryId;
                    const eventPeriod = item.eventPeriodId
                        ? getEventPeriod(item.eventPeriodId)
                        : undefined;
                    return (
                        <ItemCard
                            key={item.id}
                            item={item}
                            href={`/${categorySlug}/${item.id}`}
                            eventPeriod={eventPeriod}
                        />
                    );
                })}
            </div>
            {(canShowMoreLoadedItems || canFetchMoreItems) && (
                <div className={styles.moreButtonContainer}>
                    <button
                        onClick={showMore}
                        className={styles.moreButton}
                        disabled={loadingMore}
                    >
                        {loadingMore ? "불러오는 중..." : "더보기"}
                    </button>
                    {loadError && <p className={styles.error}>{loadError}</p>}
                </div>
            )}
        </section>
    );
}
