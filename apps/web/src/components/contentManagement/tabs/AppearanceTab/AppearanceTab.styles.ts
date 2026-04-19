export const styles = {
  root: 'flex flex-col gap-8 pb-24',

  title: 'text-2xl font-semibold tracking-tight text-guillotine-text',

  // Two-column editor layout
  editorLayout: 'grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-8 items-start',

  // Grid editor (left)
  gridSection: 'min-w-0',
  sectionTitle: 'text-xs font-semibold uppercase tracking-widest text-guillotine-text-secondary mb-1',
  sectionDesc: 'text-xs text-guillotine-text-secondary mb-4',

  gridEditor: [
    'rounded-xl border border-white/10 bg-white/[0.02] p-2 min-h-[300px]',
    // react-grid-layout item styles
    '[&_.react-grid-item.react-grid-placeholder]:bg-white/10 [&_.react-grid-item.react-grid-placeholder]:rounded-xl',
    '[&_.react-resizable-handle]:opacity-30 [&_.react-grid-item:hover_.react-resizable-handle]:opacity-100',
    '[&_.react-resizable-handle-se:after]:border-r-[rgba(130,140,220,0.7)] [&_.react-resizable-handle-se:after]:border-b-[rgba(130,140,220,0.7)]',
  ].join(' '),

  // Widget placeholder cards in the editor
  widgetCard: [
    'flex flex-col items-center justify-center gap-1 rounded-xl',
    'border border-white/10 bg-white/5 backdrop-blur-sm',
    'cursor-grab active:cursor-grabbing select-none',
    'transition-[border-color,box-shadow] duration-150',
    'hover:border-[rgba(130,140,220,0.4)] hover:shadow-[0_0_12px_rgba(130,140,220,0.15)]',
  ].join(' '),
  widgetCardLabel: 'text-xs font-semibold uppercase tracking-wider text-guillotine-text',
  widgetCardSize: 'text-[10px] text-guillotine-text-secondary',

  // Controls panel (right)
  controlsPanel: 'flex flex-col gap-6',
  controlSection: 'rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-5',

  // Cover image
  coverPreview: 'w-full aspect-[16/9] rounded-lg bg-white/5 border border-white/10 overflow-hidden flex items-center justify-center mb-3',
  coverImg: 'w-full h-full object-cover',
  coverPlaceholder: 'text-xs text-guillotine-text-secondary',
  uploadError: 'text-xs text-red-400 mb-2',
  fileInput: 'hidden',
  uploadBtn: 'block w-full text-center py-2 rounded-lg text-sm font-medium border border-white/10 bg-white/5 text-guillotine-text hover:bg-white/10 transition-colors cursor-pointer',
  uploadBtnDisabled: 'opacity-50 cursor-not-allowed',

  // Widget toggles
  toggleList: 'flex flex-col gap-1',
  toggleRow: 'flex items-center gap-3 py-2.5 cursor-pointer',
  toggleRowLocked: 'flex items-center gap-3 py-2.5 cursor-not-allowed opacity-40',
  toggleInfo: 'flex-1 min-w-0',
  toggleLabelRow: 'flex items-center gap-2',
  toggleLabel: 'text-sm font-medium text-guillotine-text',
  toggleDesc: 'block text-xs text-guillotine-text-secondary mt-0.5 truncate',
  toggleInput: 'hidden',
  toggleSwitch: 'appearance-toggle relative shrink-0 w-9 h-5 rounded-full bg-white/15 transition-colors duration-200',
  toggleSwitchOn: 'appearance-toggle-on bg-guillotine-accent/70',
  comingSoonBadge: 'text-[9px] font-semibold uppercase tracking-wider text-guillotine-text-secondary border border-white/15 rounded px-1.5 py-0.5 leading-none',

  // Sections panel (film mode)
  sectionsList: 'flex flex-col gap-1.5 mb-3',
  sectionRow: 'flex items-center gap-2',
  sectionLabelBtn: 'flex-1 text-sm text-guillotine-text text-left hover:text-guillotine-accent transition-colors truncate',
  sectionEditInput: 'flex-1 rounded-md bg-white/5 border border-guillotine-accent/40 px-2 py-0.5 text-sm text-guillotine-text focus:outline-none',
  sectionRemoveBtn: 'text-xs text-guillotine-text-secondary/40 hover:text-red-400 transition-colors shrink-0',
  addSectionRow: 'flex items-center gap-2 mt-3',
  addSectionInput: 'min-w-0 flex-1 rounded-md bg-white/5 border border-white/10 px-3 py-1.5 text-sm text-guillotine-text placeholder:text-guillotine-text-secondary/40 focus:outline-none focus:border-white/25',
  addSectionBtn: 'shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium border border-white/10 bg-white/5 text-guillotine-text hover:bg-white/10 transition-colors disabled:opacity-40 disabled:cursor-not-allowed',

  // Sticky save bar — visibility controlled via inline styles to avoid Tailwind class conflicts
  saveBar: [
    'fixed bottom-6 left-1/2 z-50',
    'flex items-center gap-3 px-5 py-3',
    'rounded-xl border border-white/10 bg-black/80 backdrop-blur-xl shadow-2xl',
    'transition-[opacity,transform] duration-200',
  ].join(' '),
  saveBarText: 'text-sm text-guillotine-text-secondary whitespace-nowrap',
  resetBtn: 'px-4 py-1.5 rounded-lg text-sm text-guillotine-text-secondary border border-white/10 hover:text-guillotine-text hover:border-white/20 transition-colors cursor-pointer disabled:opacity-40',
  saveBtn: 'px-5 py-1.5 rounded-lg text-sm font-semibold bg-guillotine-accent text-black hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed',
} as const;
