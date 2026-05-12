export const styles = {
    container: 'relative',
    bellBtn: 'hover-glow-soft bg-transparent border-none text-guillotine-accent flex items-center justify-center cursor-pointer p-1.5 rounded-lg transition-all duration-200 hover:text-[#a0a8e0] relative',
    dot: 'absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 pointer-events-none',
    dropdown: 'absolute right-0 top-full mt-3 w-80 bg-black/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50',
    dropdownHeader: 'px-4 py-3 border-b border-white/5 flex items-center justify-between',
    dropdownTitle: 'text-xs font-semibold uppercase tracking-widest text-guillotine-text-secondary',
    list: 'overflow-y-auto max-h-80',
    empty: 'px-4 py-10 text-center text-guillotine-text-secondary text-sm leading-relaxed',
} as const;
