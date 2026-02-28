"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { registerUser } from "@/lib/api";
import { UserRegistration, UserType } from "@/types";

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
            router.push("/"); // Redirect to home on successful registration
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
        <div style={{ maxWidth: "500px", margin: "auto", padding: "20px" }}>
            <h1>회원가입</h1>
            <p>
                카카오 로그인에 성공했지만, 추가 정보 입력이 필요합니다.
            </p>
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <select name="userType" value={formData.userType} onChange={handleChange}>
                    <option value="VISITOR">방문객</option>
                    <option value="STUDENT">학생</option>
                    <option value="STAFF">교직원</option>
                    <option value="PROFESSOR">교수</option>
                </select>
                <input type="text" name="name" placeholder="이름" value={formData.name} onChange={handleChange} required />
                <input type="email" name="email" placeholder="이메일" value={formData.email} onChange={handleChange} required />
                <input type="text" name="department" placeholder="학과" value={formData.department} onChange={handleChange} />
                <input type="tel" name="phoneNumber" placeholder="전화번호" value={formData.phoneNumber} onChange={handleChange} />
                {formData.userType === "STUDENT" && (
                    <input type="text" name="studentNumber" placeholder="학번" value={formData.studentNumber} onChange={handleChange} />
                )}
                {error && <p style={{ color: "red" }}>{error}</p>}
                <button type="submit" disabled={loading}>
                    {loading ? "등록 중..." : "등록하기"}
                </button>
            </form>
        </div>
    );
}
