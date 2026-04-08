'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import type { Series } from '@guillotine/shared';
import { getSeriesGradient } from '@/lib/seriesGradient';

interface SeriesCardProps {
    series: Series;
    variant?: 'poster' | 'landscape';
    thumbnailUrl?: string;
}

export function SeriesCard({ series, variant = 'poster', thumbnailUrl }: SeriesCardProps) {
    const gradient = getSeriesGradient(series.title);

    const isPoster = variant === 'poster';
    const sizeClasses = isPoster
        ? 'w-[160px] md:w-[200px] aspect-[2/3]'
        : 'w-[280px] md:w-[400px] aspect-video';

    return (
        <Link href={`/series/${series.slug}`} className={`block snap-start shrink-0 ${sizeClasses}`}>
            <motion.div
                className="relative w-full h-full rounded-xl overflow-hidden cursor-pointer group"
                whileHover={{ scale: 1.05 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            >
                {/* Thumbnail or gradient background */}
                {thumbnailUrl ? (
                    <div
                        className="absolute inset-0 bg-cover bg-center"
                        style={{ backgroundImage: `url(${thumbnailUrl})` }}
                    />
                ) : (
                    <>
                        <div
                            className="absolute inset-0"
                            style={{ background: gradient.card }}
                        />
                        <div
                            className="absolute bottom-0 right-0 w-3/4 h-3/4 rounded-full opacity-15 blur-2xl"
                            style={{ backgroundColor: gradient.accent }}
                        />
                    </>
                )}

                {/* Bottom gradient for text */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

                {/* Text content */}
                <div className="absolute bottom-0 left-0 right-0 p-3 md:p-4">
                    <h3 className="text-sm md:text-base font-semibold leading-tight line-clamp-2">
                        {series.title}
                    </h3>
                    <p className="text-xs text-guillotine-text-secondary mt-1 line-clamp-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 hidden md:block">
                        {series.description}
                    </p>
                </div>
            </motion.div>
        </Link>
    );
}
