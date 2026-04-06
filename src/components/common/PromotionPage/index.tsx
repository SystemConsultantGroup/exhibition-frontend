"use client";

import styles from "@/styles/common/PromotionPage/index.module.css";

interface PromotionPageProps {
    onRetry?: () => void;
}

export default function PromotionPage({ onRetry }: PromotionPageProps) {
    const handleRetry = () => {
        if (onRetry) {
            onRetry();
        } else {
            window.location.reload();
        }
    };

    return (
        <div className={styles.page}>
            <div className={styles.inner}>
                <span className={styles.badge}>서비스 점검 중</span>
                <h1 className={styles.title}>잠시 후 다시 만나요</h1>
                <p className={styles.subtitle}>
                    현재 서버 점검 또는 일시적인 네트워크 문제로
                    <br />
                    서비스를 이용할 수 없습니다.
                    <br />
                    불편을 드려 죄송합니다.
                </p>
                <button onClick={handleRetry} className={styles.retryButton}>
                    다시 시도
                </button>
            </div>
        </div>
    );
}
