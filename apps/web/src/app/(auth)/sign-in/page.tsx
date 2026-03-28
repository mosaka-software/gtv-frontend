'use client';

import { useRouter } from 'next/navigation';
import { AuthForm } from '@/components/auth/AuthForm';
import { useAuthContext } from '@/providers/AuthProvider';

export default function SignInPage() {
    const router = useRouter();
    const { signIn } = useAuthContext();

    const handleSignIn = async (email: string, password: string) => {
        const result = await signIn(email, password);
        if (!result.error) {
            router.push('/');
        }
        return result;
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4">
            <AuthForm mode="sign-in" onSubmit={handleSignIn} />
        </div>
    );
}
