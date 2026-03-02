import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingButtons from "@/components/FloatingButtons";
import styles from "@/styles/Layout.module.css";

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
