"use client";

import { useState, useEffect } from "react";
import styles from "@/styles/Exhibition.module.css";
import {
    getExhibitionBySlug,
    getCategoryBySlug,
    getItems,
    getEventPeriods,
} from "@/lib/api";
import { notFound, useParams, useSearchParams } from "next/navigation";
import ItemCard from "@/components/ItemCard";
import { Category, EventPeriod, Exhibition, Item } from "@/types";
import FilterControls from "@/components/FilterControls";
import SortControls from "@/components/SortControls";
import LoadingPage from "@/components/LoadingPage";

export default function CategoryPage() {
    const params = useParams();
    const searchParams = useSearchParams();
    const { exhibition: exhibitionSlug, category: categorySlug } = params;
    const eventPeriodId = searchParams.get("eventPeriodId") || undefined;
    const sort = searchParams.get("sort") || undefined;

    const [exhibition, setExhibition] = useState<Exhibition | null>(null);
    const [category, setCategory] = useState<Category | null>(null);
    const [items, setItems] = useState<Item[]>([]);
    const [allEventPeriods, setAllEventPeriods] = useState<EventPeriod[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                console.log("Fetching exhibition data...");
                const exhibitionData = await getExhibitionBySlug(
                    exhibitionSlug as string,
                );
                console.log("Exhibition data:", exhibitionData);
                if (!exhibitionData) {
                    console.error("Exhibition not found");
                    return notFound();
                }
                setExhibition(exhibitionData);

                console.log("Fetching category data...");
                const categoryData = await getCategoryBySlug(
                    exhibitionData.id,
                    categorySlug as string,
                );
                console.log("Category data:", categoryData);
                if (!categoryData) {
                    console.error("Category not found");
                    return notFound();
                }
                setCategory(categoryData);

                const token = localStorage.getItem("accessToken");
                console.log("Access token:", token ? "Found" : "Not found");

                console.log("Fetching items and event periods...");
                const [itemsResponse, eventPeriodsResponse] = await Promise.all(
                    [
                        getItems(
                            exhibitionData.id,
                            categoryData.id,
                            eventPeriodId,
                            undefined,
                            undefined,
                            undefined,
                            1000,
                            sort,
                            token || undefined,
                        ),
                        getEventPeriods(exhibitionData.id),
                    ],
                );
                console.log("Items response:", itemsResponse);
                console.log("Event periods response:", eventPeriodsResponse);

                setItems(itemsResponse.items);
                setAllEventPeriods(eventPeriodsResponse.items);
            } catch (error) {
                console.error("Failed to fetch data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [exhibitionSlug, categorySlug, eventPeriodId, sort]);

    if (loading) {
        return <LoadingPage />;
    }

    if (!exhibition || !category) {
        return notFound();
    }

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
