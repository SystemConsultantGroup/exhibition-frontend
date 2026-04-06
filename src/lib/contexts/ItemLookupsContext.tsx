"use client";

import { createContext, useContext } from "react";
import { EventPeriod } from "@/types";

type ItemLookups = {
    getCategorySlug: (id: string) => string | undefined;
    getEventPeriod: (id: string) => EventPeriod | undefined;
};

const noop = () => undefined;

const ItemLookupsContext = createContext<ItemLookups>({
    getCategorySlug: noop,
    getEventPeriod: noop,
});

export const ItemLookupsProvider = ItemLookupsContext.Provider;

export function useItemLookups(): ItemLookups {
    return useContext(ItemLookupsContext);
}
