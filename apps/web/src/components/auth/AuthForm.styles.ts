export const styles = {
  root: 'w-full max-w-sm',
  title: 'font-[family-name:var(--font-display)] text-diamond tracking-[4px] uppercase text-2xl mb-8 text-center',
  fieldGroup: 'space-y-4',
  label: 'block text-xs uppercase tracking-widest text-white mb-2',
  input: 'w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/15 text-white placeholder-white/30 focus:outline-none focus:border-white/40 transition-colors',
  error: 'text-red-400 text-sm',
  submitBtn: 'w-full py-3 rounded-full border border-white/60 bg-white/[0.05] text-white text-sm font-semibold tracking-wide hover:bg-white/10 hover:border-white/80 transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]',
  footer: 'mt-8 text-center text-xs text-white tracking-wide',
  footerLink: 'text-diamond font-semibold',
} as const;
