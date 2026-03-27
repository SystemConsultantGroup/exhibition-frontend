import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingButtons from "@/components/layout/FloatingButtons";
import styles from "@/styles/layout/Layout/index.module.css";

export default function AuthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className={styles.wrapper}>
            <Navbar />
            <main className={styles.main}>{children}</main>
            <Footer />
            <FloatingButtons />
        </div>
    );
}
