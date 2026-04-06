import { Category, EventPeriod } from "@/types";

export function createCategorySlugLookup(
    categories: Category[],
): (id: string) => string | undefined {
    const map: Record<string, string> = {};
    for (const c of categories) {
        map[c.id] = c.slug;
    }
    return (id: string) => map[id];
}

export function createEventPeriodLookup(
    eventPeriods: EventPeriod[],
): (id: string) => EventPeriod | undefined {
    const map: Record<string, EventPeriod> = {};
    for (const ep of eventPeriods) {
        map[ep.id] = ep;
    }
    return (id: string) => map[id];
}
