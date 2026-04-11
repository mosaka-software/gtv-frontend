'use client';

import { useSeriesPageContext } from '../SeriesPageContext';

export function ContributeWidget() {
  const { series } = useSeriesPageContext();

  return (
    <div className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-5 flex items-center gap-4">
      <div className="shrink-0 w-10 h-10 rounded-full bg-guillotine-accent/15 flex items-center justify-center">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-5 h-5 text-guillotine-accent"
        >
          <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
        </svg>
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="text-sm font-semibold text-guillotine-text">Support {series.title}</h3>
        <p className="text-xs text-guillotine-text-secondary mt-0.5">
          Help fund new episodes and exclusive content
        </p>
      </div>
      <button className="shrink-0 px-4 py-2 rounded-lg text-sm font-semibold bg-guillotine-accent text-black hover:opacity-90 transition-opacity">
        Contribute
      </button>
    </div>
  );
}
