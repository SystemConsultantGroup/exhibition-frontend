"use client";

import useItemQueryParams from "@/lib/hooks/useItemQueryParams";
import ItemPageShell from "@/components/item/ItemPageShell";
import InfiniteItemCardGrid from "@/components/item/InfiniteItemCardGrid";

export default function BestPage() {
    const { sort } = useItemQueryParams();

    return (
        <ItemPageShell title="우수작" includeCategories={true} awardsOnly>
            {({ eventPeriodId }) => (
                <InfiniteItemCardGrid
                    eventPeriodId={eventPeriodId}
                    sort={sort}
                    emptyMessage="우수작이 없습니다."
                    awarded={true}
                />
            )}
        </ItemPageShell>
    );
}
