export const styles = {
  container: 'max-w-[1400px] mx-auto px-5 md:px-10 py-10',
  title: 'text-diamond font-[family-name:var(--font-display)] text-[18vw] md:text-[12vw] leading-none tracking-tight uppercase text-center mb-6 select-none',

  sectionLabel: 'text-sm uppercase tracking-[0.2em] text-guillotine-text font-semibold mb-4',

  // Create New section
  createSection: 'mb-12',
  createGrid: 'grid grid-cols-2 gap-4 md:gap-6',
  createCard: 'hover-glow flex flex-col items-center justify-center gap-4 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm h-48 md:h-56 text-guillotine-text-secondary cursor-pointer group',
  createIconWrap: 'w-12 h-12 rounded-full border border-guillotine-border flex items-center justify-center transition-colors duration-250 group-hover:border-guillotine-accent',
  createIcon: 'text-xl leading-none transition-colors duration-250 group-hover:text-guillotine-accent',
  createLabel: 'text-sm font-medium tracking-wide transition-colors duration-250 group-hover:text-guillotine-text',

  // Manage section
  manageSection: 'mb-12',
  manageCard: 'rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-5',
  manageGrid: 'flex flex-row gap-4 md:gap-6 overflow-x-auto pb-2',
  manageItemWrap: 'relative group/card shrink-0',
  editBtn: 'absolute top-2 right-2 z-10 w-8 h-8 rounded-full bg-black/60 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white opacity-100 md:opacity-0 group-hover/card:opacity-100 transition-opacity duration-200 hover:bg-black/80',
  emptyText: 'text-guillotine-text-secondary text-sm py-4',
  manageHeader: 'flex items-center justify-between mb-4',
  filterSelect: 'text-xs bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-guillotine-text-secondary focus:outline-none focus:border-white/25 transition-colors cursor-pointer',

  // Status badges
  badge: 'absolute top-2 left-2 z-10 px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide border',
  badgeActive: 'bg-green-500/20 text-green-400 border-green-500/30',
  badgeDraft: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  badgeHidden: 'bg-white/8 text-white/35 border-white/12',

  skeletonRow: 'flex flex-row gap-4 md:gap-6 pb-2',
} as const;
