'use client';

import Link from 'next/link';
import { useSeriesManagerContext } from '../../context';
import { styles } from './OverviewTab.styles';

export function OverviewTab() {
  const { series } = useSeriesManagerContext();

  return (
    <div>
      <h2 className={styles.title}>{series.title}</h2>
      <p className={styles.slug}>/series/{series.slug}</p>

      <div className={styles.actions}>
        <Link href={`/series/${series.slug}`} className={styles.actionLink} target="_blank">
          View live page
        </Link>
        <Link href={`/create/episode?seriesId=${series.id}`} className={styles.actionLink}>
          + Add episode
        </Link>
      </div>

      <div className={styles.statsCard}>
        <p className={styles.statsPlaceholder}>Dashboard stats coming soon.</p>
      </div>
    </div>
  );
}
