import styles from "@/styles/Footer.module.css";

export default function Footer() {
    return (
        <footer className={styles.footer}>
            <div className={styles.container}>
                <p>© 2026 Sungkyunkwan University. All Rights Reserved.</p>
                {/* TODO: 이메일 넣기 */}
                <p>Contact: ...@skku.edu</p>
            </div>
        </footer>
    );
}
