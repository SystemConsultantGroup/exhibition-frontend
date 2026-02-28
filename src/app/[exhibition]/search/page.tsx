import {
    getExhibitionBySlug,
    getItems,
    getCategories,
    getEventPeriods,
} from "@/lib/api";
import { notFound } from "next/navigation";
import ItemCard from "@/components/ItemCard";
import styles from "@/styles/Exhibition.module.css";
import { Item, EventPeriod } from "@/types";
import FilterControls from "@/components/FilterControls";
import SortControls from "@/components/SortControls";

export default async function SearchPage({
    params,
    searchParams,
}: {
    params: Promise<{ exhibition: string }>;
    searchParams: Promise<{ q: string; eventPeriodId?: string; sort?: string }>;
}) {
    const { exhibition: exhibitionSlug } = await params;
    const { q: searchQuery, eventPeriodId, sort } = await searchParams;

    const exhibition = await getExhibitionBySlug(exhibitionSlug);
    if (!exhibition) {
        notFound();
    }

    const eventPeriodsResponse = await getEventPeriods(exhibition.id);
    const allEventPeriods = eventPeriodsResponse.items;

    let items: Item[] = [];
    let categoryMap: Record<string, string> = {};

    if (searchQuery) {
        const [itemsResponse, categoriesResponse] = await Promise.all([
            getItems(
                exhibition.id,
                undefined,
                eventPeriodId,
                undefined,
                searchQuery,
                undefined,
                1000,
                sort,
            ),
            getCategories(exhibition.id),
        ]);

        items = itemsResponse.items;
        const categories = categoriesResponse.items;

        categoryMap = categories.reduce(
            (map, cat) => {
                map[cat.id] = cat.name;
                return map;
            },
            {} as Record<string, string>,
        );
    }

    const eventPeriodMap = allEventPeriods.reduce(
        (map, ep) => {
            map[ep.id] = ep;
            return map;
        },
        {} as Record<string, EventPeriod>,
    );

    return (
        <div className="container">
            <section className={styles.mainSection}>
                <div className={styles.titleContainer}>
                    <h2 className={styles.sectionTitle}>
                        {searchQuery
                            ? `'${searchQuery}' 검색 결과: ${items.length}건`
                            : "작품 검색"}
                    </h2>
                    <div className={styles.controlsGroup}>
                                                <FilterControls eventPeriods={allEventPeriods} />
                        <SortControls />
                    </div>
                </div>

                {items.length > 0 ? (
                    <div className={styles.grid}>
                        {items.map((item) => {
                            const categorySlug = categoryMap[item.categoryId]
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
