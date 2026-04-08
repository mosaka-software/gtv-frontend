export const styles = {
  row: 'flex items-start gap-3 px-4 py-3 rounded-xl border border-white/8 bg-white/[0.03] hover:bg-white/[0.06] transition-colors group',

  // Reorder controls
  reorderCol: 'flex flex-col gap-0.5 pt-0.5 shrink-0',
  reorderBtn: 'p-0.5 rounded text-guillotine-text-secondary hover:text-guillotine-text disabled:opacity-20 disabled:cursor-not-allowed transition-colors cursor-pointer bg-transparent border-none',

  // Info
  info: 'flex-1 min-w-0',
  episodeTitle: 'text-sm font-medium text-guillotine-text truncate',
  description: 'text-xs text-guillotine-text-secondary mt-0.5 line-clamp-1',
  meta: 'flex items-center gap-2 mt-1.5 flex-wrap',

  // Status badges
  badge: 'inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium',
  badgeReleased: 'bg-green-500/15 text-green-400',
  badgeScheduled: 'bg-blue-500/15 text-blue-400',
  badgeFundraising: 'bg-yellow-500/15 text-yellow-400',
  badgeHidden: 'bg-gray-500/15 text-gray-400',
  badgeDraft: 'bg-white/10 text-guillotine-text-secondary',
  metaTag: 'text-[10px] text-guillotine-text-secondary',

  // Actions
  actions: 'flex items-center gap-1 shrink-0',
  actionBtn: 'px-2.5 py-1 rounded-md text-xs text-guillotine-text-secondary hover:text-guillotine-text hover:bg-white/8 transition-colors cursor-pointer bg-transparent border-none',
  deleteBtn: 'hover:text-red-400',

  // Inline delete confirm
  confirmRow: 'flex items-center gap-1.5',
  confirmText: 'text-xs text-guillotine-text-secondary',
  confirmYes: 'px-2 py-0.5 rounded text-xs text-red-400 hover:bg-red-500/10 cursor-pointer bg-transparent border-none transition-colors',
  confirmNo: 'px-2 py-0.5 rounded text-xs text-guillotine-text-secondary hover:bg-white/8 cursor-pointer bg-transparent border-none transition-colors',
} as const;
