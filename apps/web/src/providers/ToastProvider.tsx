'use client';

import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

export type ToastType = 'success' | 'error' | 'info';

interface Toast {
    id: number;
    message: string;
    type: ToastType;
}

interface ToastContextValue {
    showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

let nextId = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const dismiss = useCallback((id: number) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const showToast = useCallback(
        (message: string, type: ToastType = 'info') => {
            const id = ++nextId;
            setToasts((prev) => [...prev, { id, message, type }]);
            setTimeout(() => dismiss(id), 10000);
        },
        [dismiss],
    );

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            {/* Toast container */}
            <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none">
                {toasts.map((toast) => (
                    <div
                        key={toast.id}
                        className={[
                            'pointer-events-auto flex items-center gap-3 rounded-xl bg-glass-base border border-glass-border backdrop-blur-md px-4 py-3 max-w-xs',
                            toast.type === 'success' && 'toast-pulse-success',
                            toast.type === 'error'   && 'toast-pulse-error',
                            toast.type === 'info'    && 'toast-pulse-info',
                        ].filter(Boolean).join(' ')}
                    >
                        {/* accent dot */}
                        <span
                            className={[
                                'shrink-0 h-1.5 w-1.5 rounded-full',
                                toast.type === 'success' && 'bg-green-400',
                                toast.type === 'error'   && 'bg-red-400',
                                toast.type === 'info'    && 'bg-guillotine-text-secondary',
                            ]
                                .filter(Boolean)
                                .join(' ')}
                        />
                        <span className="flex-1 text-sm text-guillotine-text leading-snug">
                            {toast.message}
                        </span>
                        <button
                            type="button"
                            onClick={() => dismiss(toast.id)}
                            className="shrink-0 text-guillotine-text-secondary hover:text-guillotine-text transition-colors text-xs"
                            aria-label="Dismiss"
                        >
                            ✕
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}

export function useToast(): ToastContextValue {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error('useToast must be used within ToastProvider');
    return ctx;
}
