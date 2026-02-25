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
import Link from "next/link";

export default async function CategoryPage({
    params,
}: {
    params: Promise<{ exhibition: string; category: string }>;
}) {
    const { exhibition: exhibitionSlug, category: categorySlug } = await params;
    const exhibition = await getExhibitionBySlug(exhibitionSlug);
    if (!exhibition) return notFound();

    const category = await getCategoryBySlug(exhibition.id, categorySlug);
    if (!category) return notFound();

    const [{ items }, { items: eventPeriods }] = await Promise.all([
        getItems(exhibition.id, category.id),
        getEventPeriods(exhibition.id),
    ]);

    const eventPeriodMap = eventPeriods.reduce(
        (map, period) => {
            map[period.id] = period;
            return map;
        },
        {} as Record<string, EventPeriod>,
    );

    return (
        <div className={`container ${styles.categoryPageContainer}`}>
            <div className={styles.titleContainer}>
                <h2 className={styles.sectionTitle}>
                    {category.name.toUpperCase()}
                </h2>
                <Link
                    href={`/${exhibitionSlug}`}
                    className={styles.mainButton}
                >
                    메인으로
                </Link>
            </div>
            <div className={styles.grid}>
                {items.map((item) => (
                    <ItemCard
                        key={item.id}
                        item={item}
                        href={`/${exhibitionSlug}/${categorySlug}/${item.id}`}
                        showAdvisor={true}
                        eventPeriod={
                            item.eventPeriodId
                                ? eventPeriodMap[item.eventPeriodId]
                                : undefined
                        }
                    />
                ))}
            </div>
        </div>
    );
}
