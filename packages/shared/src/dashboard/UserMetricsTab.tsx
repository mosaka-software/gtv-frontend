'use client';

import { MetricCard } from './MetricCard';
import { RetentionGrid } from './RetentionGrid';
import { styles } from './UserMetricsTab.styles';
import type { UserMetricsResponse } from '../services/analytics';

interface UserMetricsTabProps {
    data: UserMetricsResponse | undefined;
    loading: boolean;
}

function Placeholder() {
    return (
        <div className="h-20 rounded-xl bg-white/4 animate-pulse" />
    );
}

export function UserMetricsTab({ data, loading }: UserMetricsTabProps) {
    if (loading || !data) {
        return (
            <div className="flex flex-col gap-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[1, 2, 3, 4].map(i => <Placeholder key={i} />)}
                </div>
                <Placeholder />
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-8">
            <div className={styles.section}>
                <p className={styles.sectionTitle}>Active Users</p>
                <div className={styles.grid}>
                    <MetricCard label="Daily Active" value={data.dau.toLocaleString()} />
                    <MetricCard label="Weekly Active" value={data.wau.toLocaleString()} />
                    <MetricCard
                        label="Monthly Active"
                        value={data.mau.toLocaleString()}
                        growth={data.monthly_growth_pct}
                    />
                    <MetricCard label="Total Users" value={data.total_users.toLocaleString()} />
                </div>
            </div>

            <div className={styles.section}>
                <p className={styles.sectionTitle}>Retention</p>
                <RetentionGrid
                    d1={data.d1_retention_pct}
                    d7={data.d7_retention_pct}
                    d30={data.d30_retention_pct}
                    m1={data.m1_retention_pct}
                />
            </div>
        </div>
    );
}
