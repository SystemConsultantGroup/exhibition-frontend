import Link from "next/link";
import { getExhibitions, getBoards } from "@/lib/api";
import { notFound } from "next/navigation";
import styles from "@/styles/page/Notice/index.module.css";
import ListPageSection from "@/components/common/ListPageSection";

export default async function NoticeListPage() {
    const { items: exhibitions } = await getExhibitions();
    const exhibition = exhibitions[0];

    if (!exhibition) {
        return notFound();
    }

    const { items: notices } = await getBoards();

    return (
        <ListPageSection title="공지사항" headingTag="h1" controls={false}>
            <ul className={styles.noticeList}>
                {notices.map((notice) => (
                    <li key={notice.id} className={styles.noticeItem}>
                        <Link
                            href={`/notice/${notice.id}`}
                            className={styles.noticeLink}
                        >
                            <span className={styles.noticeTitle}>
                                {notice.title}
                            </span>
                            <span className={styles.noticeDate}>
                                {new Date(
                                    notice.createdAt,
                                ).toLocaleDateString()}
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </ListPageSection>
    );
}
