'use client';

import { useState } from 'react';
import 'react-grid-layout/css/styles.css';
import { GridLayout, useContainerWidth } from 'react-grid-layout';
import { useAppearanceTab } from './useAppearanceTab';
import { WIDGET_REGISTRY, TOGGLEABLE_WIDGETS, COMING_SOON_WIDGETS } from '../../types';
import type { WidgetType } from '../../types';
import { styles } from './AppearanceTab.styles';

const GRID_COLS = 12;
const ROW_HEIGHT = 40;
const GRID_MARGIN: [number, number] = [8, 8];

function SectionsPanel({
  videoSections,
  onAdd,
  onRemove,
  onRename,
}: {
  videoSections: Array<{ id: string; label: string }>;
  onAdd: (label: string) => void;
  onRemove: (id: string) => void;
  onRename: (id: string, label: string) => void;
}) {
  const [newLabel, setNewLabel] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingLabel, setEditingLabel] = useState('');

  const handleAdd = () => {
    const trimmed = newLabel.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setNewLabel('');
  };

  const startEdit = (id: string, label: string) => {
    setEditingId(id);
    setEditingLabel(label);
  };

  const commitEdit = (id: string) => {
    const trimmed = editingLabel.trim();
    if (trimmed) onRename(id, trimmed);
    setEditingId(null);
  };

  return (
    <div className={styles.controlSection}>
      <p className={styles.sectionTitle}>Sections</p>
      <p className={styles.sectionDesc}>
        Supplemental sections shown below the film. Each section surfaces videos tagged with
        its name in the content manager.
      </p>

      <div className={styles.sectionsList}>
        {videoSections.length === 0 && (
          <p className="text-xs text-guillotine-text-secondary/50 py-1">No sections yet.</p>
        )}
        {videoSections.map(({ id, label }) => (
          <div key={id} className={styles.sectionRow}>
            {editingId === id ? (
              <input
                autoFocus
                className={styles.sectionEditInput}
                value={editingLabel}
                onChange={(e) => setEditingLabel(e.target.value)}
                onBlur={() => commitEdit(id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitEdit(id);
                  if (e.key === 'Escape') setEditingId(null);
                }}
              />
            ) : (
              <button
                type="button"
                className={styles.sectionLabelBtn}
                onClick={() => startEdit(id, label)}
                title="Click to rename"
              >
                {label}
              </button>
            )}
            <button
              type="button"
              className={styles.sectionRemoveBtn}
              onClick={() => onRemove(id)}
              title="Remove section"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <div className={styles.addSectionRow}>
        <input
          type="text"
          className={styles.addSectionInput}
          placeholder="Section name (e.g. Trailers)"
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') handleAdd(); }}
        />
        <button
          type="button"
          className={styles.addSectionBtn}
          onClick={handleAdd}
          disabled={!newLabel.trim()}
        >
          Add
        </button>
      </div>
    </div>
  );
}

export function AppearanceTab() {
  const {
    layout,
    pageConfig,
    enabledTypes,
    isDirty,
    saving,
    saveError,
    uploading,
    uploadError,
    coverUrl,
    template,
    fileInputRef,
    handleLayoutChange,
    handleResize,
    handleResizeStop,
    handleDrag,
    handleDragStop,
    handleToggleWidget,
    handleAddVideoSection,
    handleRemoveVideoSection,
    handleRenameVideoSection,
    handleSave,
    handleResetToTemplate,
    handleCoverUpload,
    liveDims,
  } = useAppearanceTab();

  const { width, containerRef, mounted } = useContainerWidth();

  const isFilm = template === 'film';

  const videoSections = pageConfig.widgets
    .filter((w) => w.type === 'video_section')
    .map((w) => ({ id: w.id, label: w.config?.label ?? w.id }));

  return (
    <div className={styles.root}>
      <h2 className={styles.title}>Appearance</h2>

      <div className={styles.editorLayout}>
        {/* Left — grid editor */}
        <div className={styles.gridSection}>
          <p className={styles.sectionTitle}>Page Layout</p>
          <p className={styles.sectionDesc}>
            Drag widgets to reposition. Resize from any edge or corner.
          </p>

          <div className={styles.gridEditor} ref={containerRef}>
            {mounted && (
              <GridLayout
                width={width}
                layout={layout}
                gridConfig={{
                  cols: GRID_COLS,
                  rowHeight: ROW_HEIGHT,
                  margin: GRID_MARGIN,
                  containerPadding: [0, 0],
                }}
                dragConfig={{ enabled: true }}
                resizeConfig={{ enabled: true, handles: ['se', 'sw', 'e', 's'] }}
                onLayoutChange={handleLayoutChange}
                onResize={handleResize}
                onResizeStop={handleResizeStop}
                onDrag={handleDrag}
                onDragStop={handleDragStop}
                autoSize
              >
                {pageConfig.widgets.map((w) => {
                  const dims = liveDims?.id === w.id ? liveDims : null;
                  const displayLabel =
                    w.type === 'video_section'
                      ? (w.config?.label ?? 'Section')
                      : WIDGET_REGISTRY[w.type].label;
                  return (
                    <div key={w.id} className={styles.widgetCard}>
                      <span className={styles.widgetCardLabel}>{displayLabel}</span>
                      <span className={styles.widgetCardSize}>
                        {dims?.w ?? w.w}&times;{dims?.h ?? w.h}
                      </span>
                    </div>
                  );
                })}
              </GridLayout>
            )}
          </div>
        </div>

        {/* Right — controls */}
        <div className={styles.controlsPanel}>
          {/* Cover image */}
          <div className={styles.controlSection}>
            <p className={styles.sectionTitle}>Cover Image</p>
            <div className={styles.coverPreview}>
              {coverUrl ? (
                <img src={coverUrl} alt="Cover" className={styles.coverImg} />
              ) : (
                <span className={styles.coverPlaceholder}>No cover image</span>
              )}
            </div>
            {uploadError && <p className={styles.uploadError}>{uploadError}</p>}
            <input
              ref={fileInputRef}
              id="cover-upload"
              type="file"
              accept="image/*"
              className={styles.fileInput}
              onChange={handleCoverUpload}
              disabled={uploading}
            />
            <label
              htmlFor="cover-upload"
              className={`${styles.uploadBtn} ${uploading ? styles.uploadBtnDisabled : ''}`}
            >
              {uploading ? 'Uploading…' : 'Upload Cover'}
            </label>
          </div>

          {/* Film: sections manager — Series: widget toggles */}
          {isFilm ? (
            <SectionsPanel
              videoSections={videoSections}
              onAdd={handleAddVideoSection}
              onRemove={handleRemoveVideoSection}
              onRename={handleRenameVideoSection}
            />
          ) : (
            <div className={styles.controlSection}>
              <p className={styles.sectionTitle}>Widgets</p>
              <p className={styles.sectionDesc}>Toggle to show or hide on your series page.</p>
              <div className={styles.toggleList}>
                {TOGGLEABLE_WIDGETS.map((type: WidgetType) => {
                  const meta = WIDGET_REGISTRY[type];
                  const isEnabled = enabledTypes.has(type);
                  const isLocked = COMING_SOON_WIDGETS.has(type);
                  return (
                    <label
                      key={type}
                      className={isLocked ? styles.toggleRowLocked : styles.toggleRow}
                    >
                      <div className={styles.toggleInfo}>
                        <div className={styles.toggleLabelRow}>
                          <span className={styles.toggleLabel}>{meta.label}</span>
                          {isLocked && (
                            <span className={styles.comingSoonBadge}>Coming Soon</span>
                          )}
                        </div>
                        <span className={styles.toggleDesc}>{meta.description}</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={isEnabled}
                        onChange={(e) => handleToggleWidget(type, e.target.checked)}
                        className={styles.toggleInput}
                        disabled={isLocked}
                      />
                      <span className={`${styles.toggleSwitch} ${isEnabled ? styles.toggleSwitchOn : ''}`} />
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sticky save bar */}
      <div
        className={styles.saveBar}
        style={{
          opacity: isDirty ? 1 : 0,
          transform: `translateX(-50%) translateY(${isDirty ? 0 : 12}px)`,
          pointerEvents: isDirty ? 'auto' : 'none',
        }}
      >
        {saveError ? (
          <span className={styles.saveBarText} style={{ color: '#f87171' }}>{saveError}</span>
        ) : (
          <span className={styles.saveBarText}>You have unsaved layout changes</span>
        )}
        <button className={styles.resetBtn} onClick={handleResetToTemplate} disabled={saving}>
          Reset to template
        </button>
        <button
          className={styles.saveBtn}
          onClick={handleSave}
          disabled={saving || !isDirty}
        >
          {saving ? 'Saving…' : 'Save layout'}
        </button>
      </div>
    </div>
  );
}
