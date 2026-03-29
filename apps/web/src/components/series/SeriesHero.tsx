'use client';

import { motion } from 'framer-motion';
import type { Series } from '@guillotine/shared';
import { getSeriesGradient } from '@/lib/seriesGradient';

interface SeriesHeroProps {
    series: Series;
    thumbnailUrl?: string;
}

export function SeriesHero({ series, thumbnailUrl }: SeriesHeroProps) {
    const gradient = getSeriesGradient(series.title);

    return (
        <section className="relative h-[50vh] md:h-[60vh] flex items-end overflow-hidden">
            {/* Thumbnail or gradient background */}
            {thumbnailUrl ? (
                <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{ backgroundImage: `url(${thumbnailUrl})` }}
                />
            ) : (
                <div
                    className="absolute inset-0"
                    style={{ background: gradient.hero }}
                />
            )}

            {/* Decorative accent blob (only when no thumbnail) */}
            {!thumbnailUrl && (
                <div
                    className="absolute top-10 left-10 w-[500px] h-[500px] rounded-full opacity-15 blur-3xl"
                    style={{ backgroundColor: gradient.accent }}
                />
            )}

            {/* Bottom fade to black */}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />

            {/* Content */}
            <motion.div
                className="relative z-10 max-w-[1400px] mx-auto px-5 md:px-10 pb-12 md:pb-16 w-full"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: 'easeOut' }}
            >
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-3">
                    {series.title}
                </h1>
                <p className="text-guillotine-text-secondary text-base md:text-lg max-w-2xl line-clamp-3">
                    {series.description}
                </p>
            </motion.div>
        </section>
    );
}
