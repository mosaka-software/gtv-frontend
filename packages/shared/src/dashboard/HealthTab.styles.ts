export const styles = {
    grid: 'grid grid-cols-2 md:grid-cols-4 gap-3',
    errorList: 'flex flex-col gap-2 mt-2',
    errorRow: 'flex flex-col gap-0.5 rounded-lg border border-white/8 bg-[#1A1A1A] px-4 py-3',
    errorType: 'text-xs font-semibold text-red-400 uppercase tracking-wide',
    errorMsg: 'text-sm text-[#F0ECE5] leading-snug',
    errorMeta: 'text-xs text-[#8A8578]',
    emptyErrors: 'text-sm text-[#8A8578] py-8 text-center',
} as const;
