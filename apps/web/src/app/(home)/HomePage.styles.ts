export const styles = {
  heroSkeleton: 'h-[85vh] md:h-[90vh] bg-guillotine-bg-secondary animate-pulse',
  shelfSkeleton: 'px-5 md:px-10 py-10',
  cardSkeleton: 'w-[160px] md:w-[200px] aspect-[2/3] shrink-0 rounded-xl',
  blurredContent: 'blur-sm pointer-events-none select-none',
  downloadSection: 'max-w-2xl mx-auto px-4 pb-16',
  emptyText: 'text-guillotine-text-secondary text-center py-16',
  searchResults: 'pt-20 md:pt-24 px-5 md:px-10',
} as const;
