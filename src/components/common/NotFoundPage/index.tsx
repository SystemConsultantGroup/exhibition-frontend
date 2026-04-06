import Link from "next/link";
import styles from "@/styles/layout/Layout/index.module.css";
import notFoundStyles from "@/styles/common/Home/index.module.css";

export default function NotFoundPage() {
    return (
        <main className={styles.main}>
            <div className={notFoundStyles.container}>
                <div className={notFoundStyles.main}>
                    <p className={notFoundStyles.errorCode}>404 - Not Found</p>
                    <h1 className={notFoundStyles.title}>
                        페이지를 찾을 수 없습니다.
                    </h1>
                    <p className={notFoundStyles.description}>
                        이 전시회 내에서 찾으시는 페이지가 존재하지 않습니다.
                    </p>
                    <Link href="/" className={notFoundStyles.card}>
                        <h3>&larr; 메인으로 돌아가기</h3>
                    </Link>
                </div>
            </div>
        </main>
    );
}
