import styles from "@/styles/Exhibition.module.css";
import {
    getExhibitionBySlug,
    getItems,
    getBoards,
    getCategories,
    getEventPeriods,
} from "@/lib/api";
import { getMediaUrl } from "@/lib/api";
import { notFound } from "next/navigation";
import Link from "next/link";
import RecentWorks from "@/components/RecentWorks";

export default async function ExhibitionMainPage({
    params,
}: {
    params: Promise<{ exhibition: string }>;
}) {
    const { exhibition: exhibitionSlug } = await params;
    const exhibition = await getExhibitionBySlug(exhibitionSlug);

    if (!exhibition) {
        return notFound();
    }

    // 병렬로 데이터 호출
    const [itemsResponse, boardsResponse, categoriesResponse, eventPeriodsResponse] =
        await Promise.all([
            getItems(exhibition.id),
            getBoards(exhibition.id),
            getCategories(exhibition.id),
            getEventPeriods(exhibition.id),
        ]);

    const items = itemsResponse.items;
    const notices = boardsResponse.items.slice(0, 5);
    const categories = categoriesResponse.items;
    const eventPeriods = eventPeriodsResponse.items;

    return (
        <div className="container">
            {/* 메인 영역 */}
            <RecentWorks
                items={items}
                categories={categories}
                exhibitionSlug={exhibitionSlug}
                eventPeriods={eventPeriods}
            />

            {/* 하단 영역 */}
            <section className={styles.bottomSection}>
                <div className={styles.videoArea}>
                    <h3 className={styles.sectionTitle}>축하 영상</h3>
                    {exhibition.introVideoMediaId ? (
                        <video controls className={styles.videoPlayer}>
                            <source
                                src={getMediaUrl(exhibition.introVideoMediaId)}
                            />
                            브라우저가 video 태그를 지원하지 않습니다.
                        </video>
                    ) : (
                        <div className={styles.videoPlaceholder}>
                            영상이 없습니다
                        </div>
                    )}
                </div>
                <div className={styles.noticeArea}>
                    <div className={styles.noticeHeader}>
                        <h3 className={styles.sectionTitle}>공지사항</h3>
                        <Link
                            href={`/${exhibitionSlug}/notice`}
                            className={styles.moreLink}
                        >
                            + more
                        </Link>
                    </div>
                    <ul className={styles.noticeList}>
                        {notices.map((n) => (
                            <li key={n.id}>
                                <Link
                                    href={`/${exhibitionSlug}/notice/${n.id}`}
                                >
                                    {n.title}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>
        </div>
    );
}
