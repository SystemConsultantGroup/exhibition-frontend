"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { EventPeriod } from "@/types";
import styles from "@/styles/filter/Filter/index.module.css";

interface FilterControlsProps {
    eventPeriods: EventPeriod[];
}

export default function FilterControls({ eventPeriods }: FilterControlsProps) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const currentEventPeriodId = searchParams.get("eventPeriodId") || "ALL";

    const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newEventPeriodId = e.target.value;
        const params = new URLSearchParams(searchParams);
        if (newEventPeriodId === "ALL") {
            params.delete("eventPeriodId");
        } else {
            params.set("eventPeriodId", newEventPeriodId);
        }
        router.push(`${pathname}?${params.toString()}`);
    };

    return (
        <select
            value={currentEventPeriodId}
            onChange={handleFilterChange}
            className={styles.select}
        >
            <option value="ALL">발표 연도/학기</option>
            {eventPeriods.map((ep) => (
                <option key={ep.id} value={ep.id}>
                    {ep.name}
                </option>
            ))}
        </select>
    );
}
