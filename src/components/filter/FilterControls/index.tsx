"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { EventPeriod } from "@/types";
import styles from "@/styles/filter/Filter/index.module.css";

interface FilterControlsProps {
    eventPeriods: EventPeriod[];
    eventPeriodId?: string;
}

export default function FilterControls({
    eventPeriods,
    eventPeriodId,
}: FilterControlsProps) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const currentEventPeriodId = eventPeriodId || "ALL";

    const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newEventPeriodId = e.target.value;
        const params = new URLSearchParams(searchParams);
        // Keep an explicit ALL selection distinct from an initial visit.
        params.set("eventPeriodId", newEventPeriodId);
        router.push(`${pathname}?${params.toString()}`);
    };

    return (
        <select
            value={currentEventPeriodId}
            onChange={handleFilterChange}
            className={styles.select}
        >
            <option value="ALL">전체 발표 연도/학기</option>
            {eventPeriods.map((ep) => (
                <option key={ep.id} value={ep.id}>
                    {ep.name}
                </option>
            ))}
        </select>
    );
}
