'use client';

import { useState, useEffect } from 'react';
import type { UpdateEpisodePayload } from '@guillotine/shared';
import type { ManagedEpisode } from '../../types';

export interface UseEditEpisodeModalResult {
  title: string;
  setTitle: (v: string) => void;
  description: string;
  setDescription: (v: string) => void;
  season: string;
  setSeason: (v: string) => void;
  isPaid: boolean;
  setIsPaid: (v: boolean) => void;
  priceStr: string;
  setPriceStr: (v: string) => void;
  hidden: boolean;
  setHidden: (v: boolean) => void;
  saving: boolean;
  error: string;
  handleSave: () => Promise<void>;
}

export function useEditEpisodeModal(
  episode: ManagedEpisode,
  onSave: (id: number, payload: UpdateEpisodePayload) => Promise<void>,
  onClose: () => void,
): UseEditEpisodeModalResult {
  const [title, setTitle] = useState(episode.title);
  const [description, setDescription] = useState(episode.description ?? '');
  const [season, setSeason] = useState(episode.season ?? '');
  const [isPaid, setIsPaid] = useState(!!episode.price);
  const [priceStr, setPriceStr] = useState(
    episode.price ? (episode.price / 100).toFixed(2) : '',
  );
  const [hidden, setHidden] = useState(episode.hidden);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const handleSave = async () => {
    const payload: UpdateEpisodePayload = {};

    if (title !== episode.title) payload.title = title;
    if (description !== (episode.description ?? '')) payload.description = description;
    if (hidden !== episode.hidden) payload.hidden = hidden;

    const newSeason = season || undefined;
    if (newSeason !== (episode.season ?? undefined)) payload.season = newSeason;

    const newPrice = isPaid ? Math.round(parseFloat(priceStr || '0') * 100) : 0;
    if (newPrice !== (episode.price ?? 0)) payload.price = newPrice;

    if (Object.keys(payload).length === 0) { onClose(); return; }

    setSaving(true);
    setError('');
    try {
      await onSave(episode.id, payload);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  return {
    title, setTitle,
    description, setDescription,
    season, setSeason,
    isPaid, setIsPaid,
    priceStr, setPriceStr,
    hidden, setHidden,
    saving, error,
    handleSave,
  };
}
