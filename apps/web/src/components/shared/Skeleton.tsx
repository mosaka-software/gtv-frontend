interface SkeletonProps {
    className?: string;
}

export function Skeleton({ className = '' }: SkeletonProps) {
    return (
        <div
            className={`animate-pulse bg-guillotine-bg-secondary rounded-lg ${className}`}
        />
    );
}
