"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { kakaoLogin } from "@/lib/api";
import LoadingPage from "@/components/LoadingPage";
import { KAKAO_REDIRECT_URI } from "@/config";

export default function KakaoLoginPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const code = searchParams.get("code");
        if (code) {
            kakaoLogin({
                code,
                redirectUri: `${window.location.origin}${KAKAO_REDIRECT_URI}`,
            })
                .then((token) => {
                    localStorage.setItem("accessToken", token.accessToken);
                    localStorage.setItem("refreshToken", token.refreshToken);

                    const redirectUrl =
                        localStorage.getItem("redirectUrl") || "/";
                    localStorage.removeItem("redirectUrl");

                    if (token.registrationRequired) {
                        // Preserve the redirect URL for after registration
                        localStorage.setItem("redirectUrl", redirectUrl);
                        router.push("/auth/register");
                    } else {
                        router.push(redirectUrl);
                    }
                })
                .catch((e) => setError(e.message));
        }
    }, [searchParams, router]);

    if (error) {
        return <div>Error: {error}</div>;
    }

    return <LoadingPage />;
}
