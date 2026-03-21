import styles from "@/styles/Footer.module.css";

export default function Footer() {
    return (
        <footer className={styles.footer}>
            <div className={styles.container}>
                <p>© 2026 System Consultant Group. All Rights Reserved.</p>
                {/* TODO: 이메일 넣기 */}
                <p>Contact: scg@scg.skku.ac.kr</p>
            </div>
        </footer>
    );
}
