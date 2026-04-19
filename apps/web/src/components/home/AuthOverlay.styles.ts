export const styles = {
  backdrop: 'fixed inset-0 z-40 flex items-center justify-center bg-black/30 backdrop-blur-sm',
  card: 'border border-white/10 bg-white/[0.03] backdrop-blur-xl rounded-2xl p-8 max-w-sm w-full mx-4 text-center',
  title: 'font-[family-name:var(--font-display)] text-diamond tracking-[4px] uppercase text-xl mb-2',
  subtitle: 'text-guillotine-text-secondary text-sm mb-8 leading-relaxed',
  buttonGroup: 'flex flex-col gap-3',
  primaryBtn: 'w-full py-2.5 rounded-full border border-guillotine-accent/50 bg-guillotine-accent/[0.08] text-guillotine-accent text-sm font-semibold tracking-wide hover:bg-guillotine-accent/15 hover:border-guillotine-accent/70 transition-all duration-200 cursor-pointer',
  secondaryBtn: 'w-full py-2.5 rounded-full border border-white/15 bg-white/[0.04] text-guillotine-text text-sm font-medium tracking-wide hover:bg-white/8 hover:border-white/25 transition-all duration-200 cursor-pointer',
} as const;
