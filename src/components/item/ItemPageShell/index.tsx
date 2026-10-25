"use client";

import { ReactNode, useMemo } from "react";
import { notFound, redirect, useSearchParams } from "next/navigation";
import { Category, EventPeriod, Exhibition } from "@/types";
import ListPageSection from "@/components/common/ListPageSection";
import LoadingPage from "@/components/common/LoadingPage";
import {
    createCategorySlugLookup,
    createEventPeriodLookup,
} from "@/lib/mappers/itemMaps";
import { ItemLookupsProvider } from "@/lib/contexts/ItemLookupsContext";
import useItemPageMeta from "@/lib/hooks/useItemPageMeta";
import { useExhibitionSettings } from "@/lib/contexts/ExhibitionSettingsContext";
import { resolveEventPeriodId } from "@/lib/exhibitionSettings";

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
    awardsOnly?: boolean;
    children: ReactNode | ((props: { eventPeriodId?: string }) => ReactNode);
};

export default function ItemPageShell({
    title,
    categoryPath,
    includeCategories = false,
    includeEventPeriods = true,
    awardsOnly = false,
    children,
}: ItemPageShellProps) {
    const searchParams = useSearchParams();
    const { showAwards, defaultToLatestEventPeriod } = useExhibitionSettings();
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

    if (awardsOnly && !showAwards) {
        const query = searchParams.toString();
        redirect(query ? `/all?${query}` : "/all");
    }

    if (loading) {
        return <LoadingPage />;
    }

    if (!exhibition || (categoryPath && !category)) {
        return notFound();
    }

    const eventPeriodId = resolveEventPeriodId(
        searchParams.get("eventPeriodId"),
        defaultToLatestEventPeriod,
        allEventPeriods,
    );

    const resolvedTitle =
        typeof title === "function"
            ? title({ exhibition, category, allEventPeriods })
            : title;

    return (
        <ItemLookupsProvider value={{ getCategorySlug, getEventPeriod }}>
            <ListPageSection
                title={resolvedTitle}
                eventPeriods={allEventPeriods}
                eventPeriodId={eventPeriodId}
            >
                {typeof children === "function"
                    ? children({ eventPeriodId })
                    : children}
            </ListPageSection>
        </ItemLookupsProvider>
    );
}
