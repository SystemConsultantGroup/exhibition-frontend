"use client";

import { useMemo } from "react";
import { notFound, useParams, useSearchParams } from "next/navigation";
import { EventPeriod } from "@/types";
import ListPageSection from "@/components/common/ListPageSection";
import InfiniteItemCardGrid from "@/components/item/InfiniteItemCardGrid";
import useItemPageMeta from "@/lib/hooks/useItemPageMeta";

const PAGE_SIZE = 24;

export default function CategoryPage() {
    const params = useParams();
    const searchParams = useSearchParams();
    const { category: categoryPath } = params;
    const eventPeriodId = searchParams.get("eventPeriodId") || undefined;
    const sort = searchParams.get("sort") || undefined;

    const { loading, exhibition, category, allEventPeriods } = useItemPageMeta({
        categoryPath: categoryPath as string,
        includeEventPeriods: true,
    });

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
        return null;
    }

    if (!exhibition || !category) {
        return notFound();
    }

    return (
        <ListPageSection
            title={category.name.toUpperCase()}
            eventPeriods={allEventPeriods}
        >
            <InfiniteItemCardGrid
                categorySlug={category.slug}
                eventPeriodId={eventPeriodId}
                sort={sort}
                pageSize={PAGE_SIZE}
                eventPeriodMap={eventPeriodMap}
                fixedCategoryPath={categoryPath as string}
                emptyMessage="작품이 없습니다."
            />
        </ListPageSection>
    );
}
