export const styles = {
  container: 'max-w-[1400px] mx-auto px-5 md:px-10 py-10',
  header: 'mb-8',
  title: 'text-2xl md:text-3xl font-bold tracking-tight',
  subtitle: 'text-guillotine-text-secondary mt-1',
  grid: 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6',
  newSeriesCard: 'aspect-[2/3] rounded-xl border-2 border-dashed border-guillotine-border flex flex-col items-center justify-center gap-2 text-guillotine-text-secondary hover:border-guillotine-accent hover:text-guillotine-accent transition-colors cursor-pointer',
  newSeriesIcon: 'text-3xl',
  newSeriesLabel: 'text-sm font-medium',
  emptyText: 'text-guillotine-text-secondary text-center py-16',
} as const;
