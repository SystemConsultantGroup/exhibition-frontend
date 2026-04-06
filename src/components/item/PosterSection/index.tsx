"use client";

import { KeyboardEvent, useEffect, useState } from "react";
import Image from "next/image";
import { DownloadIcon } from "@/components/common/Icons";
import { getMediaUrl } from "@/lib/api";
import styles from "@/styles/item/Detail/index.module.css";

type PosterSectionProps = {
    posterMediaId?: string;
    title: string;
};

export default function PosterSection({
    posterMediaId,
    title,
}: PosterSectionProps) {
    const [isZoomOpen, setIsZoomOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const posterUrl = posterMediaId ? getMediaUrl(posterMediaId) : undefined;

    useEffect(() => {
        if (!isZoomOpen) return;

        const originalOverflow = document.body.style.overflow;
        const handleKeyDown = (event: globalThis.KeyboardEvent) => {
            if (event.key === "Escape") setIsZoomOpen(false);
        };

        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", handleKeyDown);

        return () => {
            document.body.style.overflow = originalOverflow;
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [isZoomOpen]);

    const handleSave = async () => {
        if (!posterUrl || isSaving) return;

        setIsSaving(true);
        try {
            const response = await fetch(posterUrl);
            if (!response.ok) throw new Error("Failed to fetch poster");

            const blob = await response.blob();
            const blobUrl = window.URL.createObjectURL(blob);
            const link = document.createElement("a");
            const safeTitle = title.replace(/[^a-zA-Z0-9ㄱ-ㅎ가-힣_-]/g, "_");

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
            setIsSaving(false);
        }
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
        if (!posterUrl) return;
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setIsZoomOpen(true);
        }
    };

    return (
        <>
            <h3 className={styles.sectionTitle}>포스터</h3>
            <div className={styles.posterWrapper}>
                {posterUrl ? (
                    <>
                        <button
                            type="button"
                            className={styles.posterSaveIconButton}
                            onClick={handleSave}
                            disabled={isSaving}
                            title="포스터 저장"
                            aria-label="포스터 저장"
                        >
                            <DownloadIcon />
                        </button>
                        <button
                            type="button"
                            className={styles.posterButton}
                            onClick={() => setIsZoomOpen(true)}
                            onKeyDown={handleKeyDown}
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
                    <div className={styles.noPoster}>포스터가 없습니다</div>
                )}
            </div>

            {posterUrl && isZoomOpen && (
                <div
                    className={styles.posterModal}
                    role="dialog"
                    aria-modal="true"
                    aria-label="포스터 확대 보기"
                    onClick={() => setIsZoomOpen(false)}
                >
                    <button
                        type="button"
                        className={styles.posterModalClose}
                        onClick={() => setIsZoomOpen(false)}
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
        </>
    );
}
