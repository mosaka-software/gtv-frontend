'use client';

import type { UpdateEpisodePayload } from '@guillotine/shared';
import type { ManagedEpisode } from '../../types';
import { SelectDropdown } from '@/components/shared/SelectDropdown';
import { useEditEpisodeModal } from './useEditEpisodeModal';
import { styles } from './EditEpisodeModal.styles';

interface EditEpisodeModalProps {
  episode: ManagedEpisode;
  seasons: string[];
  onSave: (episodeId: number, payload: UpdateEpisodePayload) => Promise<void>;
  onClose: () => void;
}

export function EditEpisodeModal({ episode, seasons, onSave, onClose }: EditEpisodeModalProps) {
  const {
    title, setTitle,
    description, setDescription,
    season, setSeason,
    isPaid, setIsPaid,
    priceStr, setPriceStr,
    hidden, setHidden,
    saving, error,
    handleSave,
  } = useEditEpisodeModal(episode, onSave, onClose);

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h3 className={styles.headerTitle}>Edit Episode</h3>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close">&times;</button>
        </div>

        <div className={styles.body}>
          {error && <div className={styles.error}>{error}</div>}

          <div className={styles.field}>
            <label className={styles.label}>Title</label>
            <input
              className={styles.input}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Description</label>
            <textarea
              className={styles.textarea}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          {seasons.length > 0 && (
            <div className={styles.field}>
              <SelectDropdown
                label="Season"
                value={season}
                options={[
                  { label: 'No season', value: '' },
                  ...seasons.map((s) => ({ label: s, value: s })),
                ]}
                onChange={setSeason}
                placeholder="No season"
              />
            </div>
          )}

          <div className={styles.field}>
            <label className={styles.checkRow}>
              <input
                className={styles.checkInput}
                type="checkbox"
                checked={isPaid}
                onChange={(e) => setIsPaid(e.target.checked)}
              />
              <span className={styles.checkLabel}>Paid content</span>
            </label>
            {isPaid && (
              <input
                className={styles.input}
                type="text"
                inputMode="decimal"
                placeholder="Price in USD (e.g. 4.99)"
                value={priceStr}
                onChange={(e) => {
                  const v = e.target.value.replace(/[^0-9.]/g, '');
                  if ((v.match(/\./g) ?? []).length <= 1) setPriceStr(v);
                }}
              />
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.checkRow}>
              <input
                className={styles.checkInput}
                type="checkbox"
                checked={hidden}
                onChange={(e) => setHidden(e.target.checked)}
              />
              <span className={styles.checkLabel}>Hidden</span>
            </label>
          </div>
        </div>

        <div className={styles.footer}>
          <button className={styles.cancelBtn} onClick={onClose}>Cancel</button>
          <button className={styles.saveBtn} onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}
