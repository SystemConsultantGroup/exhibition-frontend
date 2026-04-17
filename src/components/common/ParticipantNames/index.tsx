"use client";

import { useState } from "react";
import styles from "@/styles/common/DetailHeader/index.module.css";

type ParticipantNamesProps = {
    names: string;
    emails: string;
};

export default function ParticipantNames({
    names,
    emails,
}: ParticipantNamesProps) {
    const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

    const nameList = (names ?? "")
        .replace("^,", "")
        .split(",")
        .map((n) => n.trim())
        .filter(Boolean);
    const emailList = (emails ?? "")
        .split(",")
        .map((e) => e.trim())
        .filter(Boolean);

    const handleCopy = async (email: string, index: number) => {
        try {
            await navigator.clipboard.writeText(email);
            setCopiedIndex(index);
            setTimeout(() => setCopiedIndex(null), 1500);
        } catch {
            // fallback ignored
        }
    };

    return (
        <span className={styles.participantList}>
            {nameList.map((name, i) => {
                const email = emailList[i];
                if (!email) {
                    return (
                        <span key={i}>
                            {i > 0 && ", "}
                            {name}
                        </span>
                    );
                }
                return (
                    <span
                        key={i}
                        className={styles.participantName}
                        onMouseEnter={() => setHoveredIndex(i)}
                        onMouseLeave={() => setHoveredIndex(null)}
                        onClick={() => handleCopy(email, i)}
                    >
                        {i > 0 && ", "}
                        {name}
                        {(hoveredIndex === i || copiedIndex === i) && (
                            <span className={styles.tooltip}>
                                {copiedIndex === i ? "복사됨!" : email}
                            </span>
                        )}
                    </span>
                );
            })}
        </span>
    );
}
