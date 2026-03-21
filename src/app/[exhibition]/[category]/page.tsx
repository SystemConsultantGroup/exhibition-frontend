"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import styles from "@/styles/Exhibition.module.css";
import {
    getExhibitionBySlug,
    getCategoryBySlug,
    getItems,
    getEventPeriods,
} from "@/lib/api";
import { notFound, useParams, useSearchParams } from "next/navigation";
import ItemCard from "@/components/ItemCard";
import { Category, EventPeriod, Exhibition, Item } from "@/types";
import FilterControls from "@/components/FilterControls";
import SortControls from "@/components/SortControls";
import LoadingPage from "@/components/LoadingPage";

const PAGE_SIZE = 24;

export default function CategoryPage() {
    const params = useParams();
    const searchParams = useSearchParams();
    const { exhibition: exhibitionSlug, category: categorySlug } = params;
    const eventPeriodId = searchParams.get("eventPeriodId") || undefined;
    const sort = searchParams.get("sort") || undefined;

    const [exhibition, setExhibition] = useState<Exhibition | null>(null);
    const [category, setCategory] = useState<Category | null>(null);
    const [items, setItems] = useState<Item[]>([]);
    const [allEventPeriods, setAllEventPeriods] = useState<EventPeriod[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [page, setPage] = useState(0);
    const [total, setTotal] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const sentinelRef = useRef<HTMLDivElement | null>(null);

    const eventPeriodMap = useMemo(
        () =>
            allEventPeriods.reduce(
                (map, period) => {
                    map[period.id] = period;
                    return map;
                },
                {} as Record<string, EventPeriod>,
            ),
        [allEventPeriods],
    );

    const mergeUniqueById = useCallback((prev: Item[], next: Item[]) => {
        const map = new Map<string, Item>();
        prev.forEach((item) => map.set(item.id, item));
        next.forEach((item) => map.set(item.id, item));
        return Array.from(map.values());
    }, []);

    const fetchNextPage = useCallback(async () => {
        if (!exhibition || !category || loadingMore || loading || !hasMore) {
            return;
        }

        setLoadingMore(true);
        setErrorMessage(null);

        try {
            const token = localStorage.getItem("accessToken") || undefined;
            const nextPage = page + 1;
            const response = await getItems(
                exhibition.id,
                category.id,
                eventPeriodId,
                undefined,
                undefined,
                nextPage,
                PAGE_SIZE,
                sort,
                token,
            );

            setItems((prev) => {
                const merged = mergeUniqueById(prev, response.items);
                const reachedEndByTotal =
                    response.total > 0 && merged.length >= response.total;
                const reachedEndByPageSize = response.items.length < PAGE_SIZE;
                const noGrowth = merged.length === prev.length;
                setHasMore(
                    !(reachedEndByTotal || reachedEndByPageSize || noGrowth),
                );
                return merged;
            });
            setPage(response.page);
            setTotal(response.total);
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
        category,
        eventPeriodId,
        exhibition,
        hasMore,
        loading,
        loadingMore,
        mergeUniqueById,
        page,
        sort,
    ]);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            setErrorMessage(null);
            setHasMore(true);
            try {
                const exhibitionData = await getExhibitionBySlug(
                    exhibitionSlug as string,
                );
                if (!exhibitionData) {
                    return notFound();
                }
                setExhibition(exhibitionData);

                const categoryData = await getCategoryBySlug(
                    exhibitionData.id,
                    categorySlug as string,
                );
                if (!categoryData) {
                    return notFound();
                }
                setCategory(categoryData);

                const token = localStorage.getItem("accessToken");
                const [itemsResponse, eventPeriodsResponse] = await Promise.all(
                    [
                        getItems(
                            exhibitionData.id,
                            categoryData.id,
                            eventPeriodId,
                            undefined,
                            undefined,
                            undefined,
                            PAGE_SIZE,
                            sort,
                            token || undefined,
                        ),
                        getEventPeriods(exhibitionData.id),
                    ],
                );
                setItems(itemsResponse.items);
                setPage(itemsResponse.page);
                setTotal(itemsResponse.total);
                setHasMore(
                    itemsResponse.items.length === PAGE_SIZE &&
                        (itemsResponse.total === 0 ||
                            itemsResponse.items.length < itemsResponse.total),
                );
                setAllEventPeriods(eventPeriodsResponse.items);
            } catch (error) {
                console.error("Failed to fetch data:", error);
                setHasMore(false);
                setErrorMessage(
                    "작품 목록을 불러오는 중 문제가 발생했습니다. 잠시 후 다시 시도해주세요.",
                );
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [exhibitionSlug, categorySlug, eventPeriodId, sort]);

    useEffect(() => {
        if (!sentinelRef.current || loading || loadingMore || !hasMore) {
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
    }, [fetchNextPage, hasMore, loading, loadingMore]);

    if (loading) {
        return <LoadingPage />;
    }

    if (!exhibition || !category) {
        return notFound();
    }

    return (
        <div className="container">
            <section className={styles.mainSection}>
                <div className={styles.titleContainer}>
                    <h2 className={styles.sectionTitle}>
                        {category.name.toUpperCase()}
                    </h2>
                    <div className={styles.controlsGroup}>
                        <FilterControls eventPeriods={allEventPeriods} />
                        <SortControls />
                    </div>
                </div>

                {errorMessage && <p>{errorMessage}</p>}

                <div className={styles.grid}>
                    {items.map((item) => {
                        const eventPeriod = item.eventPeriodId
                            ? eventPeriodMap[item.eventPeriodId]
                            : undefined;
                        return (
                            <ItemCard
                                key={item.id}
                                item={item}
                                href={`/${exhibitionSlug}/${categorySlug}/${item.id}`}
                                showAdvisor={true}
                                eventPeriod={eventPeriod}
                            />
                        );
                    })}
                </div>

                <div ref={sentinelRef}>
                    {loadingMore && <p>더 불러오는 중...</p>}
                    {!hasMore && total > 0 && <p>모든 작품을 불러왔습니다.</p>}
                </div>
            </section>
        </div>
    );
}
