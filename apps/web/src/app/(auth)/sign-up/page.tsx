'use client';

import { useRouter } from 'next/navigation';
import { getSupabase, whitelistService } from '@guillotine/shared';
import { AuthForm } from '@/components/auth/AuthForm';
import { useAuthContext } from '@/providers/AuthProvider';

export default function SignUpPage() {
    const router = useRouter();
    const { signUp } = useAuthContext();

    const handleSignUp = async (email: string, password: string) => {
        const result = await signUp(email, password);
        if (result.error) return result;

        // If signup returned a session (email confirmation disabled), route
        // whitelisted creators through the onboarding wizard. If no session
        // was created, the confirm-signup page handles routing after the
        // user clicks the confirmation link.
        const { data } = await getSupabase().auth.getSession();
        if (!data.session) {
            router.push('/');
            return result;
        }
        try {
            const { whitelisted } = await whitelistService.check();
            router.push(whitelisted ? '/onboarding' : '/');
        } catch {
            // Whitelist check failure shouldn't trap the user — default home.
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
