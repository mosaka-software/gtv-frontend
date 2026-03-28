import type { Metadata } from 'next';
import { QueryProvider } from '@/providers/QueryProvider';
import { AuthProvider } from '@/providers/AuthProvider';
import '@/styles/globals.css';

export const metadata: Metadata = {
    title: 'Guillotine',
    description: 'Independent film & episodic content platform',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" className="dark">
            <body>
                <QueryProvider>
                    <AuthProvider>
                        <div className="min-h-screen flex flex-col">
                            {children}
                        </div>
                    </AuthProvider>
                </QueryProvider>
            </body>
        </html>
    );
}
