"use client";

import { useEffect, useState } from "react";
import {
    getCategories,
    getCategoryBySlug,
    getEventPeriods,
    getExhibitions,
} from "@/lib/api";
import { Category, EventPeriod, Exhibition } from "@/types";

type UseItemPageMetaOptions = {
    categoryPath?: string;
    includeCategories?: boolean;
    includeEventPeriods?: boolean;
};

type UseItemPageMetaResult = {
    loading: boolean;
    exhibition: Exhibition | null;
    category: Category | null;
    allEventPeriods: EventPeriod[];
    categories: Category[];
};

export default function useItemPageMeta({
    categoryPath,
    includeCategories = false,
    includeEventPeriods = false,
}: UseItemPageMetaOptions): UseItemPageMetaResult {
    const [loading, setLoading] = useState(true);
    const [exhibition, setExhibition] = useState<Exhibition | null>(null);
    const [category, setCategory] = useState<Category | null>(null);
    const [allEventPeriods, setAllEventPeriods] = useState<EventPeriod[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);

    useEffect(() => {
        const fetchMeta = async () => {
            setLoading(true);

            try {
                const { items: exhibitions } = await getExhibitions();
                setExhibition(exhibitions[0] ?? null);

                const promises: Promise<unknown>[] = [];

                if (includeEventPeriods) {
                    promises.push(getEventPeriods());
                }

                if (includeCategories) {
                    promises.push(getCategories());
                }

                if (categoryPath) {
                    promises.push(getCategoryBySlug(categoryPath));
                }

                const results = await Promise.all(promises);
                let cursor = 0;

                if (includeEventPeriods) {
                    const eventPeriodsResponse = results[cursor] as {
                        items: EventPeriod[];
                    };
                    setAllEventPeriods(eventPeriodsResponse.items);
                    cursor += 1;
                } else {
                    setAllEventPeriods([]);
                }

                if (includeCategories) {
                    const categoriesResponse = results[cursor] as {
                        items: Category[];
                    };
                    setCategories(categoriesResponse.items);
                    cursor += 1;
                } else {
                    setCategories([]);
                }

                if (categoryPath) {
                    setCategory((results[cursor] as Category | null) ?? null);
                } else {
                    setCategory(null);
                }
            } catch (error) {
                console.error("Failed to fetch item page meta:", error);
                setExhibition(null);
                setCategory(null);
                setAllEventPeriods([]);
                setCategories([]);
            } finally {
                setLoading(false);
            }
        };

        fetchMeta();
    }, [categoryPath, includeCategories, includeEventPeriods]);

    return {
        loading,
        exhibition,
        category,
        allEventPeriods,
        categories,
    };
}
