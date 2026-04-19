'use client';

interface RetentionRowProps {
    label: string;
    pct: number | null;
}

function RetentionRow({ label, pct }: RetentionRowProps) {
    const display = pct == null ? '—' : `${pct}%`;
    const barWidth = pct == null ? 0 : Math.min(pct, 100);

    return (
        <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
                <span className="text-xs font-medium tracking-widest uppercase text-[#8A8578]">{label}</span>
                <span className="text-sm font-semibold text-[#F0ECE5] tabular-nums">{display}</span>
            </div>
            <div className="h-1 w-full rounded-full bg-white/8 overflow-hidden">
                <div
                    className="h-full rounded-full bg-[#9BA690] transition-all duration-700"
                    style={{ width: `${barWidth}%` }}
                />
            </div>
        </div>
    );
}

interface RetentionGridProps {
    d1: number | null;
    d7: number | null;
    d30: number | null;
    m1: number | null;
}

export function RetentionGrid({ d1, d7, d30, m1 }: RetentionGridProps) {
    return (
        <div className="rounded-xl border border-white/8 bg-[#1A1A1A] px-5 py-4 flex flex-col gap-4">
            <p className="text-xs font-medium tracking-widest uppercase text-[#8A8578]">Bounded Retention</p>
            <div className="flex flex-col gap-3">
                <RetentionRow label="D1" pct={d1} />
                <RetentionRow label="D7" pct={d7} />
                <RetentionRow label="D30" pct={d30} />
                <RetentionRow label="M1" pct={m1} />
            </div>
        </div>
    );
}
