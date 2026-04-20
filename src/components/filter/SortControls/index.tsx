"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import styles from "@/styles/filter/Filter/index.module.css";

interface SortControlsProps {
    showSortOptions?: boolean;
}

export default function SortControls({
    showSortOptions = true,
}: SortControlsProps) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const currentSort = searchParams.get("sort") || "createdAt,desc";

    const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newSort = e.target.value;
        const params = new URLSearchParams(searchParams);
        params.set("sort", newSort);
        router.push(`${pathname}?${params.toString()}`);
    };

    const sortOptions = [
        { value: "createdAt,desc", label: "최신 발표순" },
        { value: "createdAt,asc", label: "오래된 발표순" },
    ];

    return (
        <>
            {showSortOptions && (
                <select
                    value={currentSort}
                    onChange={handleSortChange}
                    className={styles.select}
                >
                    {sortOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                            {opt.label}
                        </option>
                    ))}
                </select>
            )}
        </>
    );
}
