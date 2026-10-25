"use client";

import { useEffect, useState } from "react";
import LikeButton from "@/components/item/LikeButton";
import {
    getItem,
    getMediaUrl,
    getExhibitions,
    getEventPeriods,
} from "@/lib/api";
import { notFound, useParams } from "next/navigation";
import Link from "next/link";
import styles from "@/styles/item/Detail/index.module.css";
import headerStyles from "@/styles/common/DetailHeader/index.module.css";
import { EventPeriod, Exhibition, Item } from "@/types";
import LoadingPage from "@/components/common/LoadingPage";
import DetailPageHeader from "@/components/common/DetailPageHeader";
import PosterSection from "@/components/item/PosterSection";
import ParticipantNames from "@/components/common/ParticipantNames";
import { CrownIcon } from "@/components/common/Icons";
import { getCategoryBySlug } from "@/lib/api";
import { Category } from "@/types";
import { useExhibitionSettings } from "@/lib/contexts/ExhibitionSettingsContext";

export default function DetailPage() {
    const { showAwards } = useExhibitionSettings();
    const params = useParams();
    const { category, id } = params;

    const [item, setItem] = useState<Item | null>(null);
    const [exhibition, setExhibition] = useState<Exhibition | null>(null);
    const [eventPeriod, setEventPeriod] = useState<EventPeriod | null>(null);
    const [categoryInfo, setCategoryInfo] = useState<Category | undefined>(
        undefined,
    );
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [itemData, exhibitionsResponse, categoryData] =
                    await Promise.all([
                        getItem(id as string),
                        getExhibitions(),
                        getCategoryBySlug(category as string),
                    ]);
                setCategoryInfo(categoryData);
                const exhibitionData = exhibitionsResponse.items[0];

                if (!itemData || !exhibitionData) {
                    return notFound();
                }

                const eventPeriodsResponse = await getEventPeriods();
                const currentEventPeriod = eventPeriodsResponse.items.find(
                    (ep: EventPeriod) => ep.id === itemData.eventPeriodId,
                );

                setItem(itemData);
                setExhibition(exhibitionData);
                setEventPeriod(currentEventPeriod || null);

                // Fetch item data again with token to get correct like status
                const token = localStorage.getItem("accessToken");
                if (token) {
                    const itemWithLikeStatus = await getItem(
                        id as string,
                        token,
                    );
                    setItem(itemWithLikeStatus);
                }
            } catch (error) {
                console.error("Failed to fetch data:", error);
                return notFound();
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id, category]);

    if (loading) {
        return <LoadingPage />;
    }

    if (!item || !exhibition) {
        return notFound();
    }

    const categorySlug = category as string;

    return (
        <div className={`container ${headerStyles.detailContainer}`}>
            <DetailPageHeader
                category={
                    <>
                        <Link
                            href={`/${categorySlug}`}
                            className={headerStyles.clickableMeta}
                        >
                            {categoryInfo?.name ?? categorySlug}
                        </Link>
                        {eventPeriod && (
                            <>
                                <span className={headerStyles.separator}>
                                    |
                                </span>
                                <span>{eventPeriod.name}</span>
                            </>
                        )}
                    </>
                }
                backHref={`/${categorySlug}`}
                title={
                    <>
                        {showAwards && item.awarded && (
                            <span className={headerStyles.crownIcon}>
                                <CrownIcon size={24} />
                            </span>
                        )}
                        {item.title}
                    </>
                }
                meta={
                    <>
                        <ParticipantNames
                            names={item.participantNames}
                            emails={item.participantEmails}
                        />
                        {item.advisorNames && (
                            <>
                                <span className={headerStyles.separator}>
                                    |
                                </span>
                                <span>지도교수: {item.advisorNames}</span>
                            </>
                        )}
                    </>
                }
                action={
                    <LikeButton
                        itemId={item.id}
                        initialLikes={item.likes}
                        initialIsLiked={item.isLike}
                    />
                }
            />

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
                    <PosterSection
                        posterMediaId={item.posterMediaId}
                        title={item.title}
                    />
                </div>
            </div>
        </div>
    );
}
