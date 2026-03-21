"use client";

import { KeyboardEvent, useEffect, useState } from "react";
import LikeButton from "@/components/LikeButton";
import {
    getItem,
    getMediaUrl,
    getExhibitionBySlug,
    getEventPeriods,
} from "@/lib/api";
import { notFound, useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { DownloadIcon } from "@/components/Icons";
import styles from "@/styles/Detail.module.css";
import { EventPeriod, Exhibition, Item } from "@/types";
import LoadingPage from "@/components/LoadingPage";

export default function DetailPage() {
    const params = useParams();
    const { exhibition: exhibitionSlug, category, id } = params;

    const [item, setItem] = useState<Item | null>(null);
    const [exhibition, setExhibition] = useState<Exhibition | null>(null);
    const [eventPeriod, setEventPeriod] = useState<EventPeriod | null>(null);
    const [loading, setLoading] = useState(true);
    const [isPosterZoomOpen, setIsPosterZoomOpen] = useState(false);
    const [isSavingPoster, setIsSavingPoster] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [itemData, exhibitionData] = await Promise.all([
                    getItem(id as string),
                    getExhibitionBySlug(exhibitionSlug as string),
                ]);

                if (!itemData || !exhibitionData) {
                    return notFound();
                }

                const eventPeriodsResponse = await getEventPeriods(
                    exhibitionData.id,
                );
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
    }, [id, exhibitionSlug, category]);

    useEffect(() => {
        if (!isPosterZoomOpen) {
            return;
        }

        const originalOverflow = document.body.style.overflow;
        const handleKeyDown = (event: globalThis.KeyboardEvent) => {
            if (event.key === "Escape") {
                setIsPosterZoomOpen(false);
            }
        };

        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", handleKeyDown);

        return () => {
            document.body.style.overflow = originalOverflow;
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [isPosterZoomOpen]);

    if (loading) {
        return <LoadingPage />;
    }

    if (!item || !exhibition) {
        return notFound();
    }

    const categoryName = decodeURIComponent(category as string);
    const posterUrl = item.posterMediaId
        ? getMediaUrl(item.posterMediaId)
        : undefined;

    const handlePosterSave = async () => {
        if (!posterUrl || isSavingPoster) {
            return;
        }

        setIsSavingPoster(true);

        try {
            const response = await fetch(posterUrl);

            if (!response.ok) {
                throw new Error("Failed to fetch poster");
            }

            const blob = await response.blob();
            const blobUrl = window.URL.createObjectURL(blob);
            const link = document.createElement("a");
            const safeTitle = item.title.replace(
                /[^a-zA-Z0-9ㄱ-ㅎ가-힣_-]/g,
                "_",
            );

            link.href = blobUrl;
            link.download = `${safeTitle || "poster"}.jpg`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(blobUrl);
        } catch (error) {
            console.error("Failed to save poster:", error);
            window.open(posterUrl, "_blank", "noopener,noreferrer");
        } finally {
            setIsSavingPoster(false);
        }
    };

    const handlePosterKeyDown = (event: KeyboardEvent<HTMLElement>) => {
        if (!posterUrl) {
            return;
        }

        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setIsPosterZoomOpen(true);
        }
    };

    return (
        <div className={`container ${styles.detailContainer}`}>
            <header className={styles.header}>
                <div className={styles.metaRow}>
                    <div className={styles.meta}>
                        <span className={styles.category}>
                            <Link
                                href={`/${exhibitionSlug}/${encodeURIComponent(
                                    category as string,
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
                        initialIsLiked={item.isLike}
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
                        {posterUrl ? (
                            <>
                                <button
                                    type="button"
                                    className={styles.posterSaveIconButton}
                                    onClick={handlePosterSave}
                                    disabled={isSavingPoster}
                                    title="포스터 저장"
                                    aria-label="포스터 저장"
                                >
                                    <DownloadIcon />
                                </button>
                                <button
                                    type="button"
                                    className={styles.posterButton}
                                    onClick={() => setIsPosterZoomOpen(true)}
                                    onKeyDown={handlePosterKeyDown}
                                    aria-label="포스터 확대 보기"
                                >
                                    <Image
                                        src={posterUrl}
                                        alt="Poster"
                                        className={styles.posterImage}
                                        fill
                                        sizes="(max-width: 768px) 100vw, 50vw"
                                        quality={80}
                                        priority
                                    />
                                    <span className={styles.posterHint}>
                                        눌러서 확대
                                    </span>
                                </button>
                            </>
                        ) : (
                            <div className={styles.noPoster}>
                                포스터가 없습니다
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {posterUrl && isPosterZoomOpen && (
                <div
                    className={styles.posterModal}
                    role="dialog"
                    aria-modal="true"
                    aria-label="포스터 확대 보기"
                    onClick={() => setIsPosterZoomOpen(false)}
                >
                    <button
                        type="button"
                        className={styles.posterModalClose}
                        onClick={() => setIsPosterZoomOpen(false)}
                        aria-label="포스터 확대 닫기"
                    >
                        닫기
                    </button>
                    <div
                        className={styles.posterModalContent}
                        onClick={(event) => event.stopPropagation()}
                    >
                        <Image
                            src={posterUrl}
                            alt="Poster enlarged"
                            fill
                            className={styles.posterModalImage}
                            sizes="90vw"
                            quality={90}
                            priority
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
