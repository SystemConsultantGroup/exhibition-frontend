import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingButtons from "@/components/layout/FloatingButtons";
import { getExhibitions, getCategories } from "@/lib/api";
import styles from "@/styles/layout/Layout/index.module.css";

export default async function MainLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { items: exhibitions } = await getExhibitions();
    const exhibition = exhibitions[0];
    const { items: categories } = exhibition
        ? await getCategories()
        : { items: [] };

    return (
        <div className={styles.wrapper}>
            <Navbar categories={categories} exhibition={exhibition} />
            <main className={styles.main}>{children}</main>
            <Footer />
            <FloatingButtons />
        </div>
    );
}
