"use client";

import { useMemo, useState } from "react";
import { Item, Category, EventPeriod } from "@/types";
import ItemCard from "@/components/item/ItemCard";
import styles from "@/styles/item/Exhibition/index.module.css";
import {
    createCategorySlugLookup,
    createEventPeriodLookup,
} from "@/lib/mappers/itemMaps";

interface RecentWorksProps {
    items: Item[];
    categories: Category[];
    eventPeriods: EventPeriod[];
}

const INITIAL_SHOW_COUNT = 8;
const SHOW_MORE_COUNT = 8;

export default function RecentWorks({
    items,
    categories,
    eventPeriods,
}: RecentWorksProps) {
    const [visibleCount, setVisibleCount] = useState(INITIAL_SHOW_COUNT);

    const getCategorySlug = useMemo(
        () => createCategorySlugLookup(categories),
        [categories],
    );

    const getEventPeriod = useMemo(
        () => createEventPeriodLookup(eventPeriods),
        [eventPeriods],
    );

    const visibleItems = items.slice(0, visibleCount);
    const hasMore = visibleCount < items.length;

    const showMore = () => {
        setVisibleCount((prev) => prev + SHOW_MORE_COUNT);
    };

    return (
        <section className={styles.mainSection}>
            <div className={styles.titleContainer}>
                <h2 className={styles.sectionTitle}>우수 작품</h2>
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
            {hasMore && (
                <div className={styles.moreButtonContainer}>
                    <button onClick={showMore} className={styles.moreButton}>
                        더보기
                    </button>
                </div>
            )}
        </section>
    );
}
