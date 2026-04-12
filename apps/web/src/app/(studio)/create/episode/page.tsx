'use client';

import { useCallback, useRef, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { SelectDropdown } from '@/components/shared/SelectDropdown';
import { Toggle } from '@/components/shared/Toggle';
import { ReleaseConditionSection } from '@/components/episode/ReleaseConditionSection';
import { FilmIcon } from '@/icons';
import { useCreateEpisodePage } from './useCreateEpisodePage';
import { useToast } from '@/providers/ToastProvider';
import type { UploadState } from '@/hooks/useVideoUpload';
import type { DropdownOption } from '@/hooks/useSeriesOptions';
import { styles } from './CreateEpisodePage.styles';

const CURRENCY_OPTIONS = [
  { label: 'USD', value: 'usd' },
  { label: 'EUR', value: 'eur' },
  { label: 'GBP', value: 'gbp' },
];

function DropZone({
  onFile,
  videoFile,
  uploadState,
  onRemove,
}: {
  onFile: (f: File) => void;
  videoFile: File | null;
  uploadState: UploadState;
  onRemove: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file?.type.startsWith('video/')) onFile(file);
    },
    [onFile],
  );

  const handleSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) onFile(file);
    },
    [onFile],
  );

  if (videoFile) {
    return (
      <div className={styles.fieldGroup}>
        <div className="flex items-center justify-between">
          <span className="text-sm text-guillotine-text">{videoFile.name}</span>
          <button
            type="button"
            className="text-sm text-red-400 hover:text-red-300 transition-colors"
            onClick={onRemove}
          >
            Remove
          </button>
        </div>
        {uploadState.status === 'uploading' && (
          <>
            <div className={styles.progressBar}>
              <div
                className={styles.progressFill}
                style={{ width: `${Math.round(uploadState.progress * 100)}%` }}
              />
            </div>
            <div className="mt-2 rounded-lg bg-guillotine-accent/10 border border-guillotine-accent/30 px-3 py-2">
              <p className="text-xs text-guillotine-accent font-medium">
                Uploading in the background ({Math.round(uploadState.progress * 100)}%)
              </p>
              <p className="text-xs text-guillotine-text-secondary mt-0.5">
                You can publish your episode now — no need to wait. We&apos;ll notify you when the upload is complete.
              </p>
            </div>
          </>
        )}
        {uploadState.status === 'success' && (
          <p className="text-sm text-green-400 mt-1">Upload complete</p>
        )}
        {uploadState.status === 'error' && (
          <p className={styles.errorText}>Upload failed. Try removing and re-uploading.</p>
        )}
      </div>
    );
  }

  return (
    <div
      className={dragOver ? styles.dropzoneActive : styles.dropzone}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
    >
      <div className={styles.dropzoneIcon}><FilmIcon size={40} /></div>
      <p className={styles.dropzoneText}>Drag and drop a video file, or click to browse</p>
      <input
        ref={inputRef}
        type="file"
        accept="video/*"
        className="hidden"
        onChange={handleSelect}
      />
    </div>
  );
}

export default function CreateEpisodePage() {
  const state = useCreateEpisodePage();
  const { showToast } = useToast();
  const selectedSeries = state.seriesOptions.find((o) => o.value === state.seriesId);

  const seasonSelectOptions = [
    { label: 'No season', value: '' },
    ...state.seasonOptions.map((o: DropdownOption) => ({ label: o.label, value: o.value })),
  ];

  return (
    <AppShell>
      <div className={styles.container}>
        {/* DEV ONLY — remove before merging */}
        <div className="flex gap-2 mb-4">
          <button type="button" onClick={() => showToast('Video uploaded successfully!', 'success')} className="text-xs px-3 py-1 rounded bg-green-700 text-white">Test success toast</button>
          <button type="button" onClick={() => showToast('Video upload failed. Please remove and try again.', 'error')} className="text-xs px-3 py-1 rounded bg-red-700 text-white">Test error toast</button>
          <button type="button" onClick={() => showToast('Your video is uploading in the background.', 'info')} className="text-xs px-3 py-1 rounded bg-guillotine-surface border border-guillotine-border text-guillotine-text-primary text-xs">Test info toast</button>
        </div>

        <div className={styles.header}>
          <h1 className={styles.title}>Upload Episode</h1>
          <p className={styles.subtitle}>
            {state.step === 'details' ? 'Add episode details' : 'Review and publish'}
          </p>
        </div>

        {state.step === 'details' ? (
          /* ───── Details Step ───── */
          <div className={styles.form}>

            {/* Series */}
            <div className={styles.fieldGroup}>
              {state.seriesLoading ? (
                <p className="text-sm text-guillotine-text-secondary">Loading series...</p>
              ) : (
                <SelectDropdown
                  label="Series"
                  value={state.seriesId}
                  options={state.seriesOptions.map((o: DropdownOption) => ({ label: o.label, value: o.value }))}
                  onChange={state.setSeriesId}
                  placeholder="Select a series..."
                />
              )}
            </div>

            {/* Title */}
            <div className={styles.fieldGroup}>
              <label className={styles.label} htmlFor="ep-title">Title</label>
              <input
                id="ep-title"
                type="text"
                className={styles.input}
                placeholder="Episode title"
                value={state.title}
                onChange={(e) => state.setTitle(e.target.value)}
              />
            </div>

            {/* Description */}
            <div className={styles.fieldGroup}>
              <label className={styles.label} htmlFor="ep-desc">Description</label>
              <textarea
                id="ep-desc"
                className={styles.textarea}
                placeholder="Episode description"
                value={state.description}
                onChange={(e) => state.setDescription(e.target.value)}
              />
            </div>

            {/* Video Upload */}
            <div className={styles.fieldGroup}>
              <label className={styles.label}>Video</label>
              <DropZone
                onFile={state.handleFileDrop}
                videoFile={state.videoFile}
                uploadState={state.uploadState}
                onRemove={state.handleRemoveVideo}
              />
            </div>

            {/* Release Condition */}
            <ReleaseConditionSection
              releaseType={state.releaseType}
              onReleaseTypeChange={state.handleReleaseTypeChange}
              scheduledDate={state.scheduledDate}
              onScheduledDateChange={state.setScheduledDate}
              fundraiseAmount={state.fundraiseAmount}
              onFundraiseAmountChange={state.setFundraiseAmount}
            />

            {/* Season */}
            <div className={styles.fieldGroup}>
              {state.seasonOptions.length > 0 && !state.showNewSeason ? (
                <div className="space-y-2">
                  <SelectDropdown
                    label="Season"
                    value={state.season}
                    options={seasonSelectOptions}
                    onChange={state.setSeason}
                    placeholder="No season"
                  />
                  <button
                    type="button"
                    className="text-sm text-guillotine-accent hover:opacity-80 transition-opacity"
                    onClick={() => state.setShowNewSeason(true)}
                  >
                    + New Season
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <label className={styles.label}>Season</label>
                  <div className={styles.seasonRow}>
                    <input
                      type="text"
                      className={styles.input}
                      placeholder="Season name"
                      value={state.newSeasonName}
                      onChange={(e) => state.setNewSeasonName(e.target.value)}
                    />
                    <button
                      type="button"
                      className={styles.addSeasonButton}
                      onClick={state.handleAddSeason}
                    >
                      Add
                    </button>
                    {state.seasonOptions.length > 0 && (
                      <button
                        type="button"
                        className={styles.addSeasonButton}
                        onClick={() => state.setShowNewSeason(false)}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Paid Content */}
            <Toggle
              label="Paid content"
              checked={state.isPaid}
              onChange={state.setIsPaid}
              disabled={!state.canAcceptPayments}
              hint={!state.canAcceptPayments ? 'Connect your Stripe account to monetize your content' : undefined}
              hintHref={!state.canAcceptPayments ? '/profile' : undefined}
            />
            {state.isPaid && (
              <div className={styles.row}>
                <div className={`${styles.fieldGroup} flex-1`}>
                  <label className={styles.label} htmlFor="price">Price</label>
                  <input
                    id="price"
                    type="number"
                    className={styles.input}
                    placeholder="0.00"
                    step="0.01"
                    value={state.price}
                    onChange={(e) => state.setPrice(e.target.value)}
                  />
                </div>
                <div className={`${styles.fieldGroup} w-32`}>
                  <SelectDropdown
                    label="Currency"
                    value={state.currency}
                    options={CURRENCY_OPTIONS}
                    onChange={state.setCurrency}
                  />
                </div>
              </div>
            )}

            {/* Hidden */}
            <Toggle
              label="Hidden episode"
              checked={state.hidden}
              onChange={state.setHidden}
            />

            {state.error && <p className={styles.errorText}>{state.error}</p>}

            <button
              type="button"
              className={styles.submitButton}
              disabled={!state.canProceedToReview}
              onClick={state.handleGoToReview}
            >
              Review & Publish
            </button>
          </div>
        ) : (
          /* ───── Review Step ───── */
          <div className={styles.reviewSection}>
            <div className={styles.reviewCard}>
              <div>
                <p className={styles.reviewLabel}>Series</p>
                <p className={styles.reviewValue}>{selectedSeries?.label}</p>
              </div>
              <div>
                <p className={styles.reviewLabel}>Title</p>
                <p className={styles.reviewValue}>{state.title}</p>
              </div>
              {state.description && (
                <div>
                  <p className={styles.reviewLabel}>Description</p>
                  <p className={styles.reviewValue}>{state.description}</p>
                </div>
              )}
              <div>
                <p className={styles.reviewLabel}>Release</p>
                <p className={styles.reviewValue}>{state.releaseType}</p>
              </div>
              {state.releaseType === 'date' && state.scheduledDate && (
                <div>
                  <p className={styles.reviewLabel}>Scheduled Date</p>
                  <p className={styles.reviewValue}>
                    {new Date(state.scheduledDate).toLocaleString()}
                  </p>
                </div>
              )}
              {state.releaseType === 'fundraise' && state.fundraiseAmount && (
                <div>
                  <p className={styles.reviewLabel}>Fundraise Goal</p>
                  <p className={styles.reviewValue}>${state.fundraiseAmount}</p>
                </div>
              )}
              {state.season && (
                <div>
                  <p className={styles.reviewLabel}>Season</p>
                  <p className={styles.reviewValue}>{state.season}</p>
                </div>
              )}
              {state.isPaid && (
                <div>
                  <p className={styles.reviewLabel}>Price</p>
                  <p className={styles.reviewValue}>
                    {state.price} {state.currency.toUpperCase()}
                  </p>
                </div>
              )}
              <div>
                <p className={styles.reviewLabel}>Video</p>
                <p className={styles.reviewValue}>
                  {state.videoFile?.name} —{' '}
                  {state.uploadState.status === 'success'
                    ? 'Uploaded'
                    : `Uploading ${Math.round(state.uploadState.progress * 100)}%`}
                </p>
              </div>
            </div>

            {state.error && <p className={styles.errorText}>{state.error}</p>}

            <div className={styles.buttonRow}>
              <button type="button" className={styles.backButton} onClick={state.handleBack}>
                Back
              </button>
              <button
                type="button"
                className={styles.submitButton}
                disabled={state.submitting}
                onClick={state.handleSubmit}
              >
                {state.submitting ? 'Publishing...' : 'Publish Episode'}
              </button>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
