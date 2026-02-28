"use client";

import { useEffect, useState } from "react";
import styles from "@/styles/FloatingButtons.module.css";
import {
    MoonIcon,
    SunIcon,
    ArrowUpIcon,
    ArrowDownIcon,
    HomeIcon,
} from "@/components/Icons";
import { useParams } from "next/navigation";
import Link from "next/link";

export default function FloatingButtons() {
    const [theme, setTheme] = useState("dark");
    const params = useParams();
    const exhibitionSlug = params.exhibition;

    useEffect(() => {
        const current = document.documentElement.getAttribute("data-theme");
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setTheme(current || "dark");
    }, []);

    const toggleTheme = () => {
        const newTheme = theme === "light" ? "dark" : "light";
        setTheme(newTheme);
        localStorage.setItem("theme", newTheme);
        document.documentElement.setAttribute("data-theme", newTheme);
    };

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const scrollToBottom = () => {
        window.scrollTo({
            top: document.documentElement.scrollHeight,
            behavior: "smooth",
        });
    };

    return (
        <div className={styles.container}>
            <button
                onClick={toggleTheme}
                className={styles.button}
                aria-label="다크 모드 전환"
                title="다크 모드 전환"
            >
                {theme === "light" ? <MoonIcon /> : <SunIcon />}
            </button>
            <Link
                href={`/${exhibitionSlug || ""}`}
                className={styles.button}
                aria-label="홈으로 이동"
                title="홈으로 이동"
            >
                <HomeIcon />
            </Link>
            <button
                onClick={scrollToTop}
                className={styles.button}
                aria-label="위로 이동"
                title="위로 이동"
            >
                <ArrowUpIcon />
            </button>
            <button
                onClick={scrollToBottom}
                className={styles.button}
                aria-label="아래로 이동"
                title="아래로 이동"
            >
                <ArrowDownIcon />
            </button>
        </div>
    );
}
