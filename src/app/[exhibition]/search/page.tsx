"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    getExhibitionBySlug,
    getItems,
    getCategories,
    getEventPeriods,
} from "@/lib/api";
import { notFound, useParams, useSearchParams } from "next/navigation";
import ItemCard from "@/components/ItemCard";
import styles from "@/styles/Exhibition.module.css";
import { Category, EventPeriod, Exhibition, Item } from "@/types";
import FilterControls from "@/components/FilterControls";
import SortControls from "@/components/SortControls";
import LoadingPage from "@/components/LoadingPage";

const PAGE_SIZE = 30;

export default function SearchPage() {
    const params = useParams();
    const searchParams = useSearchParams();
    const { exhibition: exhibitionSlug } = params;
    const searchQuery = searchParams.get("q") || "";
    const eventPeriodId = searchParams.get("eventPeriodId") || undefined;
    const sort = searchParams.get("sort") || undefined;

    const [exhibition, setExhibition] = useState<Exhibition | null>(null);
    const [categories, setCategories] = useState<Category[]>([]);
    const [items, setItems] = useState<Item[]>([]);
    const [allEventPeriods, setAllEventPeriods] = useState<EventPeriod[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [page, setPage] = useState(0);
    const [total, setTotal] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const sentinelRef = useRef<HTMLDivElement | null>(null);

    const categoryMap = useMemo(
        () =>
            categories.reduce(
                (map, cat) => {
                    map[cat.id] = cat.name;
                    return map;
                },
                {} as Record<string, string>,
            ),
        [categories],
    );

    const eventPeriodMap = useMemo(
        () =>
            allEventPeriods.reduce(
                (map, ep) => {
                    map[ep.id] = ep;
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
        if (!exhibition || !searchQuery || loading || loadingMore || !hasMore) {
            return;
        }

        setLoadingMore(true);
        setErrorMessage(null);

        try {
            const token = localStorage.getItem("accessToken") || undefined;
            const nextPage = page + 1;
            const response = await getItems(
                exhibition.id,
                undefined,
                eventPeriodId,
                undefined,
                searchQuery,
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
                "추가 검색 결과를 불러오는 중 문제가 발생했습니다. 잠시 후 다시 시도해주세요.",
            );
        } finally {
            setLoadingMore(false);
        }
    }, [
        eventPeriodId,
        exhibition,
        hasMore,
        loading,
        loadingMore,
        mergeUniqueById,
        page,
        searchQuery,
        sort,
    ]);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            setErrorMessage(null);
            setPage(0);
            setTotal(0);
            setHasMore(true);
            try {
                const exhibitionData = await getExhibitionBySlug(
                    exhibitionSlug as string,
                );
                if (!exhibitionData) {
                    return notFound();
                }
                setExhibition(exhibitionData);

                const [eventPeriodsResponse, categoriesResponse] =
                    await Promise.all([
                        getEventPeriods(exhibitionData.id),
                        getCategories(exhibitionData.id),
                    ]);

                setAllEventPeriods(eventPeriodsResponse.items);
                setCategories(categoriesResponse.items);

                if (!searchQuery) {
                    setItems([]);
                    setHasMore(false);
                    return;
                }

                const token = localStorage.getItem("accessToken") || undefined;
                const itemsResponse = await getItems(
                    exhibitionData.id,
                    undefined,
                    eventPeriodId,
                    undefined,
                    searchQuery,
                    undefined,
                    PAGE_SIZE,
                    sort,
                    token,
                );

                setItems(itemsResponse.items);
                setPage(itemsResponse.page);
                setTotal(itemsResponse.total);
                setHasMore(
                    itemsResponse.items.length === PAGE_SIZE &&
                        (itemsResponse.total === 0 ||
                            itemsResponse.items.length < itemsResponse.total),
                );
            } catch (error) {
                console.error("Failed to fetch search data:", error);
                setHasMore(false);
                setErrorMessage(
                    "검색 결과를 불러오는 중 문제가 발생했습니다. 잠시 후 다시 시도해주세요.",
                );
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [eventPeriodId, exhibitionSlug, searchQuery, sort]);

    useEffect(() => {
        if (
            !sentinelRef.current ||
            loading ||
            loadingMore ||
            !hasMore ||
            !searchQuery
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
    }, [fetchNextPage, hasMore, loading, loadingMore, searchQuery]);

    if (loading) {
        return <LoadingPage />;
    }

    if (!exhibition) {
        return notFound();
    }

    return (
        <div className="container">
            <section className={styles.mainSection}>
                <div className={styles.titleContainer}>
                    <h2 className={styles.sectionTitle}>
                        {searchQuery
                            ? `'${searchQuery}' 검색 결과: ${total}건`
                            : "작품 검색"}
                    </h2>
                    <div className={styles.controlsGroup}>
                        <FilterControls eventPeriods={allEventPeriods} />
                        <SortControls />
                    </div>
                </div>

                {errorMessage && <p>{errorMessage}</p>}

                {items.length > 0 ? (
                    <>
                        <div className={styles.grid}>
                            {items.map((item) => {
                                const categorySlug = categoryMap[
                                    item.categoryId
                                ]
                                    ? encodeURIComponent(
                                          categoryMap[item.categoryId],
                                      )
                                    : item.categoryId;
                                const eventPeriod = item.eventPeriodId
                                    ? eventPeriodMap[item.eventPeriodId]
                                    : undefined;
                                return (
                                    <ItemCard
                                        key={item.id}
                                        item={item}
                                        showAdvisor={true}
                                        href={`/${exhibitionSlug}/${categorySlug}/${item.id}`}
                                        eventPeriod={eventPeriod}
                                    />
                                );
                            })}
                        </div>

                        <div ref={sentinelRef}>
                            {loadingMore && <p>더 불러오는 중...</p>}
                            {!hasMore && total > 0 && (
                                <p>모든 작품을 불러왔습니다.</p>
                            )}
                        </div>
                    </>
                ) : (
                    <p>
                        {searchQuery
                            ? "검색 결과가 없습니다."
                            : "상단의 검색창을 이용해 작품을 검색해 보세요."}
                    </p>
                )}
            </section>
        </div>
    );
}
