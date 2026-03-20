import type { NextConfig } from "next";
console.log("API_BASE_URL:", process.env.NEXT_PUBLIC_API_BASE_URL);
const nextConfig: NextConfig = {
    images: {
        remotePatterns: [
            {
                protocol: "http",
                hostname: "exhibition.scg.sh",
            },
            {
                protocol: "https",
                hostname: "exhibition.scg.sh",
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
        ];
    },
};

export default nextConfig;
