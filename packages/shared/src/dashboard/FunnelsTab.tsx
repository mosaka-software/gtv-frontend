'use client';

import { MetricCard } from './MetricCard';
import { styles } from './RevenueTab.styles';
import type { FunnelMetricsResponse } from '../services/analytics';

interface FunnelsTabProps {
    data: FunnelMetricsResponse | undefined;
    loading: boolean;
}

function Placeholder() {
    return <div className="h-20 rounded-xl bg-white/4 animate-pulse" />;
}

/** Conversion percentage between two funnel steps. Returns null when the
 *  numerator is zero (no data yet) so the UI can show "—" instead of "0%". */
function pct(num: number, denom: number): string | null {
    if (num === 0 && denom === 0) return null;
    if (denom === 0) return null;
    return `${Math.round((num / denom) * 100)}%`;
}

function FunnelRow({
    title,
    steps,
}: {
    title: string;
    steps: { label: string; value: number }[];
}) {
    return (
        <div className="flex flex-col gap-4">
            <p className="text-xs font-medium tracking-widest uppercase text-[#8A8578]">
                {title}
            </p>
            <div className={styles.grid}>
                {steps.map((step, i) => {
                    // Sub-label shows the conversion vs. the previous step.
                    const prev = i > 0 ? steps[i - 1].value : null;
                    const conv = prev != null ? pct(step.value, prev) : null;
                    const sub = i === 0
                        ? 'top of funnel'
                        : conv
                            ? `${conv} from ${steps[i - 1].label.toLowerCase()}`
                            : 'no prior step yet';
                    return (
                        <MetricCard
                            key={step.label}
                            label={step.label}
                            value={step.value.toLocaleString()}
                            sub={sub}
                        />
                    );
                })}
            </div>
        </div>
    );
}

export function FunnelsTab({ data, loading }: FunnelsTabProps) {
    if (loading || !data) {
        return (
            <div className={styles.grid}>
                {[1, 2, 3, 4, 5, 6].map(i => <Placeholder key={i} />)}
            </div>
        );
    }

    const hours = Math.round(data.window_seconds / 3600);

    return (
        <div className="flex flex-col gap-8">
            <p className="text-xs text-[#8A8578]">
                Rolling {hours}h window. Conversions are step-over-previous-step;
                drops between adjacent steps point to where users fall out.
            </p>

            <FunnelRow
                title="Signup"
                steps={[
                    { label: 'Signup Started', value: data.signup_started },
                    { label: 'Signup Completed', value: data.signup_completed },
                ]}
            />

            <FunnelRow
                title="Maker Activation"
                steps={[
                    { label: 'Series Created', value: data.series_created },
                    { label: 'Upload Started', value: data.episode_upload_started },
                    { label: 'Upload Succeeded', value: data.episode_upload_succeeded },
                    { label: 'Episode Published', value: data.episode_published },
                ]}
            />

            <FunnelRow
                title="Viewer"
                steps={[
                    { label: 'Series Page Viewed', value: data.series_page_viewed },
                    { label: 'Episode Page Viewed', value: data.episode_page_viewed },
                    { label: 'Stream Started', value: data.episode_stream_started },
                ]}
            />

            <FunnelRow
                title="Purchase"
                steps={[
                    { label: 'Checkout Started', value: data.checkout_started },
                    { label: 'Checkout Redirected', value: data.checkout_redirected },
                    { label: 'Payment Completed', value: data.payment_completed },
                ]}
            />

            <FunnelRow
                title="Crowdfund Visibility"
                steps={[
                    { label: 'Fundraise Widget Viewed', value: data.fundraise_progress_viewed },
                ]}
            />
        </div>
    );
}
