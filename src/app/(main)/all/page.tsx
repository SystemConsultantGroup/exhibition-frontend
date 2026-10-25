"use client";

import InfiniteItemCardGrid from "@/components/item/InfiniteItemCardGrid";
import useItemQueryParams from "@/lib/hooks/useItemQueryParams";
import ItemPageShell from "@/components/item/ItemPageShell";

export default function AllItemsPage() {
    const { sort } = useItemQueryParams();

    return (
        <ItemPageShell title="전체 작품" includeCategories={true}>
            {({ eventPeriodId }) => (
                <InfiniteItemCardGrid
                    eventPeriodId={eventPeriodId}
                    sort={sort}
                    emptyMessage="작품이 없습니다."
                />
            )}
        </ItemPageShell>
    );
}
