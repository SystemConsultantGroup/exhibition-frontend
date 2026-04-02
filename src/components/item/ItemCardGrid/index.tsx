import ItemCard from "@/components/item/ItemCard";
import styles from "@/styles/item/Exhibition/index.module.css";
import { EventPeriod, Item } from "@/types";

type ItemCardGridProps = {
    items: Item[];
    getHref: (item: Item) => string;
    eventPeriodMap?: Record<string, EventPeriod>;
};

export default function ItemCardGrid({
    items,
    getHref,
    eventPeriodMap,
}: ItemCardGridProps) {
    return (
        <div className={styles.grid}>
            {items.map((item) => {
                const eventPeriod = item.eventPeriodId
                    ? eventPeriodMap?.[item.eventPeriodId]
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
