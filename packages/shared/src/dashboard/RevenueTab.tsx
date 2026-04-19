'use client';

import { MetricCard } from './MetricCard';
import { styles } from './RevenueTab.styles';
import type { RevenueMetricsResponse } from '../services/analytics';

interface RevenueTabProps {
    data: RevenueMetricsResponse | undefined;
    loading: boolean;
}

function centsToUSD(cents: number): string {
    if (cents === 0) return '$0';
    const dollars = cents / 100;
    if (dollars >= 1_000_000) return `$${(dollars / 1_000_000).toFixed(2)}M`;
    if (dollars >= 1_000) return `$${(dollars / 1_000).toFixed(1)}k`;
    return `$${dollars.toFixed(2)}`;
}

function Placeholder() {
    return <div className="h-20 rounded-xl bg-white/4 animate-pulse" />;
}

export function RevenueTab({ data, loading }: RevenueTabProps) {
    if (loading || !data) {
        return (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {[1, 2, 3, 4, 5, 6].map(i => <Placeholder key={i} />)}
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-4">
                <p className="text-xs font-medium tracking-widest uppercase text-[#8A8578]">Revenue</p>
                <div className={styles.grid}>
                    <MetricCard
                        label="ARR"
                        value={centsToUSD(data.arr_cents)}
                        sub="Annual Recurring Revenue"
                    />
                    <MetricCard
                        label="MRR"
                        value={centsToUSD(data.mrr_cents)}
                        growth={data.monthly_growth_pct}
                    />
                    <MetricCard
                        label="Total Revenue"
                        value={centsToUSD(data.total_revenue_cents)}
                        sub="All time"
                    />
                </div>
            </div>

            <div className="flex flex-col gap-4">
                <p className="text-xs font-medium tracking-widest uppercase text-[#8A8578]">Customers</p>
                <div className={styles.grid}>
                    <MetricCard
                        label="Avg. Contract Value"
                        value={centsToUSD(data.avg_contract_value_cents)}
                        sub="Per customer, all time"
                    />
                    <MetricCard
                        label="Total Customers"
                        value={data.total_customers.toLocaleString()}
                        sub="Unique paying"
                    />
                    <MetricCard
                        label="Total Transactions"
                        value={data.total_transactions.toLocaleString()}
                        sub="All time"
                    />
                </div>
            </div>
        </div>
    );
}
