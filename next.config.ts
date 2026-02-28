import type { NextConfig } from "next";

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
