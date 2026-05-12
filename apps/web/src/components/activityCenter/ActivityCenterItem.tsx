import Link from 'next/link';
import { UserIcon, FilmIcon } from '@/icons';
import type { ActivityItem } from './useActivityCenter';

const iconMap = {
    user: <UserIcon />,
    film: <FilmIcon />,
};

interface ActivityCenterItemProps {
    item: ActivityItem;
    onClose: () => void;
}

export function ActivityCenterItem({ item, onClose }: ActivityCenterItemProps) {
    return (
        <Link
            href={item.href}
            onClick={onClose}
            className="flex items-start gap-3 px-4 py-4 border-b border-white/5 last:border-0 hover:bg-white/[0.03] transition-colors group"
        >
            <div className="mt-0.5 text-guillotine-accent flex-shrink-0">
                {iconMap[item.iconType]}
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-guillotine-text leading-snug">
                    {item.title}
                </p>
                <p className="text-xs text-guillotine-text-secondary leading-relaxed mt-0.5">
                    {item.description}
                </p>
            </div>
            <svg
                className="mt-1 flex-shrink-0 text-guillotine-text-secondary group-hover:text-guillotine-accent transition-colors"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path d="M9 18l6-6-6-6" />
            </svg>
        </Link>
    );
}
