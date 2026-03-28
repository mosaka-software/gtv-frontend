'use client';

import { Suspense } from 'react';
import { NavHeader } from '@/components/navHeader';

export function Header() {
    return (
        <Suspense>
            <NavHeader />
        </Suspense>
    );
}
