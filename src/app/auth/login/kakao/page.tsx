"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { kakaoLogin, verifyAuthDomain } from "@/lib/api";
import LoadingPage from "@/components/common/LoadingPage";
import {
    consumeRedirectUrl,
    createTokenHandoffHash,
    decodeKakaoState,
    getKakaoRedirectUri,
    navigateToRedirectUrl,
    resolveHandoffTarget,
    saveRedirectUrl,
} from "@/lib/auth";

function KakaoLoginInner() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const code = searchParams.get("code");
        const state = searchParams.get("state");
        if (!code) {
            return;
        }

        let cancelled = false;

        async function completeLogin() {
            const token = await kakaoLogin({
                code: code!,
                redirectUri: getKakaoRedirectUri(),
            });
            if (cancelled) {
                return;
            }

            const redirectFromState = decodeKakaoState(state);
            const redirectUrl = redirectFromState || consumeRedirectUrl("/");
            const resolved = resolveHandoffTarget(
                redirectUrl,
                window.location.origin,
            );

            if (resolved.kind === "invalid") {
                setError("허용되지 않은 리다이렉트 주소입니다.");
                return;
            }

            if (resolved.kind === "cross-origin") {
                const verification = await verifyAuthDomain(
                    resolved.targetUrl.hostname,
                );
                if (cancelled) {
                    return;
                }
                if (!verification.allowed) {
                    setError("허용되지 않은 전시 도메인입니다.");
                    return;
                }

                const handoffUrl = new URL(
                    `${resolved.targetUrl.origin}/auth/token`,
                );
                handoffUrl.hash = createTokenHandoffHash({
                    accessToken: token.accessToken,
                    refreshToken: token.refreshToken,
                    registrationRequired: token.registrationRequired,
                    redirectTo: resolved.path,
                });
                window.location.href = handoffUrl.toString();
                return;
            }

            localStorage.setItem("accessToken", token.accessToken);
            localStorage.setItem("refreshToken", token.refreshToken);

            // 같은 도메인이면 상대 경로로 변환하여 router.push() 사용
            // (전체 페이지 리로드 방지 → 서버 컴포넌트 재실행으로 인한 에러 페이지 방지)
            if (token.registrationRequired) {
                saveRedirectUrl(resolved.path);
                router.push("/auth/register");
                return;
            }

            navigateToRedirectUrl(resolved.path, router);
        }

        void completeLogin().catch((e: unknown) => {
            if (!cancelled) {
                setError(
                    e instanceof Error
                        ? e.message
                        : "로그인 처리 중 오류가 발생했습니다.",
                );
            }
        });

        return () => {
            cancelled = true;
        };
    }, [searchParams, router]);

    if (error) {
        return <div>Error: {error}</div>;
    }

    return <LoadingPage />;
}

export default function KakaoLoginPage() {
    return (
        <Suspense fallback={<LoadingPage />}>
            <KakaoLoginInner />
        </Suspense>
    );
}
