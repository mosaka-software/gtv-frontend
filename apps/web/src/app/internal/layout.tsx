export default function InternalLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="bg-guillotine-bg text-guillotine-text min-h-screen">
            {children}
        </div>
    );
}
