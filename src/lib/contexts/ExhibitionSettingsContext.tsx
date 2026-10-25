"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Exhibition } from "@/types";
import { getExhibitionSettings } from "@/lib/exhibitionSettings";

const ExhibitionSettingsContext = createContext(getExhibitionSettings());

export function ExhibitionSettingsProvider({
    exhibition,
    children,
}: {
    exhibition?: Exhibition | null;
    children: ReactNode;
}) {
    return (
        <ExhibitionSettingsContext.Provider
            value={getExhibitionSettings(exhibition)}
        >
            {children}
        </ExhibitionSettingsContext.Provider>
    );
}

export function useExhibitionSettings() {
    return useContext(ExhibitionSettingsContext);
}
