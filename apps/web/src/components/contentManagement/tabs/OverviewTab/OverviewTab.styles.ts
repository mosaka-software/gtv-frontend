export const styles = {
  title: 'text-2xl font-semibold tracking-tight text-guillotine-text mb-1',
  slug: 'text-sm text-guillotine-text-secondary mb-6',
  actions: 'flex items-center gap-3 mb-10',
  actionLink: 'px-4 py-2 rounded-lg text-sm font-medium border border-white/10 bg-white/5 text-guillotine-text hover:bg-white/10 transition-colors',
  statsCard: 'rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-6',
  statsPlaceholder: 'text-sm text-guillotine-text-secondary',
  hideBtn: 'px-4 py-2 rounded-lg text-sm font-medium border border-red-400/30 bg-red-400/[0.05] text-red-300/80 hover:bg-red-400/10 hover:border-red-400/50 hover:text-red-300 transition-colors cursor-pointer',
  hiddenBadge: 'px-3 py-1.5 rounded-lg text-xs font-medium border border-white/10 bg-white/5 text-white/30 tracking-wide',
  deleteBtn: 'px-4 py-2 rounded-lg text-sm font-medium border border-white/10 bg-transparent text-white/20 hover:text-red-300/60 hover:border-red-400/20 transition-colors cursor-pointer',
} as const;
