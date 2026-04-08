'use client';

import { use } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { SeriesManager } from '@/components/contentManagement';

interface PageProps {
  params: Promise<{ seriesId: string }>;
}

export default function SeriesManagementPage({ params }: PageProps) {
  const { seriesId } = use(params);
  const id = parseInt(seriesId, 10);

  if (isNaN(id)) {
    return (
      <AppShell>
        <div className="flex items-center justify-center min-h-screen">
          <p className="text-guillotine-text-secondary text-sm">Invalid series.</p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <SeriesManager seriesId={id} />
    </AppShell>
  );
}
