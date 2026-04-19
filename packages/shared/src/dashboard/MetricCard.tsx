'use client';

import { styles } from './MetricCard.styles';

interface MetricCardProps {
    label: string;
    value: string | number;
    sub?: string;
    growth?: number | null;
}

export function MetricCard({ label, value, sub, growth }: MetricCardProps) {
    const growthStyle =
        growth == null
            ? styles.growthNeutral
            : growth > 0
            ? styles.growthPositive
            : styles.growthNegative;

    const growthLabel =
        growth != null
            ? `${growth > 0 ? '+' : ''}${growth}% MoM`
            : null;

    return (
        <div className={styles.card}>
            <p className={styles.label}>{label}</p>
            <p className={styles.value}>{value}</p>
            {(sub || growthLabel) && (
                <p className={`${styles.sub} ${growthLabel ? growthStyle : ''}`}>
                    {growthLabel ?? sub}
                </p>
            )}
        </div>
    );
}
