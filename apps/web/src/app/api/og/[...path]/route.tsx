import { ImageResponse } from '@vercel/og';
import type { NextRequest } from 'next/server';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'https://gtv-backend-production.up.railway.app';

export const runtime = 'edge';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ path: string[] }> }
) {
    const { path } = await params;

    let title = 'Guillotine';
    let subtitle = 'Independent film & episodic content';

    try {
        if (path[0] === 'series' && path[1]) {
            const seriesRes = await fetch(`${API_BASE}/series/by-id/${path[1]}`);
            if (seriesRes.ok) {
                const series = await seriesRes.json();
                title = series.title;
                subtitle = series.description?.slice(0, 120) || 'A series on Guillotine';
            }

            if (path[2] === 'episode' && path[3]) {
                const episodeRes = await fetch(`${API_BASE}/episode/${path[3]}`);
                if (episodeRes.ok) {
                    const episode = await episodeRes.json();
                    subtitle = title;
                    title = episode.title;
                }
            }
        }
    } catch {
        // Fall through to default
    }

    return new ImageResponse(
        (
            <div
                style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    padding: '60px',
                    backgroundColor: '#000000',
                    color: '#F0ECE5',
                }}
            >
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '16px',
                    }}
                >
                    <div
                        style={{
                            fontSize: 24,
                            color: '#9BA690',
                            fontWeight: 700,
                            letterSpacing: '0.1em',
                        }}
                    >
                        GUILLOTINE
                    </div>
                    <div
                        style={{
                            fontSize: 56,
                            fontWeight: 700,
                            lineHeight: 1.1,
                            maxWidth: '80%',
                        }}
                    >
                        {title}
                    </div>
                    <div
                        style={{
                            fontSize: 24,
                            color: '#8A8578',
                            maxWidth: '70%',
                        }}
                    >
                        {subtitle}
                    </div>
                </div>
            </div>
        ),
        {
            width: 1200,
            height: 630,
        }
    );
}
