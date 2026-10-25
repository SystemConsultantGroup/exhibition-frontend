"use client";

import { useMemo, useState } from "react";
import { Item, Category, EventPeriod } from "@/types";
import ItemCard from "@/components/item/ItemCard";
import styles from "@/styles/item/Exhibition/index.module.css";
import { useExhibitionSettings } from "@/lib/contexts/ExhibitionSettingsContext";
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
    const { showAwards } = useExhibitionSettings();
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
                <h2 className={styles.sectionTitle}>
                    {showAwards ? "우수 작품" : "최신 작품"}
                </h2>
            </div>

            {items.length === 0 && <p>작품이 없습니다.</p>}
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
