"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { kakaoLogin } from "@/lib/api";
import LoadingPage from "@/components/common/LoadingPage";
import {
    consumeRedirectUrl,
    createTokenHandoffHash,
    decodeKakaoState,
    getKakaoRedirectUri,
    isAbsoluteUrl,
    navigateToRedirectUrl,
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
                    const redirectFromState = decodeKakaoState(state);
                    const redirectUrl =
                        redirectFromState || consumeRedirectUrl("/");

                    const targetUrl = new URL(
                        isAbsoluteUrl(redirectUrl)
                            ? redirectUrl
                            : window.location.origin + redirectUrl,
                    );
                    const isCrossDomain =
                        targetUrl.hostname !== window.location.hostname;

                    if (isCrossDomain) {
                        const handoffUrl = new URL(
                            `${targetUrl.origin}/auth/token`,
                        );
                        handoffUrl.hash = createTokenHandoffHash({
                            accessToken: token.accessToken,
                            refreshToken: token.refreshToken,
                            registrationRequired: token.registrationRequired,
                            redirectTo: redirectUrl,
                        });
                        window.location.href = handoffUrl.toString();
                        return;
                    }

                    localStorage.setItem("accessToken", token.accessToken);
                    localStorage.setItem("refreshToken", token.refreshToken);

                    if (token.registrationRequired) {
                        saveRedirectUrl(redirectUrl);
                        router.push("/auth/register");
                        return;
                    }

                    navigateToRedirectUrl(redirectUrl, router);
                })
                .catch((e) => setError(e.message));
        }
    }, [searchParams, router]);

    if (error) {
        return <div>Error: {error}</div>;
    }

    return <LoadingPage />;
}
