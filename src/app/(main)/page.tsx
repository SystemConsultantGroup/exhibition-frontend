import styles from "@/styles/item/Exhibition/index.module.css";
import {
    getExhibitions,
    getItems,
    getBoards,
    getCategories,
    getEventPeriods,
    getMediaUrl,
} from "@/lib/api";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import RecentWorks from "@/components/item/RecentWorks";
import {
    getExhibitionSettings,
    getLatestEventPeriodId,
} from "@/lib/exhibitionSettings";

export default async function ExhibitionMainPage({
    searchParams,
}: {
    searchParams: Promise<{ eventPeriodId?: string; sort?: string }>;
}) {
    const { sort = "createdAt,desc" } = await searchParams;

    const { items: exhibitions } = await getExhibitions();
    const exhibition = exhibitions[0];

    if (!exhibition) {
        return notFound();
    }

    const { showAwards } = getExhibitionSettings(exhibition);

    const [eventPeriodsResponse, boardsResponse, categoriesResponse] =
        await Promise.all([
            getEventPeriods(),
            getBoards(),
            getCategories(),
        ]);

    const allEventPeriods = eventPeriodsResponse.items;
    const latestEventPeriodId = getLatestEventPeriodId(allEventPeriods);

    // Without a latest period, do not accidentally fetch all historical works.
    const items =
        showAwards || latestEventPeriodId
            ? (
                  await getItems(
                      undefined,
                      showAwards ? undefined : latestEventPeriodId,
                      undefined,
                      undefined,
                      0,
                      200,
                      sort,
                      undefined,
                      undefined,
                      showAwards ? true : undefined,
                  )
              ).items
            : [];
    const notices = boardsResponse.items.slice(0, 5);
    const categories = categoriesResponse.items;
    const eventPeriods = allEventPeriods;
    const bannerUrl =
        exhibition.bannerEnabled && exhibition.bannerMediaId
            ? getMediaUrl(exhibition.bannerMediaId)
            : undefined;

    return (
        <div className="container">
            {/* 상단 영역: 배너 */}
            {bannerUrl && (
                <section className={styles.bannerSection}>
                    <div className={styles.bannerImageWrapper}>
                        <Image
                            src={bannerUrl}
                            alt={`${exhibition.name} 배너`}
                            width={1200}
                            height={400}
                            priority
                            quality={80}
                            sizes="(max-width: 768px) 100vw, 1200px"
                            className={styles.bannerImage}
                        />
                    </div>
                </section>
            )}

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
                        <Link href="/notice" className={styles.moreLink}>
                            + more
                        </Link>
                    </div>
                    <ul className={styles.noticeList}>
                        {notices.map((n) => (
                            <li key={n.id}>
                                <Link href={`/notice/${n.id}`}>{n.title}</Link>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            {/* 메인 영역 */}
            <RecentWorks
                items={items}
                categories={categories}
                eventPeriods={eventPeriods}
            />
        </div>
    );
}
