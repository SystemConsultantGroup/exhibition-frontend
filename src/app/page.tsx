import Link from "next/link";
import { getExhibitions } from "@/lib/api";
import styles from "@/styles/Home.module.css";

export default async function HomePage() {
    const { items: exhibitions } = await getExhibitions();

    return (
        <div className={styles.container}>
            <h1>발표회 리스트</h1>
            <ul className={styles.list}>
                {exhibitions.map((ex) => (
                    <li key={ex.id} className={styles.listItem}>
                        <Link href={`/${ex.slug}`} className={styles.link}>
                            {ex.name.toUpperCase()} 발표회
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}
