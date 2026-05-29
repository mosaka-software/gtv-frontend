'use client';

import { useEffect } from 'react';
import type { Episode } from '@guillotine/shared';
import { formatPrice, parseReleaseKwargs, analyticsService } from '@guillotine/shared';

interface FundraiseProgressProps {
    episode: Episode;
}

export function FundraiseProgress({ episode }: FundraiseProgressProps) {
    const releaseKwargs = parseReleaseKwargs(episode.release_kwargs);
    const goal = releaseKwargs.fundraise_amount ?? 0;
    // Backend returns fundraise_progress as a 0..1 ratio and fundraise_raised as cents.
    const ratio = episode.fundraise_progress ?? 0;
    const raisedCents =
        episode.fundraise_raised ?? Math.round(ratio * goal);
    const percentage = Math.min(Math.max(ratio * 100, 0), 100);

    // Impression event — fires every time the component mounts (typically once
    // per episode-page view). Lets us measure how often anyone actually sees a
    // fundraise widget vs. how much it converts.
    useEffect(() => {
        analyticsService.track('fundraise_progress_viewed', {
            episode_id: episode.id,
            series_id: episode.series_id,
            goal_cents: goal,
            raised_cents: raisedCents,
            percentage: Math.round(percentage),
        });
    }, [episode.id, episode.series_id, goal, raisedCents, percentage]);

    return (
        <div className="p-5 rounded-xl bg-guillotine-bg-secondary/50">
            <h4 className="text-sm font-medium text-guillotine-text-secondary mb-3">
                Fundraising Progress
            </h4>
            <div className="w-full bg-guillotine-bg-secondary rounded-full h-3 mb-3">
                <div
                    className="bg-guillotine-accent h-3 rounded-full transition-all duration-500"
                    style={{ width: `${percentage}%` }}
                />
            </div>
            <div className="flex justify-between text-sm">
                <span className="text-guillotine-text">
                    {formatPrice(raisedCents)} raised
                </span>
                <span className="text-guillotine-text-secondary">
                    {formatPrice(goal)} goal
                </span>
            </div>
        </div>
    );
}
