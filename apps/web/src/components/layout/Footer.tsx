export function Footer() {
    return (
        <footer className="py-8 mt-auto">
            <div className="h-px bg-gradient-to-r from-transparent via-guillotine-border to-transparent mb-8" />
            <div className="max-w-7xl mx-auto px-4 text-center text-guillotine-text-secondary text-xs tracking-wide">
                <p>&copy; {new Date().getFullYear()} Guillotine. All rights reserved.</p>
            </div>
        </footer>
    );
}
