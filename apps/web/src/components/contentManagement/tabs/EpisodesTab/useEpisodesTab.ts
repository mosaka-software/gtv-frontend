'use client';

import { useState, useMemo } from 'react';
import { episodeService, seriesService, parseSeasons } from '@guillotine/shared';
import type { UpdateEpisodePayload } from '@guillotine/shared';
import { useSeriesManagerContext } from '../../context';
import type { ManagedEpisode } from '../../types';

export const UNCATEGORIZED = '__uncategorized__';

export interface UseEpisodesTabResult {
  // Data
  seasons: string[];
  groupedEpisodes: Record<string, ManagedEpisode[]>;
  sectionKeys: string[];

  // Episode editing
  editingEpisode: ManagedEpisode | null;
  setEditingEpisode: (ep: ManagedEpisode | null) => void;
  deletingEpisodeId: number | null;

  // Season UI state
  collapsedSeasons: Set<string>;
  renamingSeason: string | null;
  renameValue: string;
  setRenameValue: (v: string) => void;
  addingNewSeason: boolean;
  newSeasonName: string;
  setNewSeasonName: (v: string) => void;
  deletingSeason: string | null;

  // Error
  error: string;
  clearError: () => void;

  // Episode handlers
  handleEpisodeSave: (episodeId: number, payload: UpdateEpisodePayload) => Promise<void>;
  handleEpisodeDeleteStart: (id: number) => void;
  handleEpisodeDeleteConfirm: (id: number) => void;
  handleEpisodeDeleteCancel: () => void;
  handleMoveUp: (seasonKey: string, episodeId: number) => void;
  handleMoveDown: (seasonKey: string, episodeId: number) => void;

  // Season handlers
  handleToggleCollapse: (key: string) => void;
  handleSeasonRenameStart: (name: string) => void;
  handleSeasonRenameConfirm: () => Promise<void>;
  handleSeasonRenameCancel: () => void;
  handleAddSeasonStart: () => void;
  handleAddSeasonConfirm: () => Promise<void>;
  handleAddSeasonCancel: () => void;
  handleSeasonDeleteStart: (name: string) => void;
  handleSeasonDeleteConfirm: () => Promise<void>;
  handleSeasonDeleteCancel: () => void;
  handleSeasonMoveUp: (index: number) => void;
  handleSeasonMoveDown: (index: number) => void;
}

export function useEpisodesTab(): UseEpisodesTabResult {
  const { series, setSeries, episodes, setEpisodes } = useSeriesManagerContext();

  const [editingEpisode, setEditingEpisode] = useState<ManagedEpisode | null>(null);
  const [deletingEpisodeId, setDeletingEpisodeId] = useState<number | null>(null);
  const [collapsedSeasons, setCollapsedSeasons] = useState<Set<string>>(new Set());
  const [renamingSeason, setRenamingSeason] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [addingNewSeason, setAddingNewSeason] = useState(false);
  const [newSeasonName, setNewSeasonName] = useState('');
  const [deletingSeason, setDeletingSeason] = useState<string | null>(null);
  const [error, setError] = useState('');

  const seasons = useMemo(() => parseSeasons(series.seasons), [series.seasons]);

  const groupedEpisodes = useMemo(() => {
    const groups: Record<string, ManagedEpisode[]> = {};
    for (const s of seasons) groups[s] = [];
    groups[UNCATEGORIZED] = [];

    for (const ep of episodes) {
      const key = ep.season ?? UNCATEGORIZED;
      if (key in groups) groups[key].push(ep);
      else groups[UNCATEGORIZED].push(ep);
    }

    for (const key of Object.keys(groups)) {
      groups[key].sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0));
    }

    return groups;
  }, [episodes, seasons]);

  const sectionKeys = useMemo(() => {
    const keys = [...seasons];
    if ((groupedEpisodes[UNCATEGORIZED]?.length ?? 0) > 0) keys.push(UNCATEGORIZED);
    return keys;
  }, [seasons, groupedEpisodes]);

  // --- Helpers ---

  const persistSeasons = async (newSeasons: string[], snapshot: typeof series) => {
    setSeries((s) => ({ ...s, seasons: JSON.stringify(newSeasons) }));
    try {
      await seriesService.update(series.id, { seasons: JSON.stringify(newSeasons) });
    } catch (err) {
      setSeries(snapshot);
      setError(err instanceof Error ? err.message : 'Failed to update seasons');
    }
  };

  // --- Episode handlers ---

  const handleEpisodeSave = async (episodeId: number, payload: UpdateEpisodePayload) => {
    const updated = await episodeService.update(episodeId, payload);
    setEpisodes((prev) =>
      prev.map((ep) => (ep.id === episodeId ? { ...ep, ...updated } : ep)),
    );
  };

  const handleEpisodeDeleteStart = (id: number) => setDeletingEpisodeId(id);
  const handleEpisodeDeleteCancel = () => setDeletingEpisodeId(null);

  const handleEpisodeDeleteConfirm = async (id: number) => {
    setError('');
    try {
      await episodeService.delete(id);
      setEpisodes((prev) => prev.filter((ep) => ep.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete episode');
    } finally {
      setDeletingEpisodeId(null);
    }
  };

  const reorderWithinSeason = async (seasonKey: string, episodeId: number, direction: 1 | -1) => {
    const group = [...(groupedEpisodes[seasonKey] ?? [])];
    const idx = group.findIndex((ep) => ep.id === episodeId);
    const targetIdx = idx + direction;
    if (idx === -1 || targetIdx < 0 || targetIdx >= group.length) return;

    [group[idx], group[targetIdx]] = [group[targetIdx], group[idx]];

    const updates = group.map((ep, i) => ({ id: ep.id, rank: i }));
    const rankMap = new Map(updates.map(({ id, rank }) => [id, rank]));

    setEpisodes((prev) =>
      prev.map((ep) => {
        const newRank = rankMap.get(ep.id);
        return newRank !== undefined ? { ...ep, rank: newRank } : ep;
      }),
    );

    try {
      await Promise.all(updates.map(({ id, rank }) => episodeService.update(id, { rank })));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save episode order');
    }
  };

  const handleMoveUp = (seasonKey: string, episodeId: number) =>
    reorderWithinSeason(seasonKey, episodeId, -1);

  const handleMoveDown = (seasonKey: string, episodeId: number) =>
    reorderWithinSeason(seasonKey, episodeId, 1);

  // --- Season handlers ---

  const handleToggleCollapse = (key: string) =>
    setCollapsedSeasons((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });

  const handleSeasonRenameStart = (name: string) => {
    setRenamingSeason(name);
    setRenameValue(name);
  };

  const handleSeasonRenameConfirm = async () => {
    if (!renamingSeason || !renameValue.trim() || renameValue === renamingSeason) {
      setRenamingSeason(null);
      return;
    }
    const newName = renameValue.trim();
    if (seasons.includes(newName)) {
      setError('A season with that name already exists');
      return;
    }

    const oldName = renamingSeason;
    const newSeasons = seasons.map((s) => (s === oldName ? newName : s));
    const snapshot = series;

    setSeries((s) => ({ ...s, seasons: JSON.stringify(newSeasons) }));
    const affected = episodes.filter((ep) => ep.season === oldName);
    setEpisodes((prev) =>
      prev.map((ep) => (ep.season === oldName ? { ...ep, season: newName } : ep)),
    );
    setRenamingSeason(null);

    try {
      await seriesService.update(series.id, { seasons: JSON.stringify(newSeasons) });
      await Promise.all(affected.map((ep) => episodeService.update(ep.id, { season: newName })));
    } catch (err) {
      setSeries(snapshot);
      setError(err instanceof Error ? err.message : 'Failed to rename season');
    }
  };

  const handleSeasonRenameCancel = () => setRenamingSeason(null);

  const handleAddSeasonStart = () => {
    setAddingNewSeason(true);
    setNewSeasonName('');
  };

  const handleAddSeasonConfirm = async () => {
    const name = newSeasonName.trim();
    setAddingNewSeason(false);
    setNewSeasonName('');
    if (!name) return;
    if (seasons.includes(name)) {
      setError('A season with that name already exists');
      return;
    }
    await persistSeasons([...seasons, name], series);
  };

  const handleAddSeasonCancel = () => {
    setAddingNewSeason(false);
    setNewSeasonName('');
  };

  const handleSeasonDeleteStart = (name: string) => setDeletingSeason(name);
  const handleSeasonDeleteCancel = () => setDeletingSeason(null);

  const handleSeasonDeleteConfirm = async () => {
    if (!deletingSeason) return;
    const name = deletingSeason;
    setDeletingSeason(null);

    const newSeasons = seasons.filter((s) => s !== name);
    const snapshot = series;
    const affected = episodes.filter((ep) => ep.season === name);

    setSeries((s) => ({ ...s, seasons: JSON.stringify(newSeasons) }));
    setEpisodes((prev) =>
      prev.map((ep) => (ep.season === name ? { ...ep, season: null } : ep)),
    );

    try {
      await seriesService.update(series.id, { seasons: JSON.stringify(newSeasons) });
      await Promise.all(affected.map((ep) => episodeService.update(ep.id, { season: undefined })));
    } catch (err) {
      setSeries(snapshot);
      setError(err instanceof Error ? err.message : 'Failed to delete season');
    }
  };

  const handleSeasonMoveUp = (index: number) => {
    if (index === 0) return;
    const next = [...seasons];
    [next[index - 1], next[index]] = [next[index], next[index - 1]];
    persistSeasons(next, series);
  };

  const handleSeasonMoveDown = (index: number) => {
    if (index >= seasons.length - 1) return;
    const next = [...seasons];
    [next[index], next[index + 1]] = [next[index + 1], next[index]];
    persistSeasons(next, series);
  };

  return {
    seasons,
    groupedEpisodes,
    sectionKeys,
    editingEpisode,
    setEditingEpisode,
    deletingEpisodeId,
    collapsedSeasons,
    renamingSeason,
    renameValue,
    setRenameValue,
    addingNewSeason,
    newSeasonName,
    setNewSeasonName,
    deletingSeason,
    error,
    clearError: () => setError(''),
    handleEpisodeSave,
    handleEpisodeDeleteStart,
    handleEpisodeDeleteConfirm,
    handleEpisodeDeleteCancel,
    handleMoveUp,
    handleMoveDown,
    handleToggleCollapse,
    handleSeasonRenameStart,
    handleSeasonRenameConfirm,
    handleSeasonRenameCancel,
    handleAddSeasonStart,
    handleAddSeasonConfirm,
    handleAddSeasonCancel,
    handleSeasonDeleteStart,
    handleSeasonDeleteConfirm,
    handleSeasonDeleteCancel,
    handleSeasonMoveUp,
    handleSeasonMoveDown,
  };
}
