import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
    transpilePackages: ['@guillotine/shared'],
    async rewrites() {
        return [
            {
                // /@username → /u/username (@ is reserved in Next.js App Router)
                source: '/@:username',
                destination: '/u/:username',
            },
        ];
    },
};

export default nextConfig;
