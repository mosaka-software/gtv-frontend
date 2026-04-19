export const styles = {
  backdrop: 'fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4',
  card: 'border border-white/10 bg-white/[0.03] backdrop-blur-xl rounded-2xl p-8 max-w-sm w-full text-center relative',
  closeBtn: 'absolute top-4 right-4 p-1.5 rounded-full text-guillotine-text-secondary hover:text-guillotine-text hover:bg-white/5 transition-colors cursor-pointer',
  title: 'font-[family-name:var(--font-display)] text-diamond tracking-[4px] uppercase text-xl mb-3',
  body: 'text-guillotine-text-secondary text-sm leading-relaxed mb-6',
  input: 'w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/15 text-white placeholder-white/30 focus:outline-none focus:border-white/40 transition-colors mb-3',
  submitBtn: 'w-full py-2.5 rounded-full border border-white/60 bg-white/[0.05] text-white text-sm font-semibold tracking-wide hover:bg-white/10 hover:border-white/80 transition-all duration-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed',
  successText: 'text-guillotine-text text-sm leading-relaxed',
  error: 'text-red-400 text-xs mb-3',
} as const;
