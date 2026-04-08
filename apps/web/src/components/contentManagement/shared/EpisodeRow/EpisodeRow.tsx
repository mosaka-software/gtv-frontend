'use client';

import { ReleaseType, parseReleaseKwargs, formatScheduledDate } from '@guillotine/shared';
import type { ManagedEpisode } from '../../types';
import { styles } from './EpisodeRow.styles';

interface EpisodeRowProps {
  episode: ManagedEpisode;
  isFirst: boolean;
  isLast: boolean;
  isDeleting: boolean;
  onEdit: () => void;
  onDeleteStart: () => void;
  onDeleteConfirm: () => void;
  onDeleteCancel: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
}

function getStatusBadge(ep: ManagedEpisode): { text: string; cls: string } {
  if (ep.hidden)                                  return { text: 'Hidden',      cls: styles.badgeHidden      };
  if (ep.released)                                return { text: 'Released',    cls: styles.badgeReleased    };
  if (ep.release_type === ReleaseType.FUNDRAISE)  return { text: 'Fundraising', cls: styles.badgeFundraising };
  if (ep.release_type === ReleaseType.DATE)       return { text: 'Scheduled',   cls: styles.badgeScheduled   };
  if (ep.release_type === ReleaseType.UNRELEASED) return { text: 'Unreleased',  cls: styles.badgeDraft       };
  return { text: 'Draft', cls: styles.badgeDraft };
}

export function EpisodeRow({
  episode, isFirst, isLast, isDeleting,
  onEdit, onDeleteStart, onDeleteConfirm, onDeleteCancel,
  onMoveUp, onMoveDown,
}: EpisodeRowProps) {
  const status = getStatusBadge(episode);
  const kwargs = parseReleaseKwargs(episode.release_kwargs ?? '{}');

  return (
    <div className={styles.row}>
      {/* Reorder */}
      <div className={styles.reorderCol}>
        <button
          className={styles.reorderBtn}
          onClick={onMoveUp}
          disabled={isFirst}
          aria-label="Move up"
        >
          ▲
        </button>
        <button
          className={styles.reorderBtn}
          onClick={onMoveDown}
          disabled={isLast}
          aria-label="Move down"
        >
          ▼
        </button>
      </div>

      {/* Info */}
      <div className={styles.info}>
        <p className={styles.episodeTitle}>{episode.title}</p>
        {episode.description && (
          <p className={styles.description}>{episode.description}</p>
        )}
        <div className={styles.meta}>
          <span className={`${styles.badge} ${status.cls}`}>{status.text}</span>

          {episode.price ? (
            <span className={styles.metaTag}>${(episode.price / 100).toFixed(2)}</span>
          ) : (
            <span className={styles.metaTag}>Free</span>
          )}

          {episode.release_type === ReleaseType.DATE && kwargs.scheduled_release_ts && (
            <span className={styles.metaTag}>
              {formatScheduledDate(kwargs.scheduled_release_ts)}
            </span>
          )}

          {episode.release_type === ReleaseType.FUNDRAISE && kwargs.fundraise_amount && (
            <span className={styles.metaTag}>
              Goal: ${(kwargs.fundraise_amount / 100).toFixed(2)}
              {episode.fundraise_progress != null &&
                ` (${Math.round(episode.fundraise_progress * 100)}%)`}
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className={styles.actions}>
        {isDeleting ? (
          <div className={styles.confirmRow}>
            <span className={styles.confirmText}>Delete?</span>
            <button className={styles.confirmYes} onClick={onDeleteConfirm}>Yes</button>
            <button className={styles.confirmNo} onClick={onDeleteCancel}>No</button>
          </div>
        ) : (
          <>
            <button className={styles.actionBtn} onClick={onEdit}>Edit</button>
            <button
              className={`${styles.actionBtn} ${styles.deleteBtn}`}
              onClick={onDeleteStart}
            >
              Delete
            </button>
          </>
        )}
      </div>
    </div>
  );
}
