'use client';

import Link from 'next/link';
import { SeriesManagerContext } from '../context';
import { useSeriesManager } from './useSeriesManager';
import { OverviewTab } from '../tabs/OverviewTab/OverviewTab';
import { EpisodesTab } from '../tabs/EpisodesTab/EpisodesTab';
import { AppearanceTab } from '../tabs/AppearanceTab/AppearanceTab';
import { styles } from './SeriesManager.styles';
import type { TabId } from '../types';

interface SeriesManagerProps {
  seriesId: number;
}

const TABS: { id: TabId; label: string }[] = [
  { id: 'overview',   label: 'Overview'   },
  { id: 'episodes',   label: 'Episodes'   },
  { id: 'appearance', label: 'Appearance' },
];

export function SeriesManager({ seriesId }: SeriesManagerProps) {
  const {
    series, setSeries,
    episodes, setEpisodes,
    coverUrl, setCoverUrl,
    pageConfig, setPageConfig,
    template, setTemplate,
    activeTab, setActiveTab,
    loading, error,
  } = useSeriesManager(seriesId);

  if (loading) {
    return (
      <div className={styles.root}>
        <aside className={styles.sidebar} />
        <main className={styles.main}>
          <div className={styles.skeletonTitle} />
          <div className={styles.skeletonBlock} />
        </main>
      </div>
    );
  }

  if (error || !series) {
    return (
      <div className={styles.centered}>
        <p className={styles.errorText}>{error ?? 'Series not found.'}</p>
      </div>
    );
  }

  return (
    <SeriesManagerContext.Provider
      value={{ series, setSeries, episodes, setEpisodes, coverUrl, setCoverUrl, pageConfig, setPageConfig, template, setTemplate }}
    >
      <div className={styles.root}>
        <aside className={styles.sidebar}>
          <p className={styles.seriesTitle} title={series.title}>{series.title}</p>

          {TABS.map((tab) => {
            const label =
              tab.id === 'episodes' && template === 'film' ? 'Film Content' : tab.label;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`${styles.navBtn} ${activeTab === tab.id ? styles.navBtnActive : styles.navBtnInactive}`}
              >
                {label}
              </button>
            );
          })}

          <div className={styles.divider} />

          <Link href={`/series/${series.slug}`} className={styles.viewLiveLink} target="_blank">
            View live page ↗
          </Link>
        </aside>

        <main className={styles.main}>
          {activeTab === 'overview'   && <OverviewTab />}
          {activeTab === 'episodes'   && <EpisodesTab />}
          {activeTab === 'appearance' && <AppearanceTab />}
        </main>
      </div>
    </SeriesManagerContext.Provider>
  );
}
