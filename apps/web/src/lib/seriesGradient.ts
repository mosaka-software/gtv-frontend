function hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
    }
    return Math.abs(hash);
}

function seededRandom(seed: number): () => number {
    let s = seed;
    return () => {
        s = (s * 16807 + 0) % 2147483647;
        return s / 2147483647;
    };
}

export function getSeriesGradient(title: string) {
    const hash = hashString(title);
    const rand = seededRandom(hash);

    const hue1 = Math.floor(rand() * 360);
    const hue2 = (hue1 + 30 + Math.floor(rand() * 40)) % 360;
    const sat1 = 25 + Math.floor(rand() * 20); // 25-45%
    const sat2 = 25 + Math.floor(rand() * 20);
    const light1 = 12 + Math.floor(rand() * 10); // 12-22%
    const light2 = 12 + Math.floor(rand() * 10);

    const accentHue = (hue1 + 60) % 360;

    return {
        hero: `linear-gradient(135deg, hsl(${hue1}, ${sat1}%, ${light1}%) 0%, hsl(${hue2}, ${sat2}%, ${light2}%) 100%)`,
        card: `linear-gradient(145deg, hsl(${hue1}, ${sat1}%, ${light1 + 2}%) 0%, hsl(${hue2}, ${sat2}%, ${light2 + 2}%) 100%)`,
        accent: `hsl(${accentHue}, ${sat1 + 10}%, ${light1 + 20}%)`,
    };
}
