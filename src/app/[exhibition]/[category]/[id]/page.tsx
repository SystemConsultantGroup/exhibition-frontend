import LikeButton from "@/components/LikeButton";
import {
    getItem,
    getMediaUrl,
    getExhibitionBySlug,
    getEventPeriods,
} from "@/lib/api";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import styles from "@/styles/Detail.module.css";
import { EventPeriod, Exhibition, Item } from "@/types";

export default async function DetailPage({
    params,
}: {
    params: Promise<{ exhibition: string; category: string; id: string }>;
}) {
    const { exhibition: exhibitionSlug, category, id } = await params;
    let item: Item;
    let exhibition: Exhibition | undefined;

    try {
        [item, exhibition] = await Promise.all([
            getItem(id),
            getExhibitionBySlug(exhibitionSlug),
        ]);
    } catch {
        return notFound();
    }

    if (!item || !exhibition) {
        return notFound();
    }

    const [eventPeriodsResponse] = await Promise.all([
        getEventPeriods(exhibition.id),
    ]);

    const eventPeriods = eventPeriodsResponse.items;
    const eventPeriod = eventPeriods.find(
        (ep: EventPeriod) => ep.id === item.eventPeriodId,
    );

    const categoryName = decodeURIComponent(category);

    return (
        <div className={`container ${styles.detailContainer}`}>
            <header className={styles.header}>
                <div className={styles.metaRow}>
                    <div className={styles.meta}>
                        <span className={styles.category}>
                            <Link
                                href={`/${exhibitionSlug}/${encodeURIComponent(
                                    category,
                                )}`}
                                className={styles.clickableMeta}
                            >
                                {categoryName}
                            </Link>
                        </span>
                        {eventPeriod && (
                            <>
                                <span className={styles.separator}>|</span>
                                <span>{eventPeriod.name}</span>
                            </>
                        )}
                    </div>
                    <Link
                        href={`/${exhibitionSlug}/${category}`}
                        className={styles.listButton}
                    >
                        목록으로
                    </Link>
                </div>
                <h1 className={styles.title}>{item.title}</h1>
                <div className={styles.metaRow}>
                    <div className={styles.meta}>
                        <span>{item.participantNames.replace("^,", "")}</span>
                        {item.advisorNames && (
                            <>
                                <span className={styles.separator}>|</span>
                                <span>지도교수: {item.advisorNames}</span>
                            </>
                        )}
                    </div>
                    <LikeButton
                        itemId={item.id}
                        initialLikes={item.likes}
                        initialIsLiked={item.isLike || false}
                    />
                </div>
            </header>

            <section className={styles.descriptionSection}>
                <h3 className={styles.sectionTitle}>상세 설명</h3>
                <div className={styles.description}>
                    {item.description || "설명이 없습니다."}
                </div>
            </section>

            <div className={styles.contentWrapper}>
                {item.presentationVideoMediaId && (
                    <div className={styles.leftColumn}>
                        <div className={styles.videoSection}>
                            <h3 className={styles.sectionTitle}>발표 영상</h3>
                            <video controls className={styles.videoPlayer}>
                                <source
                                    src={getMediaUrl(
                                        item.presentationVideoMediaId,
                                    )}
                                />
                                브라우저가 video 태그를 지원하지 않습니다.
                            </video>
                        </div>
                    </div>
                )}

                <div
                    className={
                        item.presentationVideoMediaId
                            ? styles.rightColumn
                            : styles.leftColumn
                    }
                >
                    <h3 className={styles.sectionTitle}>포스터</h3>
                    <div className={styles.posterWrapper}>
                        {item.posterMediaId ? (
                            <Image
                                src={getMediaUrl(item.posterMediaId) || ""}
                                alt="Poster"
                                className={styles.posterImage}
                                fill
                                sizes="100%"
                                loading="lazy"
                            />
                        ) : (
                            <div className={styles.noPoster}>
                                포스터가 없습니다
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
