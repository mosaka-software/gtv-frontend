export const styles = {
    page: 'min-h-screen bg-black text-[#F0ECE5] flex flex-col',
    header: 'px-6 md:px-12 pt-10 pb-6 flex items-end justify-between border-b border-white/8',
    wordmark: 'text-xs tracking-[0.3em] uppercase text-[#8A8578]',
    title: 'text-2xl font-bold tracking-tight',
    tabBar: 'flex gap-0 border-b border-white/8 px-6 md:px-12',
    tab: 'px-5 py-3 text-sm font-medium tracking-wide border-b-2 transition-colors cursor-pointer',
    tabActive: 'border-[#F0ECE5] text-[#F0ECE5]',
    tabInactive: 'border-transparent text-[#8A8578] hover:text-[#F0ECE5]',
    content: 'flex-1 px-6 md:px-12 py-8',
    refreshRow: 'flex items-center justify-end mb-6',
    refreshBtn: 'text-xs text-[#8A8578] hover:text-[#F0ECE5] transition-colors px-3 py-1.5 rounded-md border border-white/8 hover:border-white/20',
} as const;
