import ItemCard from "@/components/item/ItemCard";
import styles from "@/styles/item/Exhibition/index.module.css";
import { Item } from "@/types";
import { useItemLookups } from "@/lib/contexts/ItemLookupsContext";

type ItemCardGridProps = {
    items: Item[];
    getHref: (item: Item) => string;
};

export default function ItemCardGrid({ items, getHref }: ItemCardGridProps) {
    const { getEventPeriod } = useItemLookups();

    return (
        <div className={styles.grid}>
            {items.map((item) => {
                const eventPeriod = item.eventPeriodId
                    ? getEventPeriod(item.eventPeriodId)
                    : undefined;

                return (
                    <ItemCard
                        key={item.id}
                        item={item}
                        href={getHref(item)}
                        showAdvisor={true}
                        eventPeriod={eventPeriod}
                    />
                );
            })}
        </div>
    );
}
