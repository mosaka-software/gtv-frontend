'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence } from 'framer-motion';
import { useQueryClient } from '@tanstack/react-query';
import { seriesService } from '@guillotine/shared';
import { GlassModal } from '@/components/shared/GlassModal';
import { useSeriesManagerContext } from '../../context';
import { styles } from './OverviewTab.styles';

export function OverviewTab() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { series, setSeries, template } = useSeriesManagerContext();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [hiding, setHiding] = useState(false);
  const [hideError, setHideError] = useState('');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const isHidden = series.status === 'not_active';

  async function handleConfirmHide() {
    setHiding(true);
    setHideError('');
    try {
      const updated = await seriesService.update(series.id, { status: 'not_active' });
      setSeries(updated);
      setConfirmOpen(false);
    } catch {
      setHideError('Something went wrong. Please try again.');
    } finally {
      setHiding(false);
    }
  }

  async function handleConfirmDelete() {
    setDeleting(true);
    setDeleteError('');
    try {
      await seriesService.delete(series.id);
      await queryClient.invalidateQueries({ queryKey: ['series', 'owner'] });
      router.push('/studio');
    } catch {
      setDeleteError('Something went wrong. Please try again.');
      setDeleting(false);
    }
  }

  return (
    <div>
      <div className={styles.actions}>
        <Link href={`/series/${series.slug}`} className={styles.actionLink} target="_blank">
          View live page
        </Link>
        <Link href={`/create/episode?seriesId=${series.id}${template === 'film' ? '&template=film' : ''}`} className={styles.actionLink}>
          {template === 'film' ? '+ Add film media' : '+ Add episode'}
        </Link>
        {!isHidden && (
          <button
            className={styles.hideBtn}
            onClick={() => setConfirmOpen(true)}
          >
            Hide project
          </button>
        )}
        {isHidden && (
          <span className={styles.hiddenBadge}>Hidden</span>
        )}
        <button
          className={styles.deleteBtn}
          onClick={() => setDeleteOpen(true)}
        >
          Delete
        </button>
      </div>

      <div className={styles.statsCard}>
        <p className={styles.statsPlaceholder}>Dashboard stats coming soon.</p>
      </div>

      <AnimatePresence>
        {confirmOpen && (
          <GlassModal onClose={() => setConfirmOpen(false)}>
            <p className="font-[family-name:var(--font-display)] text-diamond tracking-[4px] uppercase text-xl mb-3">
              Hide Project?
            </p>
            <p className="text-white/60 text-sm leading-relaxed mb-6">
              This will remove <span className="text-white font-medium">{series.title}</span> from the public site. You can make it visible again from your studio at any time.
            </p>
            {hideError && <p className="text-red-400 text-xs mb-3">{hideError}</p>}
            <div className="flex flex-col gap-2">
              <button
                className="w-full py-2.5 rounded-full border border-red-400/50 bg-red-400/[0.07] text-red-300 text-sm font-semibold tracking-wide hover:bg-red-400/15 hover:border-red-400/70 transition-all duration-200 cursor-pointer disabled:opacity-40"
                onClick={handleConfirmHide}
                disabled={hiding}
              >
                {hiding ? 'Hiding…' : 'Yes, hide it'}
              </button>
              <button
                className="w-full py-2 text-white/35 text-xs tracking-wide hover:text-white/55 transition-colors cursor-pointer"
                onClick={() => setConfirmOpen(false)}
              >
                Cancel
              </button>
            </div>
          </GlassModal>
        )}
        {deleteOpen && (
          <GlassModal onClose={() => setDeleteOpen(false)}>
            <p className="font-[family-name:var(--font-display)] text-diamond tracking-[4px] uppercase text-xl mb-3">
              Delete Project?
            </p>
            <p className="text-white/60 text-sm leading-relaxed mb-6">
              <span className="text-white font-medium">{series.title}</span> will be removed from your studio and the public site. This cannot be undone.
            </p>
            {deleteError && <p className="text-red-400 text-xs mb-3">{deleteError}</p>}
            <div className="flex flex-col gap-2">
              <button
                className="w-full py-2.5 rounded-full border border-red-400/50 bg-red-400/[0.07] text-red-300 text-sm font-semibold tracking-wide hover:bg-red-400/15 hover:border-red-400/70 transition-all duration-200 cursor-pointer disabled:opacity-40"
                onClick={handleConfirmDelete}
                disabled={deleting}
              >
                {deleting ? 'Deleting…' : 'Yes, delete it'}
              </button>
              <button
                className="w-full py-2 text-white/35 text-xs tracking-wide hover:text-white/55 transition-colors cursor-pointer"
                onClick={() => setDeleteOpen(false)}
              >
                Cancel
              </button>
            </div>
          </GlassModal>
        )}
      </AnimatePresence>
    </div>
  );
}
