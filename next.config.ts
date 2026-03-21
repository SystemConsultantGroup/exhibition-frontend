import type { NextConfig } from "next";
console.log("API_BASE_URL:", process.env.NEXT_PUBLIC_API_BASE_URL);
const nextConfig: NextConfig = {
    images: {
        remotePatterns: [
            {
                protocol: "http",
                hostname: "*.scg.sh",
            },
            {
                protocol: "https",
                hostname: "*.scg.sh",
            },
            {
                protocol: "http",
                hostname: "localhost",
            },
        ],
    },

    async rewrites() {
        return [
            {
                source: "/api/:path*",
                has: [
                    {
                        type: "header",
                        key: "host",
                        value: "localhost:3000",
                    },
                ],
                destination: `${process.env.NEXT_PUBLIC_API_BASE_URL}/:path*`,
            },
            {
                source: "/auth/callback/kakao",
                destination: "/auth/login/kakao",
            },
        ];
    },
};

export default nextConfig;
