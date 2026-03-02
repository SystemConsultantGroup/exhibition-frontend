"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { registerUser } from "@/lib/api";
import { UserRegistration, UserType } from "@/types";
import styles from "@/styles/Register.module.css";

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
    const [loading, setLoading] = useState(false);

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
            const redirectUrl = localStorage.getItem("redirectUrl") || "/";
            localStorage.removeItem("redirectUrl");
            router.push(redirectUrl);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "An error occurred.",
            );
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

    return (
        <div className={styles.container}>
            <h1 className={styles.title}>추가 정보 입력</h1>
            <form onSubmit={handleSubmit} className={styles.form}>
                <select name="userType" value={formData.userType} onChange={handleChange} className={styles.select}>
                    <option value="VISITOR">방문객</option>
                    <option value="STUDENT">학생</option>
                    <option value="STAFF">교직원</option>
                    <option value="PROFESSOR">교수</option>
                </select>
                <input type="text" name="name" placeholder="이름" value={formData.name} onChange={handleChange} required className={styles.input} />
                <input type="email" name="email" placeholder="이메일" value={formData.email} onChange={handleChange} required className={styles.input} />
                <input type="text" name="department" placeholder="학과" value={formData.department} onChange={handleChange} className={styles.input} />
                <input type="tel" name="phoneNumber" placeholder="전화번호" value={formData.phoneNumber} onChange={handleChange} className={styles.input} />
                {formData.userType === "STUDENT" && (
                    <input type="text" name="studentNumber" placeholder="학번" value={formData.studentNumber} onChange={handleChange} className={styles.input} />
                )}
                {error && <p className={styles.error}>{error}</p>}
                <button type="submit" disabled={loading} className={styles.button}>
                    {loading ? "등록 중..." : "등록하기"}
                </button>
            </form>
        </div>
    );
}
