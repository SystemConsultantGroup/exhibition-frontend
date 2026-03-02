"use client";

import { useState, useEffect } from "react";
import { likeItem, unlikeItem } from "@/lib/api";
import { HeartIcon } from "./Icons";
import styles from "@/styles/Detail.module.css";

interface LikeButtonProps {
    itemId: string;
    initialLikes: number;
    initialIsLiked: boolean;
}

export default function LikeButton({ itemId, initialLikes, initialIsLiked }: LikeButtonProps) {
    const [likes, setLikes] = useState(initialLikes);
    const [isLiked, setIsLiked] = useState(initialIsLiked);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleLike = async () => {
        if (loading) return;

        const token = localStorage.getItem("accessToken");
        if (!token) {
            alert("로그인이 필요합니다.");
            return;
        }

        setLoading(true);
        setError(null);

        try {
            if (isLiked) {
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
            // Revert optimistic UI update on error
            if (isLiked) {
                setLikes((prev) => prev + 1);
            } else {
                setLikes((prev) => prev - 1);
            }
            setIsLiked((prev) => !prev);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.likeContainer}>
            <button
                onClick={handleLike}
                disabled={loading}
                className={`${styles.likeButton} ${isLiked ? styles.liked : ""}`}
            >
                <HeartIcon />
            </button>
            <span>{likes}</span>
            {error && <p className={styles.error}>{error}</p>}
        </div>
    );
}
