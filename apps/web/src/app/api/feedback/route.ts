import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
    const { type, summary, description } = await req.json();

    if (!summary || !description || !type) {
        return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const webhookUrl = type === 'bug'
        ? process.env.SLACK_WEBHOOK_BUGS
        : process.env.SLACK_WEBHOOK_FEATURES;

    if (!webhookUrl) {
        return NextResponse.json({ error: 'Webhook not configured' }, { status: 500 });
    }

    const emoji = type === 'bug' ? '🐛' : '✨';
    const label = type === 'bug' ? 'Bug Report' : 'Feature Request';

    const res = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            blocks: [
                {
                    type: 'header',
                    text: { type: 'plain_text', text: `${emoji} ${label}` },
                },
                {
                    type: 'section',
                    text: { type: 'mrkdwn', text: `*Summary*\n${summary}` },
                },
                {
                    type: 'section',
                    text: { type: 'mrkdwn', text: `*Description*\n${description}` },
                },
            ],
        }),
    });

    if (!res.ok) {
        return NextResponse.json({ error: 'Failed to send to Slack' }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
}
