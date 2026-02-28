import styles from "@/styles/Exhibition.module.css";
import {
    getExhibitionBySlug,
    getCategoryBySlug,
    getItems,
    getEventPeriods,
} from "@/lib/api";
import { notFound } from "next/navigation";
import ItemCard from "@/components/ItemCard";
import { EventPeriod } from "@/types";
import FilterControls from "@/components/FilterControls";
import SortControls from "@/components/SortControls";

export default async function CategoryPage({
    params,
    searchParams,
}: {
    params: Promise<{ exhibition: string; category: string }>;
    searchParams: Promise<{ eventPeriodId?: string; sort?: string }>;
}) {
    const { exhibition: exhibitionSlug, category: categorySlug } = await params;
    const { eventPeriodId, sort } = await searchParams;

    const exhibition = await getExhibitionBySlug(exhibitionSlug);
    if (!exhibition) return notFound();

    const category = await getCategoryBySlug(exhibition.id, categorySlug);
    if (!category) return notFound();

    const [itemsResponse, eventPeriodsResponse] = await Promise.all([
        getItems(
            exhibition.id,
            category.id,
            eventPeriodId,
            undefined,
            undefined,
            undefined,
            1000,
            sort,
        ),
        getEventPeriods(exhibition.id),
    ]);

    const items = itemsResponse.items;
    const allEventPeriods = eventPeriodsResponse.items;

    const eventPeriodMap = allEventPeriods.reduce(
        (map, period) => {
            map[period.id] = period;
            return map;
        },
        {} as Record<string, EventPeriod>,
    );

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
            </section>
        </div>
    );
}
