'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth, whitelistService } from '@guillotine/shared';
import { useProfile } from '@/queries/useProfile';

const SEEN_KEY = 'dory_activity_seen_ids';

export interface ActivityItem {
    id: string;
    iconType: 'user' | 'film';
    title: string;
    description: string;
    href: string;
}

export function useActivityCenter() {
    const { userId } = useAuth();
    const { data: profile } = useProfile({ enabled: !!userId });
    const [isWhitelisted, setIsWhitelisted] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [seenIds, setSeenIds] = useState<Set<string>>(new Set());
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!userId) return;
        whitelistService.check()
            .then((r) => setIsWhitelisted(r.whitelisted))
            .catch(() => {});
    }, [userId]);

    useEffect(() => {
        try {
            const stored = localStorage.getItem(SEEN_KEY);
            if (stored) setSeenIds(new Set(JSON.parse(stored)));
        } catch {
            // ignore
        }
    }, []);

    const profileComplete = !!(profile?.username && profile?.bio);

    const items: ActivityItem[] = [];

    if (userId && !profileComplete) {
        if (isWhitelisted) {
            items.push({
                id: 'complete-profile-creator',
                iconType: 'user',
                title: 'Get Discovered',
                description: 'Complete your profile so audiences and collaborators can find your work.',
                href: '/profile',
            });
        } else {
            items.push({
                id: 'complete-profile-viewer',
                iconType: 'user',
                title: 'Share Your Interests',
                description: 'Tell us what you like to watch so we can surface the right stories for you.',
                href: '/profile',
            });
        }
    }

    const hasUnread = items.some((item) => !seenIds.has(item.id));

    const markSeen = useCallback((currentItems: ActivityItem[]) => {
        setSeenIds((prev) => {
            const next = new Set([...prev, ...currentItems.map((i) => i.id)]);
            try {
                localStorage.setItem(SEEN_KEY, JSON.stringify([...next]));
            } catch {
                // ignore
            }
            return next;
        });
    }, []);

    const open = useCallback(() => {
        setIsOpen(true);
    }, []);

    const close = useCallback(() => setIsOpen(false), []);

    const toggle = useCallback(() => {
        if (isOpen) {
            close();
        } else {
            open();
        }
    }, [isOpen, open, close]);

    useEffect(() => {
        if (isOpen) markSeen(items);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;
        function handleClick(e: MouseEvent) {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                close();
            }
        }
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, [isOpen, close]);

    return {
        userId,
        isOpen,
        toggle,
        items,
        hasUnread,
        containerRef,
    };
}
