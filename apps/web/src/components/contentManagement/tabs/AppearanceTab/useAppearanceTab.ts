'use client';

import { useState, useMemo, useCallback, useRef } from 'react';
import type { Layout, LayoutItem } from 'react-grid-layout';
import { seriesService, getSupabase } from '@guillotine/shared';
import { useSeriesManagerContext } from '../../context';
import type { WidgetType, PageConfig, SeriesTemplate } from '../../types';
import { WIDGET_REGISTRY, getDefaultPageConfig } from '../../types';

export interface UseAppearanceTabResult {
  layout: Layout;
  pageConfig: PageConfig;
  enabledTypes: Set<WidgetType>;
  isDirty: boolean;
  saving: boolean;
  saveError: string | null;
  uploading: boolean;
  uploadError: string | null;
  coverUrl: string | null;
  template: string;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  handleLayoutChange: (newLayout: Layout) => void;
  handleResize: (_l: Layout, _old: LayoutItem | null, item: LayoutItem | null) => void;
  handleResizeStop: () => void;
  handleDrag: (_l: Layout, _old: LayoutItem | null, item: LayoutItem | null) => void;
  handleDragStop: () => void;
  handleToggleWidget: (type: WidgetType, enabled: boolean) => void;
  handleAddVideoSection: (label: string) => void;
  handleRemoveVideoSection: (id: string) => void;
  handleRenameVideoSection: (id: string, label: string) => void;
  handleSave: () => Promise<void>;
  handleResetToTemplate: () => void;
  handleCoverUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
  liveDims: { id: string; w: number; h: number } | null;
}

export function useAppearanceTab(): UseAppearanceTabResult {
  const { series, coverUrl, setCoverUrl, pageConfig, setPageConfig, template } = useSeriesManagerContext();

  const [savedConfigJson, setSavedConfigJson] = useState(() => JSON.stringify(pageConfig));
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [liveDims, setLiveDims] = useState<{ id: string; w: number; h: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isDirty = useMemo(
    () => JSON.stringify(pageConfig) !== savedConfigJson,
    [pageConfig, savedConfigJson],
  );

  const enabledTypes = useMemo(
    () => new Set(pageConfig.widgets.map((w) => w.type)),
    [pageConfig],
  );

  // Grid layout uses widget id as the key so multiple video_section instances can coexist
  const layout: Layout = useMemo(
    () =>
      pageConfig.widgets.map((w) => ({
        i: w.id,
        x: w.x,
        y: w.y,
        w: w.w,
        h: w.h,
        minW: 2,
        minH: 2,
      })),
    [pageConfig],
  );

  const handleLayoutChange = useCallback(
    (newLayout: Layout) => {
      setPageConfig((prev) => ({
        widgets: prev.widgets.map((widget) => {
          const item = newLayout.find((l) => l.i === widget.id);
          if (!item) return widget;
          return { ...widget, x: item.x, y: item.y, w: item.w, h: item.h };
        }),
      }));
    },
    [setPageConfig],
  );

  const handleResize = useCallback(
    (_l: Layout, _old: LayoutItem | null, item: LayoutItem | null) => {
      if (item) setLiveDims({ id: item.i, w: item.w, h: item.h });
    },
    [],
  );
  const handleResizeStop = useCallback(() => setLiveDims(null), []);

  const handleDrag = useCallback(
    (_l: Layout, _old: LayoutItem | null, item: LayoutItem | null) => {
      if (item) setLiveDims({ id: item.i, w: item.w, h: item.h });
    },
    [],
  );
  const handleDragStop = useCallback(() => setLiveDims(null), []);

  const handleToggleWidget = useCallback(
    (type: WidgetType, enabled: boolean) => {
      setPageConfig((prev) => {
        if (enabled) {
          if (prev.widgets.some((w) => w.type === type)) return prev;
          const maxY = prev.widgets.reduce((max, w) => Math.max(max, w.y + w.h), 0);
          // Singleton widgets use their type as id
          return { widgets: [...prev.widgets, { id: type, type, x: 0, y: maxY, w: 6, h: 4 }] };
        }
        if (WIDGET_REGISTRY[type].required) return prev;
        return { widgets: prev.widgets.filter((w) => w.id !== type) };
      });
    },
    [setPageConfig],
  );

  const handleAddVideoSection = useCallback(
    (label: string) => {
      const id = `vs_${Date.now()}`;
      setPageConfig((prev) => {
        const maxY = prev.widgets.reduce((max, w) => Math.max(max, w.y + w.h), 0);
        return {
          widgets: [
            ...prev.widgets,
            { id, type: 'video_section' as WidgetType, x: 0, y: maxY, w: 12, h: 6,
              config: { label, season: label } },
          ],
        };
      });
    },
    [setPageConfig],
  );

  const handleRemoveVideoSection = useCallback(
    (id: string) => {
      setPageConfig((prev) => ({
        widgets: prev.widgets.filter((w) => w.id !== id),
      }));
    },
    [setPageConfig],
  );

  const handleRenameVideoSection = useCallback(
    (id: string, label: string) => {
      setPageConfig((prev) => ({
        widgets: prev.widgets.map((w) =>
          w.id === id ? { ...w, config: { label, season: label } } : w,
        ),
      }));
    },
    [setPageConfig],
  );

  const handleSave = useCallback(async () => {
    setSaving(true);
    setSaveError(null);
    try {
      await seriesService.updateDisplay(series.id, {
        page_config: pageConfig as unknown as Record<string, unknown>,
      });
      setSavedConfigJson(JSON.stringify(pageConfig));
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  }, [series.id, pageConfig]);

  const handleResetToTemplate = useCallback(() => {
    setPageConfig(getDefaultPageConfig(template as SeriesTemplate));
  }, [template, setPageConfig]);

  const handleCoverUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setUploading(true);
      setUploadError(null);
      try {
        const supabase = getSupabase();
        const ext = file.name.split('.').pop() ?? 'jpg';
        const path = `${series.id}/cover.${ext}`;

        const { data, error } = await supabase.storage
          .from('media_assets')
          .upload(path, file, { upsert: true });

        if (error) throw error;

        const { data: { publicUrl } } = supabase.storage
          .from('media_assets')
          .getPublicUrl(data.path);

        await seriesService.updateDisplay(series.id, { cover_url: publicUrl });
        setCoverUrl(publicUrl);
      } catch (err) {
        setUploadError(err instanceof Error ? err.message : 'Upload failed');
      } finally {
        setUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    },
    [series.id, setCoverUrl],
  );

  return {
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
  };
}
