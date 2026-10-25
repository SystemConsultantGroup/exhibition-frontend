"use client";

import { useState } from "react";
import InfiniteItemCardGrid from "@/components/item/InfiniteItemCardGrid";
import useItemQueryParams from "@/lib/hooks/useItemQueryParams";
import ItemPageShell from "@/components/item/ItemPageShell";

export default function SearchPage() {
    const { searchQuery, sort } = useItemQueryParams({
        includeSearchQuery: true,
    });

    const [total, setTotal] = useState(0);

    const title = searchQuery
        ? `'${searchQuery}' 검색 결과: ${total}건`
        : "작품 검색";

    return (
        <ItemPageShell title={title} includeCategories={true}>
            {({ eventPeriodId }) => (
                <InfiniteItemCardGrid
                    searchQuery={searchQuery}
                    eventPeriodId={eventPeriodId}
                    sort={sort}
                    skipFetch={!searchQuery}
                    emptyMessage={
                        searchQuery
                            ? "검색 결과가 없습니다."
                            : "상단의 검색창을 이용해 작품을 검색해 보세요."
                    }
                    onTotalChange={setTotal}
                />
            )}
        </ItemPageShell>
    );
}
