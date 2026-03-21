import * as Clipboard from 'expo-clipboard';
import { File, Paths, Directory } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Alert, InteractionManager, Platform, Share } from 'react-native';

const BASE_URL = 'https://guillotine.tv'; // PLACEHOLDER

export const buildSeriesShareUrl = (seriesId: number): string =>
    `${BASE_URL}/series/${seriesId}`;

export const buildEpisodeShareUrl = (seriesId: number, episodeId: number): string =>
    `${BASE_URL}/series/${seriesId}/episode/${episodeId}`;

export const buildShareMessage = (title: string, url: string): string =>
    `Check out "${title}" on Guillotine!\n${url}`;

/**
 * Share a local file (image or video) via the native share sheet.
 */
export const shareWithMedia = async (fileUri: string, message: string): Promise<void> => {
    console.log('[share] shareWithMedia called with:', { fileUri, message });

    const isAvailable = await Sharing.isAvailableAsync();
    console.log('[share] Sharing.isAvailableAsync():', isAvailable);

    if (!isAvailable) {
        console.log('[share] Sharing not available, falling back to text-only');
        await shareTextOnly(message);
        return;
    }

    // Determine mimeType from extension for proper iOS UTI resolution
    const ext = fileUri.match(/\.(\w+)$/)?.[1]?.toLowerCase();
    const mimeType = ext === 'mov' ? 'video/quicktime'
        : ext === 'mp4' ? 'video/mp4'
        : ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg'
        : ext === 'png' ? 'image/png'
        : undefined;

    try {
        // Wait for any in-flight modal dismissals (e.g. ImagePicker) to complete
        // before presenting the share sheet, otherwise iOS silently drops it.
        await new Promise<void>(resolve => {
            InteractionManager.runAfterInteractions(() => {
                setTimeout(resolve, 500);
            });
        });

        console.log('[share] About to call Sharing.shareAsync with mimeType:', mimeType);
        await Sharing.shareAsync(fileUri, {
            dialogTitle: message,
            ...(mimeType && { mimeType }),
        });
        console.log('[share] Sharing.shareAsync completed');
    } catch (err) {
        console.error('[share] Sharing.shareAsync error:', err);
        throw err;
    }
};

/**
 * Share text + URL via the built-in RN Share API (no file).
 */
export const shareTextOnly = async (message: string, url?: string): Promise<void> => {
    try {
        // iOS supports separate url field; Android only uses message
        const content = Platform.OS === 'ios' && url
            ? { message, url }
            : { message: url ? `${message}\n${url}` : message };

        await Share.share(content);
    } catch {
        // User cancelled or share failed — do nothing
    }
};

/**
 * Copy a URL to clipboard and show confirmation.
 */
export const copyLinkFallback = async (url: string): Promise<void> => {
    await Clipboard.setStringAsync(url);
    Alert.alert('Link Copied', 'The link has been copied to your clipboard.');
};

/**
 * Download a remote image to a temp file for sharing.
 * Returns the local file URI.
 */
export const downloadToTempFile = async (remoteUrl: string): Promise<string> => {
    const destination = new Directory(Paths.cache);
    const file = await File.downloadFileAsync(remoteUrl, destination);
    return file.uri;
};