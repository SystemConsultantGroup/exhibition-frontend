import styles from "@/styles/Exhibition.module.css";
import { getExhibitionBySlug, getCategoryBySlug, getItems } from "@/lib/api";
import { notFound } from "next/navigation";
import ItemCard from "@/components/ItemCard";

export default async function CategoryPage({
    params,
}: {
    params: Promise<{ exhibition: string; category: string }>;
}) {
    const { exhibition: exhibitionSlug, category: categorySlug } = await params;
    const exhibition = await getExhibitionBySlug(exhibitionSlug);
    if (!exhibition) return notFound();

    const category = await getCategoryBySlug(exhibition.id, categorySlug);
    if (!category) return notFound();

    const { items } = await getItems(exhibition.id, category.id);

    return (
        <div className={`container ${styles.categoryPageContainer}`}>
            <h2 className={styles.sectionTitle}>
                {category.name.toUpperCase()}
            </h2>
            <div className={styles.grid}>
                {items.map((item) => (
                    <ItemCard
                        key={item.id}
                        item={item}
                        href={`/${exhibitionSlug}/${categorySlug}/${item.id}`}
                        showAdvisor={true}
                    />
                ))}
            </div>
        </div>
    );
}
