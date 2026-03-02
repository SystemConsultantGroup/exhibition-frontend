import Link from "next/link";
import Image from "next/image";
import styles from "@/styles/Exhibition.module.css";
import { Item, EventPeriod } from "@/types";
import { getMediaUrl } from "@/lib/api";
import { HeartIcon, FilledHeartIcon } from "./Icons";

interface ItemCardProps {
    item: Item;
    href: string;
    showAdvisor?: boolean;
    eventPeriod?: EventPeriod;
}

export default function ItemCard({
    item,
    href,
    showAdvisor = false,
    eventPeriod,
}: ItemCardProps) {
    return (
        <Link href={href} className={styles.card}>
            <div className={styles.thumbnail}>
                {item.thumbnailMediaId ? (
                    <Image
                        src={getMediaUrl(item.thumbnailMediaId) || ""}
                        alt={item.title}
                        className={styles.itemImage}
                        fill
                        sizes="100%"
                        loading="lazy"
                    />
                ) : (
                    <div className={styles.placeholder}>No Image</div>
                )}
            </div>
            <div className={styles.cardInfo}>
                <div className={styles.cardTitle}>{item.title}</div>
                <div className={styles.cardMeta}>
                    {item.participantNames.replace("^,", "")}
                    {showAdvisor && item.advisorNames && (
                        <>
                            <br />
                            <span className={styles.advisor}>
                                지도교수: {item.advisorNames}
                            </span>
                        </>
                    )}
                </div>
                {eventPeriod && (
                    <div className={styles.eventPeriod}>{eventPeriod.name}</div>
                )}
                <div className={styles.cardStats}>
                    {item.isLike ? <FilledHeartIcon /> : <HeartIcon />}
                    <span>{item.likes}</span>
                </div>
            </div>
        </Link>
    );
}
