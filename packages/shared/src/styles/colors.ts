/**
 * Dark cinematic color palette
 * Inspired by "Open - a mindfulness studio"
 */
export const NOTION = {
    background: '#000000',
    backgroundSecondary: '#111111',
    text: '#F0ECE5',
    textSecondary: '#8A8578',
    border: '#1C1C1C',
    accent: '#9BA690',
    accentHover: '#8A9580',
    white: '#FFFFFF',
} as const;

export type NotionColor = typeof NOTION[keyof typeof NOTION];
