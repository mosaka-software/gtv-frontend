'use client';

import { useState, useEffect } from 'react';
import type { ComponentType } from 'react';

// Module-level conditional — webpack evaluates process.env.NODE_ENV at compile time.
// In production this becomes `false ? ... : null`, so webpack never creates a chunk
// for the widget code. Zero widget bytes in the production build.
const loadWidget =
    process.env.NODE_ENV === 'development'
        ? () => import('@guillotine/dev-widget/widget')
        : null;

export function DevWidget() {
    const [Widget, setWidget] = useState<ComponentType | null>(null);

    useEffect(() => {
        if (!loadWidget) return;
        loadWidget().then((m) => {
            setWidget(() => m.DevChatWidget);
        });
    }, []);

    if (!Widget) return null;
    return <Widget />;
}
