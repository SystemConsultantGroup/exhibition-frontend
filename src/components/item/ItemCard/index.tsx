"use client";

import Link from "next/link";
import Image from "next/image";
import styles from "@/styles/item/Exhibition/index.module.css";
import { Item, EventPeriod } from "@/types";
import { getMediaUrl } from "@/lib/api";
import { useExhibitionSettings } from "@/lib/contexts/ExhibitionSettingsContext";
import {
    HeartIcon,
    FilledHeartIcon,
    CrownIcon,
} from "@/components/common/Icons";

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
    const { showAwards } = useExhibitionSettings();
    const thumbnailUrl = item.thumbnailMediaId
        ? getMediaUrl(item.thumbnailMediaId)
        : undefined;

    return (
        <Link href={href} className={styles.card}>
            <div className={styles.thumbnail}>
                {thumbnailUrl ? (
                    <Image
                        src={thumbnailUrl}
                        alt={item.title}
                        className={styles.itemImage}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        quality={75}
                        decoding="async"
                    />
                ) : (
                    <div className={styles.placeholder}>No Image</div>
                )}
            </div>
            <div className={styles.cardInfo}>
                <div className={styles.cardTitle}>
                    {showAwards && item.awarded && (
                        <span className={styles.crownIcon}>
                            <CrownIcon size={18} />
                        </span>
                    )}
                    {item.title}
                </div>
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
