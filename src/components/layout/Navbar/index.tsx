"use client";

import Link from "next/link";
import Image from "next/image";
import styles from "@/styles/layout/Navbar/index.module.css";
import { Category, Exhibition } from "@/types";
import { SearchIcon } from "@/components/common/Icons";
import { getMediaUrl, getMyInfo } from "@/lib/api";
import { getKakaoLoginUrl, startKakaoLogin } from "@/lib/auth";
import { User } from "@/types";
import { useEffect, useState, FormEvent, useRef, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useExhibitionSettings } from "@/lib/contexts/ExhibitionSettingsContext";

interface NavbarProps {
    exhibition?: Exhibition | null;
    categories?: Category[];
}

export default function Navbar({ categories, exhibition }: NavbarProps) {
    const { showAwards } = useExhibitionSettings();
    const [searchQuery, setSearchQuery] = useState("");
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [kakaoLoginUrl, setKakaoLoginUrl] = useState("");
    const pathname = usePathname();
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const menuRef = useRef<HTMLUListElement>(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);

    const updateMenuScrollState = useCallback(() => {
        const menu = menuRef.current;

        if (!menu) {
            setCanScrollLeft(false);
            setCanScrollRight(false);
            return;
        }

        const hasOverflow = menu.scrollWidth > menu.clientWidth + 1;
        setCanScrollLeft(hasOverflow && menu.scrollLeft > 2);
        setCanScrollRight(
            hasOverflow &&
                menu.scrollLeft + menu.clientWidth < menu.scrollWidth - 2,
        );
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setKakaoLoginUrl(getKakaoLoginUrl());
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

    useEffect(() => {
        const menu = menuRef.current;
        if (!menu) {
            return;
        }

        const handleMenuUpdate = () => {
            updateMenuScrollState();
        };

        handleMenuUpdate();
        menu.addEventListener("scroll", handleMenuUpdate, { passive: true });
        window.addEventListener("resize", handleMenuUpdate);

        return () => {
            menu.removeEventListener("scroll", handleMenuUpdate);
            window.removeEventListener("resize", handleMenuUpdate);
        };
    }, [categories, showAwards, updateMenuScrollState]);

    const handleSearch = (e: FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            router.push(`/search?q=${searchQuery}`);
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
        const currentUrl =
            typeof window !== "undefined" ? window.location.href : pathname;
        const nextLoginUrl = getKakaoLoginUrl(currentUrl);

        startKakaoLogin(nextLoginUrl);
    };

    const handleUserNameClick = () => {
        setShowDropdown(!showDropdown);
    };

    const handleMenuScroll = (direction: "left" | "right") => {
        const menu = menuRef.current;
        if (!menu) {
            return;
        }

        const offset = direction === "left" ? -200 : 200;
        menu.scrollBy({ left: offset, behavior: "smooth" });
    };

    const logoText = (() => {
        if (exhibition?.logoMediaId) {
            const text = exhibition.name;
            if (typeof text === "string") {
                return text.split(" ").slice(1).join(" ");
            }
        }
        return exhibition?.name || "Home";
    })();

    const logoUrl = exhibition?.logoMediaId
        ? getMediaUrl(exhibition.logoMediaId)
        : undefined;

    return (
        <nav className={styles.navbar}>
            <div className={styles.container}>
                <div className={styles.logo}>
                    <Link href="/" className={styles.logoLink}>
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
                    {exhibition && (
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
                                        정보 변경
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
                <div
                    className={`${styles.menuContainer} ${canScrollLeft || canScrollRight ? styles.menuContainerWithIndicators : ""}`}
                >
                    {canScrollLeft && (
                        <button
                            type="button"
                            aria-label="카테고리 메뉴 왼쪽으로 이동"
                            className={`${styles.scrollIndicator} ${styles.leftIndicator}`}
                            onClick={() => handleMenuScroll("left")}
                        >
                            &#8249;
                        </button>
                    )}
                    <ul ref={menuRef} className={styles.menu}>
                        <li
                            className={`${styles.menuItem} ${pathname === "/all" ? styles.menuItemActive : ""}`}
                        >
                            <Link href="/all">전체</Link>
                        </li>
                        {categories.map((cat) => (
                            <li
                                key={cat.id}
                                className={`${styles.menuItem} ${pathname.startsWith(`/${cat.slug}`) ? styles.menuItemActive : ""}`}
                            >
                                <Link href={`/${cat.slug}`}>{cat.name}</Link>
                            </li>
                        ))}
                        {showAwards && (
                            <li
                                className={`${styles.menuItem} ${pathname === "/best" ? styles.menuItemActive : ""}`}
                            >
                                <Link href="/best">우수작</Link>
                            </li>
                        )}
                    </ul>
                    {canScrollRight && (
                        <button
                            type="button"
                            aria-label="카테고리 메뉴 오른쪽으로 이동"
                            className={`${styles.scrollIndicator} ${styles.rightIndicator}`}
                            onClick={() => handleMenuScroll("right")}
                        >
                            &#8250;
                        </button>
                    )}
                </div>
            )}
        </nav>
    );
}
