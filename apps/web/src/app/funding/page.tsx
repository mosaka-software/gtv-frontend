import type { Metadata } from 'next';
import { FundingSurvey } from '@/components/funding/FundingSurvey';

export const metadata: Metadata = {
    title: 'Sow Fund Radar — Funding matched to your film | Dory',
    description:
        'Tell us about your work once. We\'ll send you the grants, labs, and fellowships you should actually apply for — matched to you, not a generic list.',
};

export default function FundingPage() {
    return (
        <main className="min-h-screen bg-guillotine-bg flex flex-col items-center justify-center px-6 py-20">
            <FundingSurvey />
        </main>
    );
}
