'use client';

import { Suspense, use } from 'react';
import { useQuery } from '@tanstack/react-query';
import { profileService } from '@guillotine/shared';
import type { PublicProfile, PublicSeriesItem, ProfileSection } from '@guillotine/shared';
import { AppShell } from '@/components/layout/AppShell';
import { Skeleton } from '@/components/shared/Skeleton';
import { SeriesCard } from '@/components/home/SeriesCard';
import type { Series } from '@guillotine/shared';

// ─── Social link metadata ────────────────────────────────────────────────────

const SOCIAL_META: Record<string, { label: string }> = {
  instagram: { label: 'Instagram' },
  twitter:   { label: 'X / Twitter' },
  vimeo:     { label: 'Vimeo' },
  youtube:   { label: 'YouTube' },
  imdb:      { label: 'IMDB' },
  substack:  { label: 'Substack' },
  website:   { label: 'Website' },
};

// ─── Section components ──────────────────────────────────────────────────────
// Each section is its own component keyed by profile_sections[].type.
// When we add drag-and-drop curation the profile_sections array already drives
// render order — curation becomes purely a UI concern with no schema change.

function BioSection({ profile }: { profile: PublicProfile }) {
  if (!profile.bio) return null;
  return (
    <p className="text-guillotine-text-secondary text-sm leading-relaxed mt-4 max-w-lg whitespace-pre-wrap">
      {profile.bio}
    </p>
  );
}

function LinksSection({ profile }: { profile: PublicProfile }) {
  const links = Object.entries(profile.social_links ?? {}).filter(([, url]) => !!url);
  if (links.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-2 mt-4">
      {links.map(([platform, url]) => {
        const meta = SOCIAL_META[platform];
        if (!meta || !url) return null;
        return (
          <a
            key={platform}
            href={url as string}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center px-3 py-1.5 rounded-full border border-guillotine-accent/30 bg-guillotine-accent/[0.06] text-xs text-guillotine-accent hover:bg-guillotine-accent/[0.12] hover:border-guillotine-accent/60 transition-colors"
          >
            {meta.label}
          </a>
        );
      })}
    </div>
  );
}

function toSeriesShape(s: PublicSeriesItem): Series {
  return {
    id: s.id,
    title: s.title,
    slug: s.slug ?? '',
    description: s.description,
    status: s.status,
    owner_id: '',
    created_ts: '0',
    fundraise_baseline: null,
    seasons: '',
  };
}

function WorkSection({ profile }: { profile: PublicProfile }) {
  if (profile.series.length === 0) return null;
  return (
    <div className="mt-14">
      <h2 className="text-sm uppercase tracking-[0.2em] text-guillotine-text font-semibold mb-6">
        Work
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6 md:gap-8">
        {profile.series.map((s) => (
          <SeriesCard
            key={s.id}
            series={toSeriesShape(s)}
            variant="poster"
            thumbnailUrl={s.cover_url ?? undefined}
          />
        ))}
      </div>
    </div>
  );
}

// Fixed render order for the static layout phase.
// profile_sections controls visibility only — order is hard-coded here.
// When we add drag-and-drop curation, we'll honor the full array ordering.
const SECTION_ORDER: Array<{ type: string; Component: React.ComponentType<{ profile: PublicProfile }> }> = [
  { type: 'bio',   Component: BioSection },
  { type: 'links', Component: LinksSection },
  { type: 'work',  Component: WorkSection },
];

// ─── Page ────────────────────────────────────────────────────────────────────

function PublicProfileContent({ username }: { username: string }) {
  const { data: profile, isLoading } = useQuery<PublicProfile | null>({
    queryKey: ['public-profile', username],
    queryFn: () => profileService.getPublic(username),
    staleTime: 60_000,
  });

  if (isLoading) {
    return (
      <AppShell>
        <div className="max-w-[900px] mx-auto px-5 md:px-10 py-16">
          <Skeleton className="h-8 w-40 mb-3" />
          <Skeleton className="h-4 w-72 mb-2" />
          <Skeleton className="h-4 w-56 mb-10" />
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mt-12">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="aspect-[2/3] rounded-xl" />
            ))}
          </div>
        </div>
      </AppShell>
    );
  }

  if (!profile) {
    return (
      <AppShell>
        <div className="min-h-[60vh] flex items-center justify-center">
          <p className="text-guillotine-text-secondary text-lg">Creator not found.</p>
        </div>
      </AppShell>
    );
  }

  // Build a visibility map from profile_sections (or default all visible)
  const visibilityMap = new Map<string, boolean>(
    (profile.profile_sections ?? []).map((s: ProfileSection) => [s.type, s.visible])
  );
  const isVisible = (type: string) => visibilityMap.size === 0 || (visibilityMap.get(type) ?? true);

  return (
    <AppShell>
      <div className="aperture-bg">
        <div className="max-w-[900px] mx-auto px-5 md:px-10 py-16">
          {/* Creator header */}
          <div>
            {profile.avatar_url && (
              <img
                src={profile.avatar_url}
                alt={profile.username}
                className="w-16 h-16 rounded-full object-cover mb-4 border border-white/10"
              />
            )}
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
              @{profile.username}
            </h1>
          </div>

          {/* Sections — fixed order: bio → links → work; visibility from profile_sections */}
          {SECTION_ORDER.filter(({ type }) => isVisible(type)).map(({ type, Component }) => (
            <Component key={type} profile={profile} />
          ))}
        </div>
      </div>
    </AppShell>
  );
}

export default function PublicProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = use(params);
  return (
    <Suspense>
      <PublicProfileContent username={username} />
    </Suspense>
  );
}
