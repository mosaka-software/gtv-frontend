'use client';

import { AppShell } from '@/components/layout/AppShell';
import { useCreateSeriesPage } from './useCreateSeriesPage';
import { styles } from './CreateSeriesPage.styles';

export default function CreateSeriesPage() {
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
    } = useCreateSeriesPage();

    return (
        <AppShell>
            <div className={styles.container}>
                <div className={styles.header}>
                    <h1 className={styles.title}>Create Series</h1>
                    <p className={styles.subtitle}>Set up your new series</p>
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
                            placeholder="My Series"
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
                            placeholder="my-series"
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
                                Your series URL will include: {slug}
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
                            placeholder="What is your series about?"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />
                    </div>

                    {error && <p className={styles.errorText}>{error}</p>}

                    <button
                        type="submit"
                        className={submitting ? styles.submitButtonLoading : styles.submitButton}
                        disabled={!canSubmit}
                    >
                        {submitting ? 'Creating...' : 'Create Series'}
                    </button>
                </form>
            </div>
        </AppShell>
    );
}
