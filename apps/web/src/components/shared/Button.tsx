'use client';

import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'ghost';
    children: ReactNode;
}

export function Button({ variant = 'primary', children, className = '', ...props }: ButtonProps) {
    const variants = {
        primary: 'rounded-full border border-guillotine-accent/40 bg-guillotine-accent/[0.06] text-guillotine-accent font-medium hover:bg-guillotine-accent/12 hover:border-guillotine-accent/60',
        secondary: 'bg-glass-base border border-glass-border hover:bg-glass-base-bright text-guillotine-text',
        ghost: 'hover:bg-white/5 text-guillotine-text-secondary hover:text-guillotine-text',
    };

    return (
        <button
            className={`px-6 py-3 rounded-full transition-all duration-200 cursor-pointer active:scale-[0.97] ${variants[variant]} ${className}`}
            {...props}
        >
            {children}
        </button>
    );
}
