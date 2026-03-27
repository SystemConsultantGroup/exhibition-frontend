import styles from "@/styles/layout/Footer/index.module.css";

export default function Footer() {
    return (
        <footer className={styles.footer}>
            <div className={styles.container}>
                <p>© 2026 System Consultant Group. All Rights Reserved.</p>
                <p>Contact: scg@scg.skku.ac.kr</p>
            </div>
        </footer>
    );
}
