"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { getMediaUrl } from "@/lib/api";
import type { Exhibition } from "@/types";
import styles from "@/styles/common/ExhibitionPopup/index.module.css";

const HIDE_DAYS = 7;
const subscribe = () => () => {};
const getServerSnapshot = () => true;

export default function ExhibitionPopup({
    exhibition,
}: {
    exhibition?: Exhibition;
}) {
    const popupUrl =
        exhibition?.popupEnabled && exhibition?.popupImageMediaId
            ? getMediaUrl(exhibition.popupImageMediaId)
            : undefined;
    const [isOpen, setIsOpen] = useState(true);
    // 이미지 비율로 모달 크기 결정 (로드 전 기본 4:5)
    const [aspect, setAspect] = useState<number | null>(null);
    const notExpired = useSyncExternalStore(
        subscribe,
        () => {
            if (typeof window === "undefined") return true;
            const expired =
                window.localStorage.getItem(
                    `popup-hide-${exhibition?.id ?? ""}`,
                ) ?? "";
            return !expired || Date.now() >= Number(expired);
        },
        getServerSnapshot,
    );

    useEffect(() => {
        if (!popupUrl || !isOpen || !notExpired) return;

        const originalOverflow = document.body.style.overflow;
        const handleKeyDown = (event: globalThis.KeyboardEvent) => {
            if (event.key === "Escape") setIsOpen(false);
        };

        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", handleKeyDown);

        return () => {
            document.body.style.overflow = originalOverflow;
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [popupUrl, isOpen, notExpired]);

    if (!popupUrl || !isOpen || !notExpired) return null;

    const hideForAWeek = () => {
        if (exhibition?.id) {
            window.localStorage.setItem(
                `popup-hide-${exhibition.id}`,
                String(Date.now() + HIDE_DAYS * 24 * 60 * 60 * 1000),
            );
        }
        setIsOpen(false);
    };

    return (
        <div
            className={styles.overlay}
            role="dialog"
            aria-modal="true"
            aria-label="팝업"
            onClick={() => setIsOpen(false)}
        >
            <div
                className={styles.card}
                style={{ "--aspect": aspect ?? 0.8 } as React.CSSProperties}
                onClick={(event) => event.stopPropagation()}
            >
                <div className={styles.imageWrapper}>
                    <a
                        href={exhibition?.popupUrl || undefined}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="팝업 상세 보기"
                        className={styles.imageLink}
                    >
                        <Image
                            src={popupUrl}
                            alt="팝업 이미지"
                            fill
                            className={styles.image}
                            sizes="(max-width: 768px) 90vw, 420px"
                            priority
                            onLoad={(event) => {
                                const { naturalWidth, naturalHeight } =
                                    event.currentTarget;
                                if (naturalWidth > 0 && naturalHeight > 0) {
                                    setAspect(naturalWidth / naturalHeight);
                                }
                            }}
                        />
                    </a>
                    <button
                        type="button"
                        className={styles.closeIcon}
                        onClick={() => setIsOpen(false)}
                        aria-label="팝업 닫기"
                    >
                        ✕
                    </button>
                </div>
                <div className={styles.actions}>
                    <button
                        type="button"
                        className={styles.hideButton}
                        onClick={hideForAWeek}
                    >
                        1주일간 다시 보지 않기
                    </button>
                    <button
                        type="button"
                        className={styles.closeButton}
                        onClick={() => setIsOpen(false)}
                    >
                        닫기
                    </button>
                </div>
            </div>
        </div>
    );
}
