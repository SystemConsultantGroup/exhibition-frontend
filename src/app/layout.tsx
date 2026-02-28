"use client";

import "@/styles/globals.css";

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="ko" suppressHydrationWarning>
            <body>
                {/* 다크모드 전환 에러 방지용 코드 */}
                <script
                    dangerouslySetInnerHTML={{
                        __html: `(function(){const a = localStorage.getItem("theme");document.documentElement.setAttribute("data-theme", a);})();`,
                    }}
                />
                {children}
            </body>
        </html>
    );
}
