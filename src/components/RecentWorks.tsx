"use client";

import { useState } from "react";
import { Item, Category, EventPeriod } from "@/types";
import ItemCard from "@/components/ItemCard";
import styles from "@/styles/Exhibition.module.css";
import { getItems } from "@/lib/api";

interface RecentWorksProps {
    items: Item[];
    categories: Category[];
    exhibitionSlug: string;
    eventPeriods: EventPeriod[];
    exhibitionId: string;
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
    exhibitionSlug,
    eventPeriods,
    exhibitionId,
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

    const categoryMap = categories.reduce(
        (map, cat) => {
            map[cat.id] = cat.name;
            return map;
        },
        {} as Record<string, string>,
    );

    const eventPeriodMap = eventPeriods.reduce(
        (map, period) => {
            map[period.id] = period;
            return map;
        },
        {} as Record<string, EventPeriod>,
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
                exhibitionId,
                undefined,
                eventPeriodId,
                undefined,
                undefined,
                nextPageToLoad,
                initialPageSize,
                sort,
            );

            setLoadedItems((prevItems) => {
                const existingIds = new Set(prevItems.map((item) => item.id));
                const newItems = nextPageResponse.items.filter(
                    (item) => !existingIds.has(item.id),
                );

                const merged = [...prevItems, ...newItems];
                const reachedEndByTotal =
                    nextPageResponse.total > 0 &&
                    merged.length >= nextPageResponse.total;
                const reachedEndByPageSize =
                    nextPageResponse.items.length < initialPageSize;
                const noGrowth = merged.length === prevItems.length;

                setHasMore(
                    !(reachedEndByTotal || reachedEndByPageSize || noGrowth),
                );

                return merged;
            });

            // If the API returns an empty page, stop requesting further pages.
            if (nextPageResponse.items.length === 0) {
                setHasMore(false);
            }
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
                <h2 className={styles.sectionTitle}>최근 작품</h2>
                {/* <SortControls /> */}
            </div>

            <div className={styles.grid}>
                {visibleItems.map((item) => {
                    const categorySlug = categoryMap[item.categoryId]
                        ? encodeURIComponent(categoryMap[item.categoryId])
                        : item.categoryId;
                    const eventPeriod = item.eventPeriodId
                        ? eventPeriodMap[item.eventPeriodId]
                        : undefined;
                    return (
                        <ItemCard
                            key={item.id}
                            item={item}
                            href={`/${exhibitionSlug}/${categorySlug}/${item.id}`}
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
