import { getBoard } from "@/lib/api";
import { notFound } from "next/navigation";
import styles from "@/styles/Notice.module.css";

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
        <div className={`container ${styles.noticeDetailContainer}`}>
            <h1 className={styles.noticeTitle}>{notice.title}</h1>
            <div className={styles.noticeMeta}>
                <span>작성일: {new Date(notice.createdAt).toLocaleDateString()}</span>
            </div>
            <div
                className={styles.noticeContent}
                dangerouslySetInnerHTML={{ __html: notice.content || "" }}
            />
        </div>
    );
}
