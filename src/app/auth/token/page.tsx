"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import LoadingPage from "@/components/common/LoadingPage";
import {
    navigateToRedirectUrl,
    parseTokenHandoffHash,
    resolveSameOriginRedirectPath,
    saveRedirectUrl,
} from "@/lib/auth";

export default function TokenReceiverPage() {
    const router = useRouter();

    const handoff = useMemo(() => {
        if (typeof window === "undefined") {
            return {
                accessToken: null,
                refreshToken: null,
                redirectTo: null,
                registrationRequired: false,
            };
        }

        return parseTokenHandoffHash(window.location.hash);
    }, []);

    const { accessToken, refreshToken, redirectTo, registrationRequired } =
        handoff;

    const hasRequiredTokens = !!(accessToken && refreshToken && redirectTo);

    useEffect(() => {
        if (hasRequiredTokens) {
            // 토큰 저장 후 URL에서 민감정보를 즉시 제거한다.
            window.history.replaceState({}, "", window.location.pathname);

            localStorage.setItem("accessToken", accessToken);
            localStorage.setItem("refreshToken", refreshToken);

            const safeRedirectPath = resolveSameOriginRedirectPath(
                redirectTo,
                window.location.origin,
            );

            if (registrationRequired) {
                saveRedirectUrl(safeRedirectPath);
                router.push("/auth/register");
                return;
            }

            navigateToRedirectUrl(safeRedirectPath, router);
        }
    }, [
        hasRequiredTokens,
        accessToken,
        refreshToken,
        redirectTo,
        registrationRequired,
        router,
    ]);

    if (!hasRequiredTokens) {
        return <div>Error: Missing required authentication tokens.</div>;
    }

    return <LoadingPage />;
}
