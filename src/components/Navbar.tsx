"use client";

import Link from "next/link";
import Image from "next/image";
import styles from "@/styles/Navbar.module.css";
import { Category, Exhibition } from "@/types";
import { KAKAO_CLIENT_ID, KAKAO_REDIRECT_URI } from "@/config";
import { SearchIcon } from "./Icons";
import { getMediaUrl, getMyInfo } from "@/lib/api";
import { User } from "@/types";
import { useEffect, useState, FormEvent, useRef } from "react";
import { useRouter, useParams, usePathname } from "next/navigation";

interface NavbarProps {
    exhibition?: Exhibition | null;
    categories?: Category[];
}

export default function Navbar({ categories, exhibition }: NavbarProps) {
    const [searchQuery, setSearchQuery] = useState("");
    const router = useRouter();
    const params = useParams();
    const exhibitionSlug = params.exhibition;
    const [user, setUser] = useState<User | null>(null);
    const [kakaoLoginUrl, setKakaoLoginUrl] = useState("");
    const pathname = usePathname();
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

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
                    localStorage.removeItem("accessToken");
                    localStorage.removeItem("refreshToken");
                });
        }
    }, []);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target as Node)
            ) {
                setShowDropdown(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [dropdownRef]);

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
        setShowDropdown(false);
        window.location.reload();
    };

    const handleLogin = () => {
        localStorage.setItem("redirectUrl", pathname);
        window.location.href = kakaoLoginUrl;
    };

    const handleUserNameClick = () => {
        setShowDropdown(!showDropdown);
    };

    const logoText = (() => {
        if (exhibition?.logoMediaId) {
            const text = exhibition.name || exhibitionSlug;
            if (typeof text === "string") {
                return text.split(" ").slice(1).join(" ");
            }
        }
        return exhibition?.name || exhibitionSlug || "Home";
    })();

    const logoUrl = exhibition?.logoMediaId
        ? getMediaUrl(exhibition.logoMediaId)
        : undefined;

    return (
        <nav className={styles.navbar}>
            <div className={styles.container}>
                <div className={styles.logo}>
                    <Link
                        href={`/${exhibitionSlug || ""}`}
                        className={styles.logoLink}
                    >
                        {logoUrl && (
                            <div className={styles.logoImageContainer}>
                                <Image
                                    src={logoUrl}
                                    alt={exhibition?.name || "logo"}
                                    fill
                                    sizes="150px"
                                    className={styles.logoImage}
                                    quality={75}
                                    priority
                                />
                            </div>
                        )}
                        <span className={styles.logoText}>{logoText}</span>
                    </Link>
                </div>
                <div className={styles.navbarRight}>
                    {exhibitionSlug && (
                        <form
                            onSubmit={handleSearch}
                            className={styles.searchBar}
                        >
                            <input
                                type="text"
                                placeholder="검색..."
                                className={styles.searchInput}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                            <button
                                type="submit"
                                className={styles.searchButton}
                            >
                                <SearchIcon />
                            </button>
                        </form>
                    )}
                    {user ? (
                        <div className={styles.userSection} ref={dropdownRef}>
                            <button
                                onClick={handleUserNameClick}
                                className={styles.userName}
                            >
                                {user.name}
                            </button>
                            {showDropdown && (
                                <div className={styles.dropdownMenu}>
                                    <Link
                                        href="/auth/register"
                                        className={styles.dropdownItem}
                                    >
                                        Register
                                    </Link>
                                    <button
                                        onClick={handleLogout}
                                        className={styles.dropdownItem}
                                    >
                                        로그아웃
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <button
                            onClick={handleLogin}
                            className={styles.loginButton}
                            disabled={!kakaoLoginUrl}
                        >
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
