'use client';

import { useRouter } from 'next/navigation';
import { AuthForm } from '@/components/auth/AuthForm';
import { useAuthContext } from '@/providers/AuthProvider';

export default function SignUpPage() {
    const router = useRouter();
    const { signUp } = useAuthContext();

    const handleSignUp = async (email: string, password: string) => {
        const result = await signUp(email, password);
        if (!result.error) {
            router.push('/');
        }
        return result;
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4">
            <AuthForm mode="sign-up" onSubmit={handleSignUp} />
        </div>
    );
}
