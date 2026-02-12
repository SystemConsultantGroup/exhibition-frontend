import styles from "@/styles/Exhibition.module.css";
import {
    getExhibitionBySlug,
    getItems,
    getBoards,
    getCategories,
} from "@/lib/api";
import { notFound } from "next/navigation";
import ItemCard from "@/components/ItemCard";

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
    const [itemsResponse, boardsResponse, categoriesResponse] =
        await Promise.all([
            getItems(exhibition.id),
            getBoards(exhibition.id),
            getCategories(exhibition.id),
        ]);

    // 최신 8개만 표시
    const items = itemsResponse.items.slice(0, 8);
    const notices = boardsResponse.items;
    const categories = categoriesResponse.items;

    return (
        <div className="container">
            {/* 메인 영역 */}
            <section className={styles.mainSection}>
                <h2 className={styles.sectionTitle}>최근 작품</h2>
                <div className={styles.grid}>
                    {items.map((item) => {
                        const category = categories.find(
                            (c) => c.id === item.categoryId,
                        );
                        const categorySlug = category
                            ? encodeURIComponent(category.name)
                            : item.categoryId;
                        return (
                            <ItemCard
                                key={item.id}
                                item={item}
                                href={`/${exhibitionSlug}/${categorySlug}/${item.id}`}
                            />
                        );
                    })}
                </div>
            </section>

            {/* 하단 영역 */}
            {/* TODO: 영상 로드 */}
            {/* TODO: 영상 아래 유격 */}
            <section className={styles.bottomSection}>
                <div className={styles.videoArea}>
                    <h3 className={styles.sectionTitle}>축하 영상</h3>
                    <div className={styles.videoPlaceholder}>
                        {exhibition.introVideoMediaId
                            ? "영상이 있긴합니다"
                            : "영상이 없습니다"}
                    </div>
                </div>
                <div className={styles.noticeArea}>
                    <h3 className={styles.sectionTitle}>공지사항</h3>
                    <ul className={styles.noticeList}>
                        {notices.map((n) => (
                            <li key={n.id}>{n.title}</li>
                        ))}
                    </ul>
                </div>
            </section>
        </div>
    );
}
