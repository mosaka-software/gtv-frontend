'use client';

import type { ReactNode } from 'react';
import { Header } from './Header';
import { Footer } from './Footer';

interface AppShellProps {
    children: ReactNode;
    heroMode?: boolean;
}

export function AppShell({ children, heroMode = false }: AppShellProps) {
    return (
        <>
            <Header />
            <main className={heroMode ? 'flex-1' : 'flex-1 pt-14 md:pt-16'}>
                {children}
            </main>
            <Footer />
        </>
    );
}
