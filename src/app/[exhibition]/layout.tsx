import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingButtons from "@/components/FloatingButtons";
import { getExhibitionBySlug, getCategories } from "@/lib/api";
import styles from "@/styles/Layout.module.css";

export default async function ExhibitionLayout({
    children,
    params,
}: {
    children: React.ReactNode;
    params: Promise<{ exhibition: string }>;
}) {
    const { exhibition: exhibitionSlug } = await params;
    const exhibition = await getExhibitionBySlug(exhibitionSlug);
    const { items: categories } = exhibition
        ? await getCategories(exhibition.id)
        : { items: [] };

    return (
        <div className={styles.wrapper}>
            <Navbar exhibitionName={exhibitionSlug} categories={categories} />
            <main className={styles.main}>{children}</main>
            <Footer />
            <FloatingButtons />
        </div>
    );
}
