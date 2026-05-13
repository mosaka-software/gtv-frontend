'use client';

import Link from 'next/link';
import { useEpisodesTab, UNCATEGORIZED } from './useEpisodesTab';
import { SeasonSection } from '../../shared/SeasonSection/SeasonSection';
import { EditEpisodeModal } from '../../shared/EditEpisodeModal/EditEpisodeModal';
import { useSeriesManagerContext } from '../../context';
import { styles } from './EpisodesTab.styles';

export function EpisodesTab() {
  const state = useEpisodesTab();
  const { series, template } = useSeriesManagerContext();
  const isFilm = template === 'film';
  const {
    seasons, groupedEpisodes, sectionKeys,
    editingEpisode, setEditingEpisode, deletingEpisodeId,
    collapsedSeasons, renamingSeason, renameValue, setRenameValue,
    addingNewSeason, newSeasonName, setNewSeasonName, deletingSeason,
    error, clearError,
    handleEpisodeSave, handleEpisodeDeleteStart, handleEpisodeDeleteConfirm, handleEpisodeDeleteCancel,
    handleMoveUp, handleMoveDown,
    handleToggleCollapse, handleSeasonRenameStart, handleSeasonRenameConfirm, handleSeasonRenameCancel,
    handleAddSeasonStart, handleAddSeasonConfirm, handleAddSeasonCancel,
    handleSeasonDeleteStart, handleSeasonDeleteConfirm, handleSeasonDeleteCancel,
    handleSeasonMoveUp, handleSeasonMoveDown,
  } = state;

  const isEmpty = groupedEpisodes[UNCATEGORIZED]?.length === 0 &&
    seasons.every((s) => (groupedEpisodes[s]?.length ?? 0) === 0) &&
    seasons.length === 0;

  return (
    <div>
      <div className={styles.headerRow}>
        <h2 className={styles.title}>{isFilm ? 'Film Content' : 'Episodes'}</h2>
        <div className={styles.headerActions}>
          <button className={styles.actionBtn} onClick={handleAddSeasonStart}>
            {isFilm ? '+ Add Collection' : '+ Add Season'}
          </button>
          <Link href={`/create/episode?seriesId=${series.id}${isFilm ? '&template=film' : ''}`} className={styles.actionBtn}>
            {isFilm ? '+ Add Film Media' : '+ Add Episode'}
          </Link>
        </div>
      </div>

      {error && (
        <div className={styles.error}>
          <span>{error}</span>
          <button className={styles.errorDismiss} onClick={clearError}>&times;</button>
        </div>
      )}

      {isEmpty ? (
        <div className={styles.empty}>
          <p className={styles.emptyText}>{isFilm ? 'No media yet.' : 'No episodes yet.'}</p>
          <Link href={`/create/episode?seriesId=${series.id}${isFilm ? '&template=film' : ''}`} className={styles.actionBtn}>
            {isFilm ? 'Add your first film media' : 'Create your first episode'}
          </Link>
        </div>
      ) : (
        <div className={styles.seasonList}>
          {sectionKeys.map((key) => {
            const isUncategorized = key === UNCATEGORIZED;
            const seasonIndex = seasons.indexOf(key);

            return (
              <SeasonSection
                key={key}
                seasonKey={key}
                isUncategorized={isUncategorized}
                seasonIndex={seasonIndex}
                totalSeasons={seasons.length}
                episodes={groupedEpisodes[key] ?? []}
                isCollapsed={collapsedSeasons.has(key)}
                isRenaming={renamingSeason === key}
                renameValue={renameValue}
                isDeleting={deletingSeason === key}
                deletingEpisodeId={deletingEpisodeId}
                onToggleCollapse={() => handleToggleCollapse(key)}
                onRenameStart={() => handleSeasonRenameStart(key)}
                onRenameChange={setRenameValue}
                onRenameConfirm={handleSeasonRenameConfirm}
                onRenameCancel={handleSeasonRenameCancel}
                onMoveUp={() => handleSeasonMoveUp(seasonIndex)}
                onMoveDown={() => handleSeasonMoveDown(seasonIndex)}
                onDeleteStart={() => handleSeasonDeleteStart(key)}
                onDeleteConfirm={handleSeasonDeleteConfirm}
                onDeleteCancel={handleSeasonDeleteCancel}
                onEditEpisode={setEditingEpisode}
                onEpisodeDeleteStart={handleEpisodeDeleteStart}
                onEpisodeDeleteConfirm={handleEpisodeDeleteConfirm}
                onEpisodeDeleteCancel={handleEpisodeDeleteCancel}
                onEpisodeMoveUp={(id) => handleMoveUp(key, id)}
                onEpisodeMoveDown={(id) => handleMoveDown(key, id)}
              />
            );
          })}

          {addingNewSeason && (
            <div className={styles.addSeasonRow}>
              <input
                className="w-full bg-transparent text-sm text-guillotine-text placeholder-guillotine-text-secondary focus:outline-none"
                placeholder={isFilm ? 'Collection name…' : 'Season name…'}
                value={newSeasonName}
                onChange={(e) => setNewSeasonName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddSeasonConfirm();
                  if (e.key === 'Escape') handleAddSeasonCancel();
                }}
                onBlur={handleAddSeasonConfirm}
                autoFocus
              />
            </div>
          )}
        </div>
      )}

      {editingEpisode && (
        <EditEpisodeModal
          episode={editingEpisode}
          seasons={seasons}
          onSave={handleEpisodeSave}
          onClose={() => setEditingEpisode(null)}
        />
      )}
    </div>
  );
}
