import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingButtons from "@/components/layout/FloatingButtons";
import ExhibitionPopup from "@/components/common/ExhibitionPopup";
import PromotionPage from "@/components/common/PromotionPage";
import { getExhibitions, getCategories } from "@/lib/api";
import { FetchError } from "@/lib/api/fetch";
import { Category, Exhibition } from "@/types";
import { ExhibitionSettingsProvider } from "@/lib/contexts/ExhibitionSettingsContext";
import styles from "@/styles/layout/Layout/index.module.css";

function isServerError(e: unknown): boolean {
    if (e instanceof FetchError) return e.status >= 500;
    return !(e instanceof Error && e.message.includes("404"));
}

export default async function MainLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    let exhibition: Exhibition | undefined;
    let categories: Category[] = [];

    try {
        const { items: exhibitions } = await getExhibitions();
        exhibition = exhibitions[0];
        if (exhibition) {
            const categoriesRes = await getCategories();
            categories = categoriesRes.items;
        }
    } catch (e) {
        if (isServerError(e)) {
            return <PromotionPage />;
        }
        throw e;
    }

    return (
        <ExhibitionSettingsProvider exhibition={exhibition}>
            <div className={styles.wrapper}>
                <Navbar categories={categories} exhibition={exhibition} />
                <main className={styles.main}>{children}</main>
                <Footer />
                <FloatingButtons />
                <ExhibitionPopup exhibition={exhibition} />
            </div>
        </ExhibitionSettingsProvider>
    );
}
