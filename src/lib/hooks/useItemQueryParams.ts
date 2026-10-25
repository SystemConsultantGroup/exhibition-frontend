"use client";

import { useMemo } from "react";
import { useSearchParams } from "next/navigation";

type UseItemQueryParamsOptions = {
    includeSearchQuery?: boolean;
};

type UseItemQueryParamsResult = {
    eventPeriodId?: string;
    sort?: string;
    searchQuery: string;
};

export default function useItemQueryParams({
    includeSearchQuery = false,
}: UseItemQueryParamsOptions = {}): UseItemQueryParamsResult {
    const searchParams = useSearchParams();

    return useMemo(() => {
        const requestedEventPeriodId = searchParams.get("eventPeriodId");
        const eventPeriodId =
            requestedEventPeriodId && requestedEventPeriodId !== "ALL"
                ? requestedEventPeriodId
                : undefined;
        const sort = searchParams.get("sort") || undefined;
        const searchQuery = includeSearchQuery
            ? searchParams.get("q") || ""
            : "";

        return {
            eventPeriodId,
            sort,
            searchQuery,
        };
    }, [includeSearchQuery, searchParams]);
}
