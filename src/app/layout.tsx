import "@/styles/globals.css";
import type { Metadata } from "next";
import { getExhibitions } from "@/lib/api";

export async function generateMetadata(): Promise<Metadata> {
    try {
        const { items: exhibitions } = await getExhibitions();
        const exhibition = exhibitions[0];

        return {
            title: exhibition?.name ?? "졸업작품 전시관",
            icons: {
                icon: "https://www.skku.edu/_res/skku/img/common/favicon.ico",
            },
        };
    } catch {
        return {
            title: "졸업작품 전시관",
            icons: {
                icon: "https://www.skku.edu/_res/skku/img/common/favicon.ico",
            },
        };
    }
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="ko">
            <body>{children}</body>
        </html>
    );
}
