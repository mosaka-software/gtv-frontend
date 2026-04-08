export const styles = {
  headerRow: 'flex items-center justify-between mb-6',
  title: 'text-2xl font-semibold tracking-tight text-guillotine-text',
  headerActions: 'flex items-center gap-2',

  actionBtn: 'px-3 py-1.5 rounded-lg text-xs font-medium border border-white/10 bg-white/5 text-guillotine-text-secondary hover:text-guillotine-text hover:bg-white/10 transition-colors cursor-pointer',

  error: 'mb-4 flex items-center justify-between gap-3 rounded-lg bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-400',
  errorDismiss: 'text-red-400 hover:text-red-300 cursor-pointer bg-transparent border-none p-0 text-lg leading-none',

  empty: 'flex flex-col items-center gap-4 py-16 text-guillotine-text-secondary',
  emptyText: 'text-sm',

  seasonList: 'flex flex-col gap-3',

  addSeasonRow: 'px-4 py-3 rounded-xl border border-white/10 bg-white/5',
} as const;
