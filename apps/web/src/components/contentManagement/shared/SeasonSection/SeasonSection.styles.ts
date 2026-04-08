export const styles = {
  section: 'rounded-xl border border-white/8 bg-white/[0.02] overflow-hidden',

  header: 'flex items-center gap-2 px-4 py-3 border-b border-white/8',
  collapseBtn: 'p-1 rounded text-guillotine-text-secondary hover:text-guillotine-text transition-colors cursor-pointer bg-transparent border-none shrink-0',
  collapseBtnIcon: 'transition-transform duration-150',
  collapseBtnIconCollapsed: '-rotate-90',

  seasonName: 'text-sm font-medium text-guillotine-text flex-1 min-w-0 truncate',
  seasonCount: 'text-xs text-guillotine-text-secondary shrink-0',

  renameInput: 'flex-1 bg-transparent text-sm text-guillotine-text border-b border-guillotine-accent focus:outline-none',

  seasonActions: 'flex items-center gap-1 shrink-0',
  seasonActionBtn: 'px-2 py-0.5 rounded text-xs text-guillotine-text-secondary hover:text-guillotine-text hover:bg-white/8 transition-colors cursor-pointer bg-transparent border-none disabled:opacity-30 disabled:cursor-not-allowed',
  seasonDeleteBtn: 'hover:text-red-400',

  confirmRow: 'flex items-center gap-1.5',
  confirmText: 'text-xs text-guillotine-text-secondary',
  confirmYes: 'px-2 py-0.5 rounded text-xs text-red-400 hover:bg-red-500/10 cursor-pointer bg-transparent border-none',
  confirmNo: 'px-2 py-0.5 rounded text-xs text-guillotine-text-secondary hover:bg-white/8 cursor-pointer bg-transparent border-none',

  episodeList: 'flex flex-col gap-1.5 p-2',
  emptySection: 'px-4 py-6 text-xs text-guillotine-text-secondary text-center',
} as const;
