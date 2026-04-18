'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import type { Series } from '@guillotine/shared';
import { getSeriesGradient } from '@/lib/seriesGradient';

interface HomeHeroProps {
    series: Series;
    thumbnailUrl?: string;
}

export function HomeHero({ series, thumbnailUrl }: HomeHeroProps) {
    const gradient = getSeriesGradient(series.title);

    return (
        <section className="relative h-[85vh] md:h-[90vh] flex items-end overflow-hidden">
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
                    className="absolute top-1/4 right-1/4 w-[600px] h-[600px] rounded-full opacity-20 blur-3xl"
                    style={{ backgroundColor: gradient.accent }}
                />
            )}

            {/* Bottom fade to black */}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />

            {/* Content */}
            <motion.div
                className="relative z-10 max-w-7xl mx-auto px-5 md:px-10 pb-16 md:pb-24 w-full"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
            >
                <h1 className="text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight mb-4 max-w-4xl">
                    {series.title}
                </h1>
                <p className="text-guillotine-text-secondary text-base md:text-lg max-w-xl mb-8 line-clamp-3">
                    {series.description}
                </p>
                <div className="flex flex-wrap items-center gap-4">
                    <Link href={`/series/${series.slug}`}>
                        <motion.div
                            className="flex items-center gap-2.5 px-7 py-3 rounded-full bg-white text-black font-semibold text-sm tracking-wide cursor-pointer select-none"
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                        >
                            <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 shrink-0">
                                <path d="M8 5v14l11-7z" />
                            </svg>
                            Watch Now
                        </motion.div>
                    </Link>
                    <Link href={`/series/${series.slug}`}>
                        <motion.div
                            className="flex items-center gap-1.5 text-sm font-medium text-white/60 hover:text-white transition-colors duration-200 cursor-pointer select-none"
                            whileHover={{ x: 3 }}
                            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                        >
                            More Info
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
                                <path d="M5 12h14M12 5l7 7-7 7" />
                            </svg>
                        </motion.div>
                    </Link>
                </div>
            </motion.div>
        </section>
    );
}
