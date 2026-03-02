import type { NextConfig } from "next";
console.log("API_BASE_URL:", process.env.NEXT_PUBLIC_API_BASE_URL);
const nextConfig: NextConfig = {
    images: {
        remotePatterns: [
            {
                protocol: "http",
                hostname: "exhibition.scg.skku.ac.kr",
            },
            {
                protocol: "https",
                hostname: "exhibition.scg.skku.ac.kr",
            },
            {
                protocol: "http",
                hostname: "localhost",
            },
        ],
    },

    // async rewrites() {
    //     return [
    //         {
    //             source: "/api/:path*",
    //             destination: `${process.env.NEXT_PUBLIC_API_BASE_URL}/:path*`,
    //         },
    //     ];
    // },
};

export default nextConfig;
