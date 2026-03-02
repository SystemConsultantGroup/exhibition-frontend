"use client";

import Link from "next/link";
import styles from "@/styles/Navbar.module.css";
import { Category } from "@/types";
import { KAKAO_CLIENT_ID, KAKAO_REDIRECT_URI } from "@/config";
import { SearchIcon } from "./Icons";
import { getMyInfo } from "@/lib/api";
import { User } from "@/types";
import { useEffect, useState, FormEvent } from "react";
import { useRouter, useParams, usePathname } from "next/navigation";

interface NavbarProps {
    exhibitionName?: string;
    categories?: Category[];
}

export default function Navbar({ categories, exhibitionName }: NavbarProps) {
    const [searchQuery, setSearchQuery] = useState("");
    const router = useRouter();
    const params = useParams();
    const exhibitionSlug = params.exhibition;
    const [user, setUser] = useState<User | null>(null);
    const [kakaoLoginUrl, setKakaoLoginUrl] = useState("");
    const pathname = usePathname();

    useEffect(() => {
        if (typeof window !== "undefined") {
            const redirectUri = `${window.location.origin}${KAKAO_REDIRECT_URI}`;
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setKakaoLoginUrl(
                `https://kauth.kakao.com/oauth/authorize?client_id=${KAKAO_CLIENT_ID}&redirect_uri=${redirectUri}&response_type=code`,
            );
        }
    }, []);

    useEffect(() => {
        const token = localStorage.getItem("accessToken");
        if (token) {
            getMyInfo(token)
                .then(setUser)
                .catch(() => {
                    // Handle token expiration or invalid token
                    localStorage.removeItem("accessToken");
                    localStorage.removeItem("refreshToken");
                });
        }
    }, []);

    const handleSearch = (e: FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            router.push(`/${exhibitionSlug}/search?q=${searchQuery}`);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        setUser(null);
        // router.refresh(); would be better, but for simplicity, we use location.reload
        window.location.reload();
    };

    const handleLogin = () => {
        localStorage.setItem("redirectUrl", pathname);
        window.location.href = kakaoLoginUrl;
    };

    return (
        <nav className={styles.navbar}>
            <div className={styles.container}>
                <div className={styles.logo}>
                    <Link href={`/${exhibitionSlug || ""}`}>
                        {exhibitionName || exhibitionSlug || "Home"}
                    </Link>
                </div>
                <div className={styles.navbarRight}>
                    {exhibitionSlug && (
                        <form onSubmit={handleSearch} className={styles.searchBar}>
                            <input
                                type="text"
                                placeholder="검색..."
                                className={styles.searchInput}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                            <button type="submit" className={styles.searchButton}>
                                <SearchIcon />
                            </button>
                        </form>
                    )}
                    {user ? (
                        <div className={styles.userSection}>
                            <span className={styles.userName}>{user.name}</span>
                            <button
                                onClick={handleLogout}
                                className={styles.loginButton}
                            >
                                로그아웃
                            </button>
                        </div>
                    ) : (
                        <button onClick={handleLogin} className={styles.loginButton} disabled={!kakaoLoginUrl}>
                            로그인
                        </button>
                    )}
                </div>
            </div>
            {categories && categories.length > 0 && (
                <div className={styles.menuContainer}>
                    <ul className={styles.menu}>
                        {categories.map((cat) => (
                            <li key={cat.id} className={styles.menuItem}>
                                <Link
                                    href={`/${exhibitionSlug || ""}/${encodeURIComponent(
                                        cat.name,
                                    )}`}
                                >
                                    {cat.name}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </nav>
    );
}
