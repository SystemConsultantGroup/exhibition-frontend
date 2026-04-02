import { getBoard } from "@/lib/api";
import { notFound } from "next/navigation";
import Link from "next/link";
import styles from "@/styles/page/Notice/index.module.css";
import NoticeContentFrame from "@/components/common/NoticeContentFrame";

function buildNoticeSrcDoc(rawHtml: string): string {
    const sanitizedHtml = rawHtml
        .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
        .replace(/<link\b[^>]*>/gi, "");

    return `<!doctype html>
<html lang="ko">
<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
        html, body {
            margin: 0;
            padding: 0;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
            line-height: 1.8;
            color: #333;
            word-break: break-word;
        }

        img, video, table, iframe {
            max-width: 100%;
        }
    </style>
</head>
<body>
${sanitizedHtml}
</body>
</html>`;
}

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
                <NoticeContentFrame
                    title="공지사항 본문"
                    className={styles.contentFrame}
                    srcDoc={buildNoticeSrcDoc(notice.content || "")}
                />
            </section>
        </div>
    );
}
