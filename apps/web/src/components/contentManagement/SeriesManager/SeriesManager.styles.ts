export const styles = {
  root: 'aperture-bg min-h-screen flex flex-col md:flex-row',

  // Sidebar — horizontal scrollable tab bar on mobile, vertical column on md+
  sidebar: 'flex flex-row overflow-x-auto gap-1 px-3 pt-3 pb-2 border-b border-white/8 shrink-0 md:flex-col md:overflow-x-visible md:w-52 md:border-r md:border-b-0 md:pt-8 md:pb-6',
  seriesTitle: 'hidden md:block text-xs font-semibold text-guillotine-text-secondary uppercase tracking-widest px-3 mb-4 truncate',
  navBtn: 'shrink-0 whitespace-nowrap text-left px-3 py-2 rounded-lg text-sm transition-colors duration-150 cursor-pointer md:w-full',
  navBtnActive: 'bg-white/8 text-guillotine-text font-medium',
  navBtnInactive: 'text-guillotine-text-secondary hover:text-guillotine-text hover:bg-white/5',
  divider: 'hidden md:block my-3 border-t border-white/8',
  viewLiveLink: 'hidden md:flex items-center gap-1.5 px-3 py-2 text-xs text-guillotine-text-secondary hover:text-guillotine-accent transition-colors',

  // Main content area
  main: 'flex-1 min-w-0 px-4 md:px-8 lg:px-12 py-6 md:py-10',

  // Loading / error states
  centered: 'flex-1 flex items-center justify-center',
  errorText: 'text-red-400 text-sm',
  skeletonTitle: 'h-8 w-48 bg-white/5 rounded-lg animate-pulse mb-6',
  skeletonBlock: 'h-40 bg-white/5 rounded-xl animate-pulse',
} as const;
