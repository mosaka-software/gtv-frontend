'use client';

import { EpisodeRow } from '../EpisodeRow/EpisodeRow';
import type { ManagedEpisode } from '../../types';
import { styles } from './SeasonSection.styles';

interface SeasonSectionProps {
  seasonKey: string;
  isUncategorized: boolean;
  seasonIndex: number;
  totalSeasons: number;
  episodes: ManagedEpisode[];
  isCollapsed: boolean;
  isRenaming: boolean;
  renameValue: string;
  isDeleting: boolean;
  deletingEpisodeId: number | null;
  onToggleCollapse: () => void;
  onRenameStart: () => void;
  onRenameChange: (v: string) => void;
  onRenameConfirm: () => void;
  onRenameCancel: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDeleteStart: () => void;
  onDeleteConfirm: () => void;
  onDeleteCancel: () => void;
  onEditEpisode: (ep: ManagedEpisode) => void;
  onEpisodeDeleteStart: (id: number) => void;
  onEpisodeDeleteConfirm: (id: number) => void;
  onEpisodeDeleteCancel: () => void;
  onEpisodeMoveUp: (id: number) => void;
  onEpisodeMoveDown: (id: number) => void;
}

export function SeasonSection({
  seasonKey, isUncategorized, seasonIndex, totalSeasons,
  episodes, isCollapsed, isRenaming, renameValue, isDeleting, deletingEpisodeId,
  onToggleCollapse, onRenameStart, onRenameChange, onRenameConfirm, onRenameCancel,
  onMoveUp, onMoveDown, onDeleteStart, onDeleteConfirm, onDeleteCancel,
  onEditEpisode, onEpisodeDeleteStart, onEpisodeDeleteConfirm, onEpisodeDeleteCancel,
  onEpisodeMoveUp, onEpisodeMoveDown,
}: SeasonSectionProps) {
  return (
    <div className={styles.section}>
      {/* Season header */}
      <div className={styles.header}>
        <button
          className={styles.collapseBtn}
          onClick={onToggleCollapse}
          aria-label={isCollapsed ? 'Expand' : 'Collapse'}
        >
          <svg
            width="12" height="12" viewBox="0 0 12 12" fill="none"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round"
            className={`${styles.collapseBtnIcon} ${isCollapsed ? styles.collapseBtnIconCollapsed : ''}`}
          >
            <path d="M2 4l4 4 4-4" />
          </svg>
        </button>

        {isRenaming ? (
          <input
            className={styles.renameInput}
            value={renameValue}
            onChange={(e) => onRenameChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onRenameConfirm();
              if (e.key === 'Escape') onRenameCancel();
            }}
            onBlur={onRenameConfirm}
            autoFocus
          />
        ) : (
          <span className={styles.seasonName}>
            {isUncategorized ? 'Uncategorized' : seasonKey}
          </span>
        )}

        <span className={styles.seasonCount}>{episodes.length}</span>

        {!isUncategorized && (
          <div className={styles.seasonActions}>
            <button className={styles.seasonActionBtn} onClick={onRenameStart}>
              Rename
            </button>
            <button
              className={styles.seasonActionBtn}
              onClick={onMoveUp}
              disabled={seasonIndex === 0}
              aria-label="Move season up"
            >
              ▲
            </button>
            <button
              className={styles.seasonActionBtn}
              onClick={onMoveDown}
              disabled={seasonIndex >= totalSeasons - 1}
              aria-label="Move season down"
            >
              ▼
            </button>
            {isDeleting ? (
              <div className={styles.confirmRow}>
                <span className={styles.confirmText}>Remove?</span>
                <button className={styles.confirmYes} onClick={onDeleteConfirm}>Yes</button>
                <button className={styles.confirmNo} onClick={onDeleteCancel}>No</button>
              </div>
            ) : (
              <button
                className={`${styles.seasonActionBtn} ${styles.seasonDeleteBtn}`}
                onClick={onDeleteStart}
                aria-label="Delete season"
              >
                &times;
              </button>
            )}
          </div>
        )}
      </div>

      {/* Episode list */}
      {!isCollapsed && (
        <div className={styles.episodeList}>
          {episodes.length === 0 ? (
            <div className={styles.emptySection}>No episodes in this season</div>
          ) : (
            episodes.map((ep, i) => (
              <EpisodeRow
                key={ep.id}
                episode={ep}
                isFirst={i === 0}
                isLast={i === episodes.length - 1}
                isDeleting={deletingEpisodeId === ep.id}
                onEdit={() => onEditEpisode(ep)}
                onDeleteStart={() => onEpisodeDeleteStart(ep.id)}
                onDeleteConfirm={() => onEpisodeDeleteConfirm(ep.id)}
                onDeleteCancel={onEpisodeDeleteCancel}
                onMoveUp={() => onEpisodeMoveUp(ep.id)}
                onMoveDown={() => onEpisodeMoveDown(ep.id)}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}
