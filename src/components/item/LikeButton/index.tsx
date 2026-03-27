"use client";

import { useState, useEffect } from "react";
import { likeItem, unlikeItem } from "@/lib/api";
import { HeartIcon, FilledHeartIcon } from "@/components/common/Icons";
import styles from "@/styles/item/Detail/index.module.css";

interface LikeButtonProps {
    itemId: string;
    initialLikes: number;
    initialIsLiked: boolean;
}

export default function LikeButton({
    itemId,
    initialLikes,
    initialIsLiked,
}: LikeButtonProps) {
    const [likes, setLikes] = useState(initialLikes);
    const [isLike, setIsLiked] = useState(initialIsLiked);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setIsLiked(initialIsLiked);
        setLikes(initialLikes);
    }, [initialIsLiked, initialLikes]);

    const handleLike = async () => {
        if (loading) return;

        const token = localStorage.getItem("accessToken");
        if (!token) {
            setError("로그인이 필요합니다.");
            return;
        }

        setLoading(true);
        setError(null);

        try {
            if (isLike) {
                await unlikeItem(itemId, token);
                setLikes((prev) => prev - 1);
                setIsLiked(false);
            } else {
                await likeItem(itemId, token);
                setLikes((prev) => prev + 1);
                setIsLiked(true);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : "An error occurred.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.likeContainer}>
            <p
                className={`${styles.error} ${!error ? styles.errorHidden : ""}`}
                aria-live="polite"
            >
                {error || "로그인이 필요합니다."}
            </p>
            <button
                onClick={handleLike}
                disabled={loading}
                className={`${styles.likeButton} ${isLike ? styles.liked : ""}`}
            >
                {isLike ? <FilledHeartIcon /> : <HeartIcon />}
            </button>
            <span>{likes}</span>
        </div>
    );
}
