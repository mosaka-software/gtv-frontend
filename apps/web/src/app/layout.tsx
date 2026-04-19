import type { Metadata, Viewport } from 'next';
import { Anton } from 'next/font/google';
import { QueryProvider } from '@/providers/QueryProvider';
import { AuthProvider } from '@/providers/AuthProvider';
import { ToastProvider } from '@/providers/ToastProvider';
import { AuthHashRedirect } from '@/components/auth/AuthHashRedirect';
import '@/styles/globals.css';

const anton = Anton({
    weight: '400',
    subsets: ['latin'],
    variable: '--font-anton',
});

export const metadata: Metadata = {
    title: 'Guillotine',
    description: 'Independent film & episodic content platform',
};

export const viewport: Viewport = {
    width: 'device-width',
    initialScale: 1,
    viewportFit: 'cover',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" className={`dark ${anton.variable}`}>
            <body suppressHydrationWarning>
                <QueryProvider>
                    <AuthProvider>
                        <ToastProvider>
                            <AuthHashRedirect />
                            <div className="min-h-screen flex flex-col">
                                {children}
                            </div>
                        </ToastProvider>
                    </AuthProvider>
                </QueryProvider>
            </body>
        </html>
    );
}
