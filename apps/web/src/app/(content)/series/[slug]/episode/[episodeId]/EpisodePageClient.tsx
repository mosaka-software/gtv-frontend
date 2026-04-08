'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import type { Episode, Series } from '@guillotine/shared';
import { ReleaseType } from '@guillotine/shared';
import { AppShell } from '@/components/layout/AppShell';
import { VideoPlayer } from '@/components/video/VideoPlayer';
import { CheckoutButton } from '@/components/payment/CheckoutButton';
import { FundraiseProgress } from '@/components/payment/FundraiseProgress';
import { AppDownloadBanner } from '@/components/shared/AppDownloadBanner';
import { useEpisodePage } from './useEpisodePage';
import { styles } from './EpisodePage.styles';

interface EpisodePageClientProps {
    episode: Episode;
    series: Series | null;
    seriesSlug: string;
}

export function EpisodePageClient({ episode, series, seriesSlug }: EpisodePageClientProps) {
    const { userId, playbackUrl, gradient, canPlay } = useEpisodePage(episode, series);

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

                {canPlay && <VideoPlayer src={playbackUrl} className="mb-8" />}

                <h1 className={styles.title}>{episode.title}</h1>
                <p className={styles.description}>{episode.description}</p>

                {episode.release_type === ReleaseType.FUNDRAISE &&
                    !episode.released && (
                        <div className={styles.fundraiseWrapper}>
                            <FundraiseProgress episode={episode} />
                        </div>
                    )}

                {episode.released && !episode.has_access && series && (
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

                <div className={styles.downloadBanner}>
                    <AppDownloadBanner />
                </div>
            </motion.div>
        </AppShell>
    );
}
