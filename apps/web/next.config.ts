import type { NextConfig } from 'next';
import path from 'path';

const nextConfig: NextConfig = {
    transpilePackages: ['@guillotine/shared', '@guillotine/dev-widget'],
    webpack: (config) => {
        // Resolve widget peer deps from the web app's node_modules,
        // since the widget is symlinked from outside the monorepo.
        config.resolve.modules = [
            path.resolve(__dirname, 'node_modules'),
            path.resolve(__dirname, '../../node_modules'),
            'node_modules',
        ];
        return config;
    },
};

export default nextConfig;
