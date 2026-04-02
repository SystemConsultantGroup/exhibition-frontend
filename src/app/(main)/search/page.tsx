"use client";

import { useMemo, useState } from "react";
import { notFound, useSearchParams } from "next/navigation";
import { EventPeriod } from "@/types";
import LoadingPage from "@/components/common/LoadingPage";
import ListPageSection from "@/components/common/ListPageSection";
import InfiniteItemCardGrid from "@/components/item/InfiniteItemCardGrid";
import useItemPageMeta from "@/lib/hooks/useItemPageMeta";

const PAGE_SIZE = 30;

export default function SearchPage() {
    const searchParams = useSearchParams();
    const searchQuery = searchParams.get("q") || "";
    const eventPeriodId = searchParams.get("eventPeriodId") || undefined;
    const sort = searchParams.get("sort") || undefined;

    const [total, setTotal] = useState(0);

    const { loading, exhibition, allEventPeriods, categories } =
        useItemPageMeta({
            includeCategories: true,
            includeEventPeriods: true,
        });

    const categoryMap = useMemo(
        () =>
            categories.reduce(
                (map, cat) => {
                    map[cat.id] = cat.slug;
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

    if (loading) {
        return <LoadingPage />;
    }

    if (!exhibition) {
        return notFound();
    }

    return (
        <ListPageSection
            title={
                searchQuery
                    ? `'${searchQuery}' 검색 결과: ${total}건`
                    : "작품 검색"
            }
            eventPeriods={allEventPeriods}
        >
            <InfiniteItemCardGrid
                searchQuery={searchQuery}
                eventPeriodId={eventPeriodId}
                sort={sort}
                pageSize={PAGE_SIZE}
                eventPeriodMap={eventPeriodMap}
                categoryMap={categoryMap}
                skipFetch={!searchQuery}
                emptyMessage={
                    searchQuery
                        ? "검색 결과가 없습니다."
                        : "상단의 검색창을 이용해 작품을 검색해 보세요."
                }
                onTotalChange={setTotal}
            />
        </ListPageSection>
    );
}
