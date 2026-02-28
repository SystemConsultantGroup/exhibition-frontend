"use client";

import { useState } from "react";
import { Item, Category, EventPeriod } from "@/types";
import ItemCard from "@/components/ItemCard";
import styles from "@/styles/Exhibition.module.css";

interface RecentWorksProps {
    items: Item[];
    categories: Category[];
    exhibitionSlug: string;
    eventPeriods: EventPeriod[];
}

const INITIAL_SHOW_COUNT = 4;

export default function RecentWorks({
    items,
    categories,
    exhibitionSlug,
    eventPeriods,
}: RecentWorksProps) {
    const [visibleCount, setVisibleCount] = useState(INITIAL_SHOW_COUNT);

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

    const visibleItems = items.slice(0, visibleCount);

    const showMore = () => {
        setVisibleCount((prevCount) => prevCount + INITIAL_SHOW_COUNT);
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
            {visibleCount < items.length && (
                <div className={styles.moreButtonContainer}>
                    <button onClick={showMore} className={styles.moreButton}>
                        더보기
                    </button>
                </div>
            )}
        </section>
    );
}
