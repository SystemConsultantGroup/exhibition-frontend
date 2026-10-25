import type { EventPeriod, Exhibition } from "@/types";

export function getExhibitionSettings(exhibition?: Exhibition | null) {
    return {
        showAwards: exhibition?.showAwards ?? true,
        defaultToLatestEventPeriod:
            exhibition?.defaultToLatestEventPeriod ?? false,
    };
}

// The API returns event periods in creation-date descending order.
export function getLatestEventPeriodId(eventPeriods: EventPeriod[]) {
    return eventPeriods[0]?.id;
}

export function resolveEventPeriodId(
    requestedEventPeriodId: string | null,
    defaultToLatestEventPeriod: boolean,
    eventPeriods: EventPeriod[],
): string | undefined {
    if (requestedEventPeriodId === "ALL") {
        return undefined;
    }

    if (requestedEventPeriodId) {
        return requestedEventPeriodId;
    }

    return defaultToLatestEventPeriod
        ? getLatestEventPeriodId(eventPeriods)
        : undefined;
}
