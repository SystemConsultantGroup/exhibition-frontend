import Link from "next/link";
import { getExhibitionBySlug, getBoards } from "@/lib/api";
import { notFound } from "next/navigation";
import styles from "@/styles/Notice.module.css";

export default async function NoticeListPage({
    params,
}: {
    params: Promise<{ exhibition: string }>;
}) {
    const { exhibition: exhibitionSlug } = await params;
    const exhibition = await getExhibitionBySlug(exhibitionSlug);

    if (!exhibition) {
        return notFound();
    }

    const { items: notices } = await getBoards(exhibition.id);

    return (
        <div className={`container ${styles.noticeContainer}`}>
            <h1 className={styles.pageTitle}>공지사항</h1>
            <ul className={styles.noticeList}>
                {notices.map((notice) => (
                    <li key={notice.id} className={styles.noticeItem}>
                        <Link
                            href={`/${exhibitionSlug}/notice/${notice.id}`}
                            className={styles.noticeLink}
                        >
                            <span className={styles.noticeTitle}>
                                {notice.title}
                            </span>
                            <span className={styles.noticeDate}>
                                {new Date(notice.createdAt).toLocaleDateString()}
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}
