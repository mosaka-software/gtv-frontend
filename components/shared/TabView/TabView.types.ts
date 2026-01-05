import type { ReactNode } from 'react';

export interface Tab {
    icon: ReactNode;
    content: ReactNode;
}

export interface TabViewProps {
    tabs: Tab[];
    initialIndex?: number;
}
