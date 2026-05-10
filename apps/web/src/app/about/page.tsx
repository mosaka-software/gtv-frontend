import { AppShell } from '@/components/layout/AppShell';

export const metadata = {
    title: 'About | Dory',
    description: 'Dory connects filmmakers, investors, and brands — and builds the infrastructure to get stories made and seen.',
};

export default function AboutPage() {
    return (
        <AppShell>
            <div className="max-w-2xl mx-auto px-6 py-24">

                <div className="mb-16">
                    <h1 className="text-3xl sm:text-4xl font-[family-name:var(--font-display)] text-diamond leading-tight tracking-wide mb-6">
                        Most stories never get told — not because they aren&apos;t worth telling, but because the path from idea to audience is broken.
                    </h1>
                    <p className="text-guillotine-text-secondary text-lg leading-relaxed">
                        Dory connects filmmakers, investors, and brands — and builds the infrastructure to get stories made and seen.
                    </p>
                </div>

                <div className="space-y-6 text-guillotine-text text-base leading-relaxed">
                    <p>
                        Storytelling is the most powerful thing humans do. It&apos;s how we make sense of ourselves, each other, and the world.
                    </p>
                    <p>
                        And yet, most stories never get told.
                    </p>
                    <p>
                        Not because they aren&apos;t worth telling — but because the path from idea to audience is expensive, opaque, and controlled by a small number of gatekeepers. Distribution deals, financing structures, festival circuits — these systems weren&apos;t built for the independent filmmaker. They were built around them.
                    </p>
                    <p>
                        The pieces are all there. Filmmakers and showrunners want to create. Producers and investors want to fund work that will perform and matter. Brands want to advertise through highly produced, narrative-driven content. But there&apos;s no platform that intelligently connects them — no infrastructure that uses data to predict whether an investment, a co-production, or a brand partnership is the right fit before anyone takes the risk.
                    </p>
                    <p>
                        That&apos;s the problem we&apos;re solving.
                    </p>
                    <p>
                        Dory is the connecting piece. We use predictive modeling to match the right funders with the right storytellers, push filmmakers out to the communities where their work will land, and give every project the tools to build its own economy — smart crowdfunding, smart co-production, and analysis that identifies which brands and companies are a natural fit for a given story in exchange for placement.
                    </p>
                    <p>
                        We&apos;re technologists and film people. We believe the developments happening right now in AI create a real opening to give independent filmmakers access to the kind of distribution and financing infrastructure that was previously out of reach. Not a watered-down version of it. The real thing.
                    </p>
                    <p>
                        Every story deserves a shot at an audience. We&apos;re building the infrastructure to make that possible.
                    </p>
                    <p className="text-guillotine-text-secondary italic">
                        This industry has a way of making the ocean feel very, very large. We built Dory to help you keep swimming.
                    </p>
                </div>

            </div>
        </AppShell>
    );
}
