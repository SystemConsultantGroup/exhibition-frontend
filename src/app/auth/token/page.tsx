"use client";

import { useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import LoadingPage from "@/components/LoadingPage";
import { isAbsoluteUrl, saveRedirectUrl } from "@/lib/auth";

export default function TokenReceiverPage() {
    const searchParams = useSearchParams();
    const router = useRouter();

    const accessToken = searchParams.get("accessToken");
    const refreshToken = searchParams.get("refreshToken");
    const redirectTo = searchParams.get("redirectTo");
    const registrationRequired =
        searchParams.get("registrationRequired") === "true";

    const hasRequiredTokens = !!(accessToken && refreshToken && redirectTo);

    useEffect(() => {
        if (hasRequiredTokens) {
            localStorage.setItem("accessToken", accessToken);
            localStorage.setItem("refreshToken", refreshToken);

            if (registrationRequired) {
                saveRedirectUrl(redirectTo);
                router.push("/auth/register");
            } else {
                if (isAbsoluteUrl(redirectTo)) {
                    window.location.href = redirectTo;
                } else {
                    router.push(redirectTo);
                }
            }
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
