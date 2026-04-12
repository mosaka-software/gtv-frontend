'use client';

import Link from 'next/link';

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
  /** Plain hint text shown below the label when disabled. */
  hint?: string;
  /** When provided, wraps the hint text in a link. */
  hintHref?: string;
}

/**
 * Reusable pill toggle switch with a label.
 * Renders as a full-width row: label on the left, toggle on the right.
 * Supports an optional hint (plain text or tappable link via hintHref).
 */
export function Toggle({ checked, onChange, label, disabled = false, hint, hintHref }: ToggleProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex-1 min-w-0">
        <span className={`text-sm font-medium ${disabled ? 'text-guillotine-text-secondary/50' : 'text-guillotine-text'}`}>
          {label}
        </span>
        {hint && (
          hintHref ? (
            <Link
              href={hintHref}
              className="block text-xs text-guillotine-accent/80 hover:text-guillotine-accent underline underline-offset-2 mt-0.5 transition-colors"
            >
              {hint}
            </Link>
          ) : (
            <p className="text-xs text-guillotine-text-secondary/60 mt-0.5">{hint}</p>
          )
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-guillotine-accent focus:ring-offset-2 focus:ring-offset-black ${
          disabled
            ? 'cursor-not-allowed opacity-40 bg-guillotine-border'
            : checked
            ? 'bg-guillotine-accent cursor-pointer'
            : 'bg-guillotine-border cursor-pointer'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform duration-200 ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}
