"use client";

import { useEffect, useState } from "react";
import { useRouter, notFound } from "next/navigation";
import { registerUser, getMyInfo } from "@/lib/api";
import { consumeRedirectUrl, isAbsoluteUrl } from "@/lib/auth";
import { UserRegistration } from "@/types";
import styles from "@/styles/Register.module.css";
import LoadingPage from "@/components/LoadingPage";

export default function RegisterPage() {
    const router = useRouter();
    const [formData, setFormData] = useState<UserRegistration>({
        userType: "VISITOR",
        name: "",
        email: "",
        department: "",
        phoneNumber: "",
        studentNumber: "",
    });
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem("accessToken");
        if (!token) {
            notFound();
            return;
        }

        getMyInfo(token)
            .then((user) => {
                setFormData({
                    userType: user.role || "VISITOR",
                    name: user.name || "",
                    email: user.email || "",
                    department: user.department || "",
                    phoneNumber: user.phoneNumber || "",
                    studentNumber: user.studentNumber || "",
                });
            })
            .catch((err) => {
                console.error("Failed to fetch user info:", err);
                // Even if it fails, show the form
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const token = localStorage.getItem("accessToken");
        if (!token) {
            setError("Authentication token not found.");
            setLoading(false);
            return;
        }

        try {
            await registerUser(formData, token);
            const redirectUrl = consumeRedirectUrl("/");
            if (isAbsoluteUrl(redirectUrl)) {
                window.location.href = redirectUrl;
            } else {
                router.push(redirectUrl);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : "An error occurred.");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
    ) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleBack = () => {
        const redirectUrl = consumeRedirectUrl("/");
        if (isAbsoluteUrl(redirectUrl)) {
            window.location.href = redirectUrl;
        } else {
            router.push(redirectUrl);
        }
    };

    if (loading) {
        return <LoadingPage />;
    }

    return (
        <div className={styles.container}>
            <h1 className={styles.title}>추가 정보 입력</h1>
            <form onSubmit={handleSubmit} className={styles.form}>
                <select
                    name="userType"
                    value={formData.userType}
                    onChange={handleChange}
                    className={styles.select}
                >
                    <option value="VISITOR">방문객</option>
                    <option value="STUDENT">학생</option>
                    <option value="STAFF">교직원</option>
                    <option value="PROFESSOR">교수</option>
                </select>
                <input
                    type="text"
                    name="name"
                    placeholder="이름"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className={styles.input}
                />
                <input
                    type="email"
                    name="email"
                    placeholder="이메일"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className={styles.input}
                />
                <input
                    type="text"
                    name="department"
                    placeholder="학과"
                    value={formData.department}
                    onChange={handleChange}
                    className={styles.input}
                />
                <input
                    type="tel"
                    name="phoneNumber"
                    placeholder="전화번호"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    className={styles.input}
                />
                {formData.userType === "STUDENT" && (
                    <input
                        type="text"
                        name="studentNumber"
                        placeholder="학번"
                        value={formData.studentNumber}
                        onChange={handleChange}
                        className={styles.input}
                    />
                )}
                {error && <p className={styles.error}>{error}</p>}
                <div className={styles.buttonGroup}>
                    <button
                        type="button"
                        onClick={handleBack}
                        className={`${styles.button} ${styles.backButton}`}
                    >
                        돌아가기
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        className={styles.button}
                    >
                        {loading ? "등록 중..." : "등록하기"}
                    </button>
                </div>
            </form>
        </div>
    );
}
