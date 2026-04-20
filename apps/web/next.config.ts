import type { NextConfig } from 'next';
import path from 'path';

const nextConfig: NextConfig = {
    transpilePackages: ['@guillotine/shared'],
    webpack: (config) => {
        config.resolve.modules = [
            path.resolve(__dirname, 'node_modules'),
            path.resolve(__dirname, '../../node_modules'),
            'node_modules',
        ];

        config.resolve.symlinks = true;

        config.watchOptions = {
            ...config.watchOptions,
            followSymlinks: true,
        };

        config.snapshot = {
            ...config.snapshot,
            managedPaths: [],
        };

        return config;
    },
};

export default nextConfig;
