'use client';

import { MetricCard } from './MetricCard';
import { styles } from './HealthTab.styles';
import type { SystemMetricsResponse } from '../services/analytics';

interface HealthTabProps {
    data: SystemMetricsResponse | undefined;
    loading: boolean;
}

function formatTs(ts: number): string {
    return new Date(ts * 1000).toLocaleString();
}

function Placeholder() {
    return <div className="h-20 rounded-xl bg-white/4 animate-pulse" />;
}

export function HealthTab({ data, loading }: HealthTabProps) {
    if (loading || !data) {
        return (
            <div className="flex flex-col gap-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[1, 2, 3, 4].map(i => <Placeholder key={i} />)}
                </div>
            </div>
        );
    }

    const successRate = Math.max(0, 100 - data.error_rate_pct);
    const isHealthy = data.total_errors_24h === 0;

    return (
        <div className="flex flex-col gap-8">
            <div
                className={`${styles.statusBanner} ${isHealthy ? 'bg-green-950/60 text-green-400 border border-green-800/40' : 'bg-red-950/60 text-red-400 border border-red-800/40'}`}
            >
                <span className={`${styles.statusDot} ${isHealthy ? 'bg-green-400' : 'bg-red-400'}`} />
                {isHealthy
                    ? 'All systems operational'
                    : `${data.total_errors_24h} error${data.total_errors_24h !== 1 ? 's' : ''} in the last 24 hours`}
            </div>

            <div className="flex flex-col gap-4">
                <p className="text-xs font-medium tracking-widest uppercase text-[#8A8578]">System Health (24h)</p>
                <div className={styles.grid}>
                    <MetricCard label="Total Events" value={data.total_events_24h.toLocaleString()} sub="Last 24 hours" />
                    <MetricCard label="Errors" value={data.total_errors_24h.toLocaleString()} sub="Last 24 hours" />
                    <MetricCard label="Errors (7d)" value={data.total_errors_7d.toLocaleString()} sub="Last 7 days" />
                    <MetricCard
                        label="Success Rate"
                        value={`${successRate.toFixed(1)}%`}
                        sub={`Error rate: ${data.error_rate_pct.toFixed(2)}%`}
                    />
                </div>
            </div>

            <div className="flex flex-col gap-3">
                <p className="text-xs font-medium tracking-widest uppercase text-[#8A8578]">Recent Errors</p>
                {data.recent_errors.length === 0 ? (
                    <p className={styles.emptyErrors}>No errors logged — all clear</p>
                ) : (
                    <div className={styles.errorList}>
                        {data.recent_errors.map((err) => (
                            <div key={err.id} className={styles.errorRow}>
                                <span className={styles.errorType}>{err.error_type}</span>
                                <span className={styles.errorMsg}>{err.error_message}</span>
                                <span className={styles.errorMeta}>
                                    {err.endpoint ? `${err.endpoint} · ` : ''}
                                    {err.user_id ? `user:${err.user_id} · ` : ''}
                                    {formatTs(err.created_ts)}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
