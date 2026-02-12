import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    /* config options here */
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
};

export default nextConfig;
