export const styles = {
  root: 'aperture-bg min-h-screen flex',

  // Sidebar
  sidebar: 'w-52 shrink-0 border-r border-white/8 pt-8 pb-6 flex flex-col gap-1 px-3',
  seriesTitle: 'text-xs font-semibold text-guillotine-text-secondary uppercase tracking-widest px-3 mb-4 truncate',
  navBtn: 'w-full text-left px-3 py-2 rounded-lg text-sm transition-colors duration-150 cursor-pointer',
  navBtnActive: 'bg-white/8 text-guillotine-text font-medium',
  navBtnInactive: 'text-guillotine-text-secondary hover:text-guillotine-text hover:bg-white/5',
  divider: 'my-3 border-t border-white/8',
  viewLiveLink: 'flex items-center gap-1.5 px-3 py-2 text-xs text-guillotine-text-secondary hover:text-guillotine-accent transition-colors',

  // Main content area
  main: 'flex-1 min-w-0 px-8 md:px-12 py-10',

  // Loading / error states
  centered: 'flex-1 flex items-center justify-center',
  errorText: 'text-red-400 text-sm',
  skeletonTitle: 'h-8 w-48 bg-white/5 rounded-lg animate-pulse mb-6',
  skeletonBlock: 'h-40 bg-white/5 rounded-xl animate-pulse',
} as const;
