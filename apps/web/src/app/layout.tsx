import type { Metadata, Viewport } from 'next';
import { Anton } from 'next/font/google';
import { QueryProvider } from '@/providers/QueryProvider';
import { AuthProvider } from '@/providers/AuthProvider';
import { ToastProvider } from '@/providers/ToastProvider';
import { SignupNudgeProvider } from '@/providers/SignupNudgeProvider';
import { VideoUploadProvider } from '@/providers/VideoUploadProvider';
import { AuthHashRedirect } from '@/components/auth/AuthHashRedirect';
import { SiteGuard } from '@/components/shared/SiteGuard';
import '@/styles/globals.css';

const anton = Anton({
    weight: '400',
    subsets: ['latin'],
    variable: '--font-anton',
});

export const metadata: Metadata = {
    title: 'Dory',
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
                            <VideoUploadProvider>
                                <SignupNudgeProvider>
                                    <AuthHashRedirect />
                                    <SiteGuard>
                                        <div className="min-h-screen flex flex-col">
                                            {children}
                                        </div>
                                    </SiteGuard>
                                </SignupNudgeProvider>
                                            </VideoUploadProvider>
                        </ToastProvider>
                    </AuthProvider>
                </QueryProvider>
            </body>
        </html>
    );
}
