export const styles = {
  signInLink: 'text-sm text-guillotine-accent hover:text-guillotine-accent-hover transition-colors',
  container: 'relative',
  avatar: 'w-8 h-8 rounded-full bg-guillotine-accent/20 text-guillotine-accent text-sm font-medium flex items-center justify-center cursor-pointer border-none transition-colors hover:bg-guillotine-accent/30',
  dropdown: 'absolute right-0 top-full mt-2 min-w-[160px] rounded-xl bg-guillotine-bg-secondary border border-guillotine-border shadow-lg py-1 z-50',
  dropdownItem: 'w-full text-left px-4 py-2 text-sm text-guillotine-text hover:bg-white/5 transition-colors border-none bg-transparent cursor-pointer',
} as const;
