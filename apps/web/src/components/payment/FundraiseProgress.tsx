'use client';

import type { Episode } from '@guillotine/shared';
import { formatPrice, parseReleaseKwargs } from '@guillotine/shared';

interface FundraiseProgressProps {
    episode: Episode;
}

export function FundraiseProgress({ episode }: FundraiseProgressProps) {
    const releaseKwargs = parseReleaseKwargs(episode.release_kwargs);
    const goal = releaseKwargs.fundraise_amount ?? 0;
    const progress = episode.fundraise_progress ?? 0;
    const percentage = goal > 0 ? Math.min((progress / goal) * 100, 100) : 0;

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
                    {formatPrice(progress)} raised
                </span>
                <span className="text-guillotine-text-secondary">
                    {formatPrice(goal)} goal
                </span>
            </div>
        </div>
    );
}
