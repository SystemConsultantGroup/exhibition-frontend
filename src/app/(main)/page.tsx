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

const INITIAL_FETCH_COUNT = 8;

export default async function ExhibitionMainPage({
    searchParams,
}: {
    searchParams: Promise<{ eventPeriodId?: string; sort?: string }>;
}) {
    const { sort } = await searchParams;

    const { items: exhibitions } = await getExhibitions();
    const exhibition = exhibitions[0];

    if (!exhibition) {
        return notFound();
    }

    // 1. 이벤트 기간 먼저 호출
    const eventPeriodsResponse = await getEventPeriods();
    const allEventPeriods = eventPeriodsResponse.items;

    // 2. 가장 최근의 이벤트 기간 찾기 (startTime 기준)
    // 역순으로 정렬
    // 역순이라 이게 맞음 b, a 순서로 되어야 최신이 먼저 오니까
    const recentEventPeriod =
        allEventPeriods.length > 0
            ? allEventPeriods
                  .slice()
                  .sort(
                      (b, a) =>
                          new Date(b.startTime).getTime() -
                          new Date(a.startTime).getTime(),
                  )[0]
            : undefined;

    // 3. 최근 이벤트 기간의 ID를 사용하여 작품 및 기타 데이터 병렬 호출
    const [itemsResponse, boardsResponse, categoriesResponse] =
        await Promise.all([
            getItems(
                undefined,
                recentEventPeriod?.id,
                undefined,
                undefined,
                0,
                INITIAL_FETCH_COUNT,
                sort,
                undefined,
                undefined,
                true,
            ),
            getBoards(),
            getCategories(),
        ]);

    const items = itemsResponse.items;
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
                eventPeriodId={recentEventPeriod?.id}
                sort={sort}
                initialPage={itemsResponse.page}
                initialPageSize={itemsResponse.pageSize}
                totalItems={itemsResponse.total}
            />
        </div>
    );
}
