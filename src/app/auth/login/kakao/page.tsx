"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { kakaoLogin } from "@/lib/api";
import { TokenResponse } from "@/types";

export default function KakaoLoginPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const code = searchParams.get("code");
        if (code) {
            kakaoLogin({ code })
                .then((token) => {
                    localStorage.setItem("accessToken", token.accessToken);
                    localStorage.setItem("refreshToken", token.refreshToken);

                    if (token.registrationRequired) {
                        // TODO: Redirect to a proper registration page
                        console.log("Registration required");
                        router.push("/auth/register"); // Assuming a registration page exists
                    } else {
                        router.push("/");
                    }
                })
                .catch((e) => setError(e.message));
        }
    }, [searchParams, router]);

    if (error) {
        return <div>Error: {error}</div>;
    }

    return <div>Loading...</div>;
}
