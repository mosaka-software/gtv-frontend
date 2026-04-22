'use client';

import { useCallback, useRef, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { FilmIcon } from '@/icons';
import { useCreateFilmPage } from './useCreateFilmPage';
import { styles } from './CreateFilmPage.styles';
import type { UploadState } from '@/hooks/useVideoUpload';

function CoverDropZone({
    onFile,
    previewUrl,
    onRemove,
}: {
    onFile: (f: File) => void;
    previewUrl: string | null;
    onRemove: () => void;
}) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [dragOver, setDragOver] = useState(false);

    const handleDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault();
            setDragOver(false);
            const file = e.dataTransfer.files[0];
            if (file?.type.startsWith('image/')) onFile(file);
        },
        [onFile],
    );

    const handleSelect = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const file = e.target.files?.[0];
            if (file) onFile(file);
            e.target.value = '';
        },
        [onFile],
    );

    if (previewUrl) {
        return (
            <div className={styles.coverPreviewWrap}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={previewUrl} alt="Cover preview" className={styles.coverPreviewImg} />
                <button type="button" className={styles.coverRemoveButton} onClick={onRemove}>
                    Remove
                </button>
            </div>
        );
    }

    return (
        <div
            className={dragOver ? styles.coverDropzoneActive : styles.coverDropzone}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
        >
            <p className={styles.coverDropzoneText}>Drag and drop an image, or click to browse</p>
            <p className={styles.coverDropzoneHint}>JPG, PNG, or WebP recommended</p>
            <input
                ref={inputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleSelect}
            />
        </div>
    );
}

function FilmDropZone({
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
                <div className={styles.uploadFileRow}>
                    <span className={styles.uploadFileName}>{videoFile.name}</span>
                    <button type="button" className={styles.uploadRemoveButton} onClick={onRemove}>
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
                        <div className={styles.uploadingBanner}>
                            <p className={styles.uploadingBannerTitle}>
                                Uploading in the background ({Math.round(uploadState.progress * 100)}%)
                            </p>
                            <p className={styles.uploadingBannerSub}>
                                Fill out the details and submit — your film will upload in the background. Once uploaded, processing takes a few minutes. We&apos;ll email you and show a notification here when it&apos;s ready to play. Feel free to leave this tab at any time.
                            </p>
                        </div>
                    </>
                )}
                {uploadState.status === 'success' && (
                    <div className={styles.uploadingBanner}>
                        <p className={styles.uploadingBannerTitle}>Upload complete — processing now</p>
                        <p className={styles.uploadingBannerSub}>
                            Your video is being processed by our servers. This usually takes a couple of minutes. We&apos;ll send you an email and a notification when it&apos;s ready to play.
                        </p>
                    </div>
                )}
                {uploadState.status === 'error' && (
                    <p className={styles.uploadError}>Upload failed — remove and try again</p>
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
            <div className={styles.dropzoneIcon}><FilmIcon size={36} /></div>
            <p className={styles.dropzoneText}>Drag and drop your film file, or click to browse</p>
            <p className={styles.dropzoneHint}>Upload starts immediately — you can create the film while it runs</p>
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

export default function CreateFilmPage() {
    const {
        title,
        setTitle,
        slug,
        handleSlugChange,
        description,
        setDescription,
        submitting,
        error,
        slugValid,
        canSubmit,
        handleSubmit,
        coverFile,
        coverPreviewUrl,
        handleCoverSelect,
        handleCoverRemove,
        filmVideoFile,
        filmUploadState,
        handleFilmSelect,
        handleFilmRemove,
        filmPrice,
        setFilmPrice,
        handleSaveDraft,
    } = useCreateFilmPage();

    return (
        <AppShell>
            <div className={styles.container}>
                <div className={styles.header}>
                    <h1 className={styles.title}>Create Film</h1>
                    <p className={styles.subtitle}>Upload and publish your film</p>
                </div>

                <form
                    className={styles.form}
                    onSubmit={(e) => {
                        e.preventDefault();
                        handleSubmit();
                    }}
                >
                    <div className={styles.fieldGroup}>
                        <label className={styles.label} htmlFor="title">
                            Title
                        </label>
                        <input
                            id="title"
                            type="text"
                            className={styles.input}
                            placeholder="My Film"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                    </div>

                    <div className={styles.fieldGroup}>
                        <label className={styles.label} htmlFor="slug">
                            Slug
                        </label>
                        <input
                            id="slug"
                            type="text"
                            className={styles.input}
                            placeholder="my-film"
                            value={slug}
                            onChange={(e) => handleSlugChange(e.target.value)}
                        />
                        {slug && !slugValid && (
                            <p className={styles.errorText}>
                                Slug must be 3-50 characters, lowercase alphanumeric and hyphens only
                            </p>
                        )}
                        {slug && slugValid && (
                            <p className={styles.slugPreview}>
                                Your film URL will include: {slug}
                            </p>
                        )}
                    </div>

                    <div className={styles.fieldGroup}>
                        <label className={styles.label} htmlFor="description">
                            Description
                        </label>
                        <textarea
                            id="description"
                            className={styles.textarea}
                            placeholder="What is your film about?"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />
                    </div>

                    <div className={styles.fieldGroup}>
                        <label className={styles.labelOptional} htmlFor="cover">
                            Cover Thumbnail
                        </label>
                        <CoverDropZone
                            onFile={handleCoverSelect}
                            previewUrl={coverPreviewUrl}
                            onRemove={handleCoverRemove}
                        />
                    </div>

                    <div className={styles.fieldGroup}>
                        <label className={styles.labelOptional} htmlFor="film">
                            Film
                        </label>
                        <FilmDropZone
                            onFile={handleFilmSelect}
                            videoFile={filmVideoFile}
                            uploadState={filmUploadState}
                            onRemove={handleFilmRemove}
                        />
                    </div>

                    {filmVideoFile && (
                        <div className={styles.fieldGroup}>
                            <label className={styles.label} htmlFor="film-price">
                                Price
                            </label>
                            <div className={styles.priceWrap}>
                                <span className={styles.priceCurrency}>$</span>
                                <input
                                    id="film-price"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    className={styles.priceInput}
                                    placeholder="0.00"
                                    value={filmPrice}
                                    onChange={(e) => setFilmPrice(e.target.value)}
                                />
                            </div>
                            <p className={styles.priceHint}>Set to 0 to make the film free</p>
                            <p className={styles.priceHint}>
                                To receive payouts, make sure your{' '}
                                <a href="/profile" className="text-guillotine-accent hover:underline">
                                    Stripe account
                                </a>
                                {' '}is connected — you can do this from your profile at any time.
                            </p>
                        </div>
                    )}

                    {error && <p className={styles.errorText}>{error}</p>}

                    <div className={styles.buttonRow}>
                        <button
                            type="submit"
                            className={submitting ? styles.submitButtonLoading : styles.submitButton}
                            disabled={!canSubmit}
                        >
                            {submitting ? 'Creating...' : 'Create Film'}
                        </button>
                        <button
                            type="button"
                            className={styles.draftButton}
                            disabled={!canSubmit}
                            onClick={handleSaveDraft}
                        >
                            Save as Draft
                        </button>
                    </div>
                </form>
            </div>
        </AppShell>
    );
}
