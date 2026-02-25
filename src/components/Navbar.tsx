import Link from "next/link";
import styles from "@/styles/Navbar.module.css";
import { Category } from "@/types";
import { SearchIcon } from "./Icons";

interface NavbarProps {
    exhibitionName: string;
    categories: Category[];
}

export default function Navbar({ exhibitionName, categories }: NavbarProps) {
    return (
        <nav className={styles.navbar}>
            <div className={styles.container}>
                <div className={styles.navbarLeft}>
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
                <div className={styles.navbarRight}>
                    <div className={styles.searchBar}>
                        <input
                            type="text"
                            placeholder="검색..."
                            className={styles.searchInput}
                        />
                        <button className={styles.searchButton}>
                            <SearchIcon />
                        </button>
                    </div>
                    <button className={styles.loginButton}>로그인</button>
                </div>
            </div>
        </nav>
    );
}
