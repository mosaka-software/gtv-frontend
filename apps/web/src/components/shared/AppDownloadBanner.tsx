'use client';

import { Button } from './Button';

export function AppDownloadBanner() {
    return (
        <div className="bg-gradient-to-br from-guillotine-bg-secondary to-guillotine-bg rounded-2xl p-6 text-center">
            <h3 className="text-lg font-semibold mb-2">Get the Guillotine App</h3>
            <p className="text-guillotine-text-secondary text-sm mb-4">
                Watch on the go. Available on iOS and Android.
            </p>
            <div className="flex gap-3 justify-center">
                <Button variant="secondary" className="text-sm">
                    App Store
                </Button>
                <Button variant="secondary" className="text-sm">
                    Google Play
                </Button>
            </div>
        </div>
    );
}
