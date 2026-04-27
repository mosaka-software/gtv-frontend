'use client';

import { useState, useEffect } from 'react';
import type { ComponentType } from 'react';

const loadWidget =
    process.env.NODE_ENV === 'development'
        ? // @ts-ignore - dev-only sibling package, not present in production builds
          () => import('@guillotine/dev-widget/widget')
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
