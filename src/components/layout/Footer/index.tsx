import styles from "@/styles/layout/Footer/index.module.css";

export default function Footer() {
    return (
        <footer className={styles.footer}>
            <div className={styles.container}>
                <nav className={styles.links}>
                    <a
                        className={styles.strong}
                        href="https://www.skku.edu/skku/etc/private.do"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        개인정보 처리방침
                    </a>
                    <span>|</span>
                    <a
                        href="https://www.skku.edu/skku/etc/netizen.do"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        네티즌윤리규약
                    </a>
                    <span>|</span>
                    <a
                        href="https://www.skku.edu/skku/etc/pop_email.do"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        이메일무단수집거부
                    </a>
                </nav>
                <p>© 2026 System Consultant Group. All Rights Reserved.</p>
            </div>
        </footer>
    );
}
