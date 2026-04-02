"use client";

import { useMemo } from "react";
import { notFound, useSearchParams } from "next/navigation";
import { EventPeriod } from "@/types";
import LoadingPage from "@/components/common/LoadingPage";
import ListPageSection from "@/components/common/ListPageSection";
import InfiniteItemCardGrid from "@/components/item/InfiniteItemCardGrid";
import useItemPageMeta from "@/lib/hooks/useItemPageMeta";

const PAGE_SIZE = 24;

export default function AllItemsPage() {
    const searchParams = useSearchParams();
    const eventPeriodId = searchParams.get("eventPeriodId") || undefined;
    const sort = searchParams.get("sort") || undefined;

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
                (map, period) => {
                    map[period.id] = period;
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
        <ListPageSection title="전체 작품" eventPeriods={allEventPeriods}>
            <InfiniteItemCardGrid
                eventPeriodId={eventPeriodId}
                sort={sort}
                pageSize={PAGE_SIZE}
                eventPeriodMap={eventPeriodMap}
                categoryMap={categoryMap}
                emptyMessage="작품이 없습니다."
            />
        </ListPageSection>
    );
}
