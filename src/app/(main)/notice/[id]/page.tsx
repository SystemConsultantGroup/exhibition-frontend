import { getBoard } from "@/lib/api";
import { notFound } from "next/navigation";
import Link from "next/link";
import styles from "@/styles/page/Notice/index.module.css";

export default async function NoticeDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const notice = await getBoard(id);

    if (!notice) {
        return notFound();
    }

    return (
        <div className={`container ${styles.detailContainer}`}>
            <header className={styles.header}>
                <div className={styles.metaRow}>
                    <span className={styles.category}>공지사항</span>
                    <Link href="/notice" className={styles.listButton}>
                        목록으로
                    </Link>
                </div>
                <h1 className={styles.title}>{notice.title}</h1>
                <div className={styles.metaRow}>
                    <div className={styles.dateMeta}>
                        <span>
                            작성일:{" "}
                            {new Date(notice.createdAt).toLocaleDateString()}
                        </span>
                        {notice.updatedAt !== notice.createdAt && (
                            <span>
                                &nbsp;· 수정일:{" "}
                                {new Date(
                                    notice.updatedAt,
                                ).toLocaleDateString()}
                            </span>
                        )}
                    </div>
                </div>
            </header>
            <section className={styles.contentSection}>
                <div
                    className={styles.content}
                    dangerouslySetInnerHTML={{ __html: notice.content || "" }}
                />
            </section>
        </div>
    );
}
