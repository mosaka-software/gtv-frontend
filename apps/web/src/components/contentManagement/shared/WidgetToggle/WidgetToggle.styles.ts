export const styles = {
  row: 'flex items-center justify-between py-3 border-b border-white/8 last:border-b-0',
  info: 'flex flex-col gap-0.5',
  label: 'text-sm text-guillotine-text',
  description: 'text-xs text-guillotine-text-secondary',

  // Toggle switch
  switchTrack: 'relative w-9 h-5 rounded-full transition-colors duration-200 cursor-pointer shrink-0',
  switchTrackOn: 'bg-guillotine-accent',
  switchTrackOff: 'bg-white/15',
  switchThumb: 'absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200',
  switchThumbOn: 'translate-x-4',
  switchThumbOff: 'translate-x-0.5',
} as const;
