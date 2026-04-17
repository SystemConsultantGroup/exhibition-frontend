import { ReactNode } from "react";
import Link from "next/link";
import styles from "@/styles/common/DetailHeader/index.module.css";

type DetailPageHeaderProps = {
    category: ReactNode;
    backHref: string;
    title: ReactNode;
    meta?: ReactNode;
    action?: ReactNode;
};

export default function DetailPageHeader({
    category,
    backHref,
    title,
    meta,
    action,
}: DetailPageHeaderProps) {
    return (
        <header className={styles.header}>
            <div className={styles.metaRow}>
                <span className={styles.category}>{category}</span>
                <Link href={backHref} className={styles.listButton}>
                    목록으로
                </Link>
            </div>
            <h1 className={styles.title}>{title}</h1>
            {(meta || action) && (
                <div className={styles.metaRow}>
                    {meta && <div className={styles.meta}>{meta}</div>}
                    {action}
                </div>
            )}
        </header>
    );
}
