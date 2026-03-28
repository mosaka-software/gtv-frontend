'use client';

import type { ReactNode } from 'react';

interface ContentShelfProps {
    title: string;
    children: ReactNode;
}

export function ContentShelf({ title, children }: ContentShelfProps) {
    return (
        <section className="py-6 md:py-10">
            <h2 className="text-xl md:text-2xl font-semibold tracking-tight px-5 md:px-10 mb-4">
                {title}
            </h2>
            <div className="overflow-x-auto scrollbar-none snap-x snap-mandatory scroll-pl-5 md:scroll-pl-10 flex gap-3 md:gap-4 px-5 md:px-10">
                {children}
                {/* End spacer for last card snap */}
                <div className="shrink-0 w-5 md:w-10" />
            </div>
        </section>
    );
}
