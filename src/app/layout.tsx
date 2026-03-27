import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingButtons from "@/components/FloatingButtons";
import { getExhibitions, getCategories } from "@/lib/api";
import styles from "@/styles/Layout.module.css";
import "@/styles/globals.css";

export default async function ExhibitionLayout({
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
        <html lang="ko">
            <body>
                <div className={styles.wrapper}>
                    <Navbar categories={categories} exhibition={exhibition} />
                    <main className={styles.main}>{children}</main>
                    <Footer />
                    <FloatingButtons />
                </div>
            </body>
        </html>
    );
}
