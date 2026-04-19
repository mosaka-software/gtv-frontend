export const styles = {
  header: 'fixed top-0 left-0 right-0 h-14 md:h-16 flex items-center justify-between px-4 md:px-8 z-50 transition-all duration-300',
  headerScrolled: 'bg-black/20 backdrop-blur-xl border-b border-white/5',
  headerTransparent: 'bg-transparent border-b border-transparent',
  logo: 'hover-glow-soft text-diamond font-[family-name:var(--font-display)] text-base no-underline tracking-[3px] uppercase px-2 py-1 rounded-md',
  navRight: 'flex items-center gap-4',
  createLink: 'hover-glow no-underline text-xs font-semibold tracking-[0.5px] text-guillotine-accent px-3.5 py-1.5 rounded-2xl border border-guillotine-accent/30 bg-guillotine-accent/[0.08] transition-all duration-200 hover:bg-guillotine-accent/15 hover:border-guillotine-accent/50 cursor-pointer disabled:opacity-50 disabled:cursor-default',
  searchBtn: 'hover-glow-soft bg-transparent border-none text-guillotine-accent flex items-center justify-center cursor-pointer p-1.5 rounded-lg transition-all duration-200 hover:text-[#a0a8e0]',
  searchInput: 'bg-transparent border border-guillotine-border rounded-2xl text-guillotine-text text-sm font-light px-4 py-1 outline-none w-[180px] h-8 transition-colors duration-200 placeholder:text-guillotine-text-secondary focus:border-guillotine-accent',
} as const;
