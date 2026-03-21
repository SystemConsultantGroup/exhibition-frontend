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
                        handoffUrl.searchParams.set(
                            "accessToken",
                            token.accessToken,
                        );
                        handoffUrl.searchParams.set(
                            "refreshToken",
                            token.refreshToken,
                        );
                        handoffUrl.searchParams.set(
                            "registrationRequired",
                            token.registrationRequired.toString(),
                        );
                        handoffUrl.searchParams.set("redirectTo", redirectUrl);
                        window.location.href = handoffUrl.toString();
                    } else {
                        // Same domain logic
                        localStorage.setItem("accessToken", token.accessToken);
                        localStorage.setItem(
                            "refreshToken",
                            token.refreshToken,
                        );

                        if (token.registrationRequired) {
                            saveRedirectUrl(redirectUrl);
                            router.push("/auth/register");
                        } else {
                            if (isAbsoluteUrl(redirectUrl)) {
                                window.location.href = redirectUrl;
                            } else {
                                router.push(redirectUrl);
                            }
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
