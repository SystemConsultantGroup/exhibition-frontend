"use client";

import { useParams } from "next/navigation";
import useItemQueryParams from "@/lib/hooks/useItemQueryParams";
import ItemPageShell from "@/components/item/ItemPageShell";
import InfiniteItemCardGrid from "@/components/item/InfiniteItemCardGrid";

export default function CategoryPage() {
    const params = useParams();
    const categoryPath = params.category as string;
    const { eventPeriodId, sort } = useItemQueryParams();

    return (
        <ItemPageShell
            title={({ category }) => category?.name.toUpperCase() ?? ""}
            categoryPath={categoryPath}
        >
            <InfiniteItemCardGrid
                categorySlug={categoryPath}
                eventPeriodId={eventPeriodId}
                sort={sort}
                emptyMessage="작품이 없습니다."
            />
        </ItemPageShell>
    );
}
