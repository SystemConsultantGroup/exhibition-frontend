"use client";

import PromotionPage from "@/components/common/PromotionPage";

export default function Error({
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    return <PromotionPage onRetry={reset} />;
}
