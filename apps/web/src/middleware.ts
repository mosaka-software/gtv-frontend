import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PROTECTED_PATHS = ['/checkout'];
const UNPROTECTED_PATHS = ['/checkout/success'];

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    const isProtected =
        PROTECTED_PATHS.some((path) => pathname.startsWith(path)) &&
        !UNPROTECTED_PATHS.some((path) => pathname.startsWith(path));

    if (isProtected) {
        // Check for supabase auth cookie
        const hasAuth = request.cookies.getAll().some((c) => c.name.startsWith('sb-'));

        if (!hasAuth) {
            const signInUrl = new URL('/sign-in', request.url);
            signInUrl.searchParams.set('redirect', pathname);
            return NextResponse.redirect(signInUrl);
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/checkout/:path*'],
};
