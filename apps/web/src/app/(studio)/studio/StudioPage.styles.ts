export const styles = {
  container: 'max-w-[1400px] mx-auto px-5 md:px-10 py-10',
  title: 'text-3xl md:text-4xl font-bold tracking-tight text-center mb-10',

  sectionLabel: 'text-xs uppercase tracking-widest text-guillotine-text-secondary mb-4',

  // Create New section
  createSection: 'mb-12',
  createGrid: 'grid grid-cols-2 gap-4 md:gap-6',
  createCard: 'flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-guillotine-border h-[42vh] text-guillotine-text-secondary hover:border-guillotine-accent hover:text-guillotine-accent transition-colors cursor-pointer',
  createIcon: 'text-4xl leading-none',
  createLabel: 'text-sm font-medium tracking-wide',

  // Manage section
  manageSection: 'mb-12',
  manageGrid: 'flex flex-row gap-4 md:gap-6 overflow-x-auto pb-2',
  emptyText: 'text-guillotine-text-secondary text-sm py-6',

  skeletonRow: 'flex flex-row gap-4 md:gap-6 pb-2',
} as const;
