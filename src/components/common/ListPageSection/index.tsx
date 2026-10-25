"use client";

import { ElementType, ReactNode } from "react";
import styles from "@/styles/item/Exhibition/index.module.css";
import FilterControls from "@/components/filter/FilterControls";
import SortControls from "@/components/filter/SortControls";
import { EventPeriod } from "@/types";

type ListPageSectionProps = {
    title: ReactNode;
    children: ReactNode;
    controls?: boolean;
    eventPeriods?: EventPeriod[];
    eventPeriodId?: string;
    headingTag?: "h1" | "h2";
};

export default function ListPageSection({
    title,
    children,
    controls = true,
    eventPeriods = [],
    eventPeriodId,
    headingTag = "h2",
}: ListPageSectionProps) {
    const HeadingTag = headingTag as ElementType;

    return (
        <div className="container">
            <section className={styles.mainSection}>
                <div className={styles.titleContainer}>
                    <HeadingTag className={styles.sectionTitle}>
                        {title}
                    </HeadingTag>
                    {controls ? (
                        <div className={styles.controlsGroup}>
                            <FilterControls
                                eventPeriods={eventPeriods}
                                eventPeriodId={eventPeriodId}
                            />
                            <SortControls />
                        </div>
                    ) : null}
                </div>
                {children}
            </section>
        </div>
    );
}
