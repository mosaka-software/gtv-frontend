'use client';

import { useCallback, useRef, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { ReleaseType } from '@guillotine/shared';
import { FilmIcon } from '@/icons';
import { useCreateEpisodePage, type Step } from './useCreateEpisodePage';
import type { UploadState } from '@/hooks/useVideoUpload';
import type { DropdownOption } from '@/hooks/useSeriesOptions';
import { styles } from './CreateEpisodePage.styles';

function Toggle({
    checked,
    onChange,
    label,
}: {
    checked: boolean;
    onChange: (v: boolean) => void;
    label: string;
}) {
    return (
        <div className={styles.toggleRow}>
            <span className={styles.label}>{label}</span>
            <button
                type="button"
                className={`${styles.toggle} ${checked ? styles.toggleOn : styles.toggleOff}`}
                onClick={() => onChange(!checked)}
            >
                <span className={`${styles.toggleDot} ${checked ? styles.toggleDotOn : styles.toggleDotOff}`} />
            </button>
        </div>
    );
}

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
                    <span className="text-sm text-guillotine-text-primary">{videoFile.name}</span>
                    <button
                        type="button"
                        className="text-sm text-red-400 hover:text-red-300"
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
                        <p className={styles.uploadStatus}>
                            Uploading... {Math.round(uploadState.progress * 100)}%
                        </p>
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
            onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
        >
            <div className={styles.dropzoneIcon}><FilmIcon size={40} /></div>
            <p className={styles.dropzoneText}>
                Drag and drop a video file, or click to browse
            </p>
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
    const selectedSeries = state.seriesOptions.find((o) => o.value === state.seriesId);

    return (
        <AppShell>
            <div className={styles.container}>
                <div className={styles.header}>
                    <h1 className={styles.title}>Upload Episode</h1>
                    <p className={styles.subtitle}>
                        {state.step === 'details' ? 'Add episode details' : 'Review and publish'}
                    </p>
                </div>

                {state.step === 'details' ? (
                    /* ───── Details Step ───── */
                    <div className={styles.form}>
                        {/* Series Selector */}
                        <div className={styles.fieldGroup}>
                            <label className={styles.label} htmlFor="series">Series</label>
                            {state.seriesLoading ? (
                                <p className="text-sm text-guillotine-text-secondary">Loading series...</p>
                            ) : (
                                <select
                                    id="series"
                                    className={styles.select}
                                    value={state.seriesId}
                                    onChange={(e) => state.setSeriesId(e.target.value)}
                                >
                                    {state.seriesOptions.map((opt: DropdownOption) => (
                                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                                    ))}
                                </select>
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

                        {/* Release Type */}
                        <div className={styles.fieldGroup}>
                            <label className={styles.label}>Release Type</label>
                            <div className={styles.radioGroup}>
                                {[
                                    { value: ReleaseType.IMMEDIATE, label: 'Immediate' },
                                    { value: ReleaseType.DATE, label: 'Scheduled' },
                                    { value: ReleaseType.FUNDRAISE, label: 'Fundraise' },
                                ].map((opt) => (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        className={state.releaseType === opt.value ? styles.radioOptionSelected : styles.radioOption}
                                        onClick={() => state.setReleaseType(opt.value)}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Scheduled Date */}
                        {state.releaseType === ReleaseType.DATE && (
                            <div className={styles.fieldGroup}>
                                <label className={styles.label} htmlFor="scheduled-date">Release Date</label>
                                <input
                                    id="scheduled-date"
                                    type="datetime-local"
                                    className={styles.input}
                                    value={state.scheduledDate}
                                    onChange={(e) => state.setScheduledDate(e.target.value)}
                                />
                            </div>
                        )}

                        {/* Fundraise Amount */}
                        {state.releaseType === ReleaseType.FUNDRAISE && (
                            <div className={styles.fieldGroup}>
                                <label className={styles.label} htmlFor="fundraise-amount">Fundraise Goal ($)</label>
                                <input
                                    id="fundraise-amount"
                                    type="number"
                                    className={styles.input}
                                    placeholder="100"
                                    value={state.fundraiseAmount}
                                    onChange={(e) => state.setFundraiseAmount(e.target.value)}
                                />
                            </div>
                        )}

                        {/* Season */}
                        <div className={styles.fieldGroup}>
                            <label className={styles.label}>Season</label>
                            {state.seasonOptions.length > 0 && !state.showNewSeason ? (
                                <div className={styles.seasonRow}>
                                    <select
                                        className={styles.select}
                                        value={state.season}
                                        onChange={(e) => state.setSeason(e.target.value)}
                                    >
                                        <option value="">No season</option>
                                        {state.seasonOptions.map((opt: DropdownOption) => (
                                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                                        ))}
                                    </select>
                                    <button type="button" className={styles.addSeasonButton} onClick={() => state.setShowNewSeason(true)}>
                                        + New
                                    </button>
                                </div>
                            ) : (
                                <div className={styles.seasonRow}>
                                    <input
                                        type="text"
                                        className={styles.input}
                                        placeholder="Season name"
                                        value={state.newSeasonName}
                                        onChange={(e) => state.setNewSeasonName(e.target.value)}
                                    />
                                    <button type="button" className={styles.addSeasonButton} onClick={state.handleAddSeason}>
                                        Add
                                    </button>
                                    {state.seasonOptions.length > 0 && (
                                        <button type="button" className={styles.addSeasonButton} onClick={() => state.setShowNewSeason(false)}>
                                            Cancel
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Paid Content */}
                        <Toggle label="Paid content" checked={state.isPaid} onChange={state.setIsPaid} />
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
                                    <label className={styles.label} htmlFor="currency">Currency</label>
                                    <select
                                        id="currency"
                                        className={styles.select}
                                        value={state.currency}
                                        onChange={(e) => state.setCurrency(e.target.value)}
                                    >
                                        <option value="usd">USD</option>
                                        <option value="eur">EUR</option>
                                        <option value="gbp">GBP</option>
                                    </select>
                                </div>
                            </div>
                        )}

                        {/* Hidden */}
                        <Toggle label="Hidden episode" checked={state.hidden} onChange={state.setHidden} />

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
