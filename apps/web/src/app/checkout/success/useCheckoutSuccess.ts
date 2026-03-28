import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export function useCheckoutSuccess() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const sessionId = searchParams.get('session_id');

    useEffect(() => {
        if (!sessionId) {
            router.push('/');
        }
    }, [sessionId, router]);

    return { router };
}
