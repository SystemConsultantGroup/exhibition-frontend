"use client";

import Link from "next/link";
import styles from "@/styles/Layout.module.css";
import notFoundStyles from "@/styles/Home.module.css";
import { usePathname } from "next/navigation";

export default function NotFoundPage() {
    let exhibitionSlug = "";
    const path = usePathname();

    if (path) {
        const pathParts = path.split("/");
        if (pathParts.length > 2) {
            exhibitionSlug = pathParts[1];
        }
    }

    return (
        <main className={styles.main}>
            <div className={notFoundStyles.container}>
                <div className={notFoundStyles.main}>
                    <h1 className={notFoundStyles.title}>
                        페이지를 찾을 수 없습니다.
                    </h1>
                    <p className={notFoundStyles.errorCode}>404 - Not Found</p>
                    <p className={notFoundStyles.description}>
                        이 전시회 내에서 찾으시는 페이지가 존재하지 않습니다.
                    </p>
                    {exhibitionSlug ? (
                        <Link
                            href={`/${exhibitionSlug}`}
                            className={notFoundStyles.card}
                        >
                            <h3>&larr; 메인으로 돌아가기</h3>
                        </Link>
                    ) : (
                        <Link href="/" className={notFoundStyles.card}>
                            <h3>&larr; 홈으로 돌아가기</h3>
                        </Link>
                    )}
                </div>
            </div>
        </main>
    );
}
