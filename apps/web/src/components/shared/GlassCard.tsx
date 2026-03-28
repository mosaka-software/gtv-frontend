'use client';

import type { ReactNode } from 'react';

interface GlassCardProps {
    children: ReactNode;
    className?: string;
}

export function GlassCard({ children, className = '' }: GlassCardProps) {
    return (
        <div
            className={`bg-glass-base border border-glass-border rounded-2xl backdrop-blur-md ${className}`}
        >
            {children}
        </div>
    );
}
