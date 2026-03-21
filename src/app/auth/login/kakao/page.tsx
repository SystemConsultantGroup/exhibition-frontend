"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { kakaoLogin } from "@/lib/api";
import LoadingPage from "@/components/LoadingPage";
import {
    consumeRedirectUrl,
    decodeKakaoState,
    getKakaoRedirectUri,
    isAbsoluteUrl,
    saveRedirectUrl,
} from "@/lib/auth";

export default function KakaoLoginPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const code = searchParams.get("code");
        const state = searchParams.get("state");
        if (code) {
            kakaoLogin({
                code,
                redirectUri: getKakaoRedirectUri(),
            })
                .then((token) => {
                    localStorage.setItem("accessToken", token.accessToken);
                    localStorage.setItem("refreshToken", token.refreshToken);

                    const redirectFromState = decodeKakaoState(state);
                    const redirectUrl =
                        redirectFromState || consumeRedirectUrl("/");

                    if (token.registrationRequired) {
                        // Preserve redirect target for post-registration navigation.
                        saveRedirectUrl(redirectUrl);
                        router.push("/auth/register");
                    } else {
                        if (isAbsoluteUrl(redirectUrl)) {
                            window.location.href = redirectUrl;
                        } else {
                            router.push(redirectUrl);
                        }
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
