export const styles = {
    overlay: 'fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm',
    card: 'w-full max-w-sm mx-4 rounded-2xl border border-white/10 bg-[rgba(20,20,22,0.95)] p-8 flex flex-col gap-6',
    title: 'text-lg font-semibold tracking-widest uppercase text-[#F0ECE5]',
    subtitle: 'text-sm text-[#8A8578] -mt-4',
    input: 'w-full rounded-lg border border-white/10 bg-black/40 px-4 py-3 text-[#F0ECE5] text-sm placeholder:text-[#8A8578] focus:outline-none focus:border-white/30 transition-colors',
    inputError: 'border-red-500/50 focus:border-red-500/70',
    errorText: 'text-xs text-red-400',
    button: 'w-full rounded-lg bg-[#F0ECE5] py-3 text-sm font-semibold text-black tracking-wide hover:bg-white transition-colors',
    buttonLoading: 'opacity-60 cursor-not-allowed',
} as const;
