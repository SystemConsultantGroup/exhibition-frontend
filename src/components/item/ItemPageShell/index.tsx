"use client";

import { ReactNode, useMemo } from "react";
import { notFound } from "next/navigation";
import { Category, EventPeriod, Exhibition } from "@/types";
import ListPageSection from "@/components/common/ListPageSection";
import LoadingPage from "@/components/common/LoadingPage";
import {
    createCategorySlugLookup,
    createEventPeriodLookup,
} from "@/lib/mappers/itemMaps";
import { ItemLookupsProvider } from "@/lib/contexts/ItemLookupsContext";
import useItemPageMeta from "@/lib/hooks/useItemPageMeta";

type TitleRenderProps = {
    exhibition: Exhibition;
    category: Category | null;
    allEventPeriods: EventPeriod[];
};

type ItemPageShellProps = {
    title: ReactNode | ((props: TitleRenderProps) => ReactNode);
    categoryPath?: string;
    includeCategories?: boolean;
    includeEventPeriods?: boolean;
    children: ReactNode;
};

export default function ItemPageShell({
    title,
    categoryPath,
    includeCategories = false,
    includeEventPeriods = true,
    children,
}: ItemPageShellProps) {
    const { loading, exhibition, category, allEventPeriods, categories } =
        useItemPageMeta({
            categoryPath,
            includeCategories,
            includeEventPeriods,
        });

    const getCategorySlug = useMemo(
        () => createCategorySlugLookup(categories ?? []),
        [categories],
    );

    const getEventPeriod = useMemo(
        () => createEventPeriodLookup(allEventPeriods),
        [allEventPeriods],
    );

    if (loading) {
        return <LoadingPage />;
    }

    if (!exhibition || (categoryPath && !category)) {
        return notFound();
    }

    const resolvedTitle =
        typeof title === "function"
            ? title({ exhibition, category, allEventPeriods })
            : title;

    return (
        <ItemLookupsProvider value={{ getCategorySlug, getEventPeriod }}>
            <ListPageSection
                title={resolvedTitle}
                eventPeriods={allEventPeriods}
            >
                {children}
            </ListPageSection>
        </ItemLookupsProvider>
    );
}
