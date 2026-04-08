export const styles = {
  overlay: 'fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4',

  modal: 'w-full max-w-md rounded-2xl border border-white/10 bg-guillotine-bg-elevated backdrop-blur-xl shadow-2xl',
  header: 'flex items-center justify-between px-6 py-4 border-b border-white/8',
  headerTitle: 'text-base font-semibold text-guillotine-text',
  closeBtn: 'text-guillotine-text-secondary hover:text-guillotine-text transition-colors cursor-pointer bg-transparent border-none text-xl leading-none p-1',

  body: 'px-6 py-5 flex flex-col gap-4',
  error: 'rounded-lg bg-red-500/10 border border-red-500/20 px-3 py-2 text-sm text-red-400',

  field: 'flex flex-col gap-1.5',
  label: 'text-xs font-medium uppercase tracking-widest text-guillotine-text-secondary',
  input: 'w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-guillotine-text placeholder-guillotine-text-secondary focus:outline-none focus:border-guillotine-accent transition-colors',
  textarea: 'w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-guillotine-text placeholder-guillotine-text-secondary focus:outline-none focus:border-guillotine-accent transition-colors resize-none',
  select: 'w-full bg-guillotine-bg-elevated border border-white/10 rounded-lg px-3 py-2 text-sm text-guillotine-text focus:outline-none focus:border-guillotine-accent transition-colors',

  checkRow: 'flex items-center gap-2 cursor-pointer',
  checkLabel: 'text-sm text-guillotine-text',
  checkInput: 'accent-guillotine-accent',

  footer: 'flex items-center justify-end gap-2 px-6 py-4 border-t border-white/8',
  cancelBtn: 'px-4 py-2 rounded-lg text-sm text-guillotine-text-secondary hover:text-guillotine-text hover:bg-white/8 transition-colors cursor-pointer bg-transparent border-none',
  saveBtn: 'px-4 py-2 rounded-lg text-sm font-medium bg-guillotine-accent text-black hover:bg-guillotine-accent-hover transition-colors cursor-pointer border-none disabled:opacity-50',
} as const;
