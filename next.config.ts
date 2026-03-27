import type { NextConfig } from "next";
// console.log("API_BASE_URL:", process.env.NEXT_PUBLIC_API_BASE_URL);

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

const imageRemotePatterns: NonNullable<NextConfig["images"]>["remotePatterns"] =
    [
        {
            protocol: "http",
            hostname: "**.scg.sh",
        },
        {
            protocol: "https",
            hostname: "**.scg.sh",
        },
        {
            protocol: "http",
            hostname: "localhost",
        },
        {
            protocol: "https",
            hostname: "localhost",
        },
        {
            protocol: "http",
            hostname: "127.0.0.1",
        },
        {
            protocol: "https",
            hostname: "127.0.0.1",
        },
    ];

if (apiBaseUrl) {
    try {
        const parsed = new URL(apiBaseUrl);
        imageRemotePatterns.push({
            protocol: parsed.protocol.replace(":", "") as "http" | "https",
            hostname: parsed.hostname,
            port: parsed.port,
        });
    } catch {
        // 잘못된 URL이면 기본 패턴만 사용
    }
}

const nextConfig: NextConfig = {
    images: {
        qualities: [75, 80, 90],
        remotePatterns: imageRemotePatterns,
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
