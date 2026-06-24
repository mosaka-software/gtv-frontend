'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import type { Episode, Series } from '@guillotine/shared';
import { ReleaseType } from '@guillotine/shared';
import { AppShell } from '@/components/layout/AppShell';
import { VideoPlayer } from '@/components/video/VideoPlayer';
import { CheckoutButton } from '@/components/payment/CheckoutButton';
import { FundraiseProgress } from '@/components/payment/FundraiseProgress';
import { useEpisodePage } from './useEpisodePage';
import { styles } from './EpisodePage.styles';

interface EpisodePageClientProps {
    episode: Episode;
    series: Series | null;
    seriesSlug: string;
}

export function EpisodePageClient({ episode, series, seriesSlug }: EpisodePageClientProps) {
    const { userId, playbackUrl, urlLoading, urlError, gradient, canPlay, hasAccess, accessChecked, fetchPlaybackUrl } = useEpisodePage(episode, series);

    return (
        <AppShell heroMode>
            <section className={styles.heroSection}>
                {gradient && (
                    <>
                        <div
                            className={styles.gradientBase}
                            style={{ background: gradient.hero }}
                        />
                        <div
                            className={styles.gradientOrb}
                            style={{ backgroundColor: gradient.accent }}
                        />
                    </>
                )}
                <div className={styles.gradientFade} />
            </section>

            <motion.div
                className={styles.contentOverlay}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
            >
                {series && (
                    <Link href={`/series/${seriesSlug}`} className={styles.backLink}>
                        &larr; {series.title}
                    </Link>
                )}

                {canPlay && urlLoading && (
                    <div className="flex items-center gap-3 text-guillotine-text-secondary mb-8">
                        <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                        </svg>
                        <span className="text-sm">Loading video…</span>
                    </div>
                )}
                {canPlay && urlError && (
                    <p className="text-guillotine-text-secondary text-sm mb-8">Unable to load video. Please try again later.</p>
                )}
                {canPlay && (
                    <VideoPlayer
                        src={playbackUrl}
                        className="mb-8"
                        streamEventProps={{
                            episode_id: episode.id,
                            series_id: series?.id,
                            user_id: userId,
                        }}
                        onAuthError={fetchPlaybackUrl}
                    />
                )}

                <h1 className={styles.title}>{episode.title}</h1>
                <p className={styles.description}>{episode.description}</p>

                {episode.release_type === ReleaseType.FUNDRAISE &&
                    !episode.released && (
                        <div className={styles.fundraiseWrapper}>
                            <FundraiseProgress episode={episode} />
                        </div>
                    )}

                {accessChecked && episode.released && !hasAccess && series && (
                    <div className={styles.purchasePrompt}>
                        <p className={styles.purchaseText}>
                            Purchase this episode to watch.
                        </p>
                        <CheckoutButton
                            episode={episode}
                            creatorId={series.owner_id}
                            seriesSlug={seriesSlug}
                        />
                    </div>
                )}

                {!userId && episode.released && (
                    <div className={styles.signInPrompt}>
                        <p className={styles.signInText}>
                            Sign in to purchase and watch this episode.
                        </p>
                        <Link href="/sign-in" className={styles.signInLink}>
                            Sign in &rarr;
                        </Link>
                    </div>
                )}

            </motion.div>
        </AppShell>
    );
}
