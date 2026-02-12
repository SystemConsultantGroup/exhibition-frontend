import Link from "next/link";
import styles from "@/styles/Navbar.module.css";
import { Category } from "@/types";

interface NavbarProps {
    exhibitionName: string;
    categories: Category[];
}

export default function Navbar({ exhibitionName, categories }: NavbarProps) {
    return (
        <nav className={styles.navbar}>
            <div className={styles.container}>
                <div className={styles.logo}>
                    {/* TODO: 글자 쭈러들 때 보정 */}
                    {/* TODO: SW-GP로 표현되는 것을 바꾸기 -> 백엔드 */}
                    <Link href={`/${exhibitionName || ""}`}>
                        {(exhibitionName || "").toUpperCase()} 발표회
                    </Link>
                </div>
                <ul className={styles.menu}>
                    {categories.map((cat) => (
                        <li key={cat.id} className={styles.menuItem}>
                            <Link
                                href={`/${exhibitionName || ""}/${encodeURIComponent(cat.name)}`}
                            >
                                {cat.name}
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </nav>
    );
}
