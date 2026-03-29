/**
 * Dark cinematic color palette
 * Inspired by "Open - a mindfulness studio"
 */
export const NOTION = {
    // Backgrounds
    background: '#000000',
    backgroundSecondary: '#111111',

    // Text
    text: '#F0ECE5',
    textSecondary: '#8A8578',

    // Borders
    border: '#1C1C1C',

    // Accent (interactive elements — sage green)
    accent: '#9BA690',
    accentHover: '#8A9580',

    // Utility
    white: '#FFFFFF',
} as const;

export type NotionColor = typeof NOTION[keyof typeof NOTION];
