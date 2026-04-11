'use client';

export function EventsWidget() {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-5 flex flex-col gap-3">
      <p className="text-xs font-semibold uppercase tracking-widest text-guillotine-text-secondary">
        Events
      </p>
      <p className="text-sm text-guillotine-text-secondary">No upcoming events.</p>
    </div>
  );
}
