'use client';

import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'ghost';
    children: ReactNode;
}

export function Button({ variant = 'primary', children, className = '', ...props }: ButtonProps) {
    const variants = {
        primary: 'bg-guillotine-accent hover:bg-guillotine-accent-hover text-black font-medium',
        secondary: 'bg-glass-base border border-glass-border hover:bg-glass-base-bright text-guillotine-text',
        ghost: 'hover:bg-white/5 text-guillotine-text-secondary hover:text-guillotine-text',
    };

    return (
        <button
            className={`px-6 py-3 rounded-xl transition-all duration-200 cursor-pointer active:scale-[0.97] ${variants[variant]} ${className}`}
            {...props}
        >
            {children}
        </button>
    );
}
