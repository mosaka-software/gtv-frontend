'use client';

import { useState, useCallback, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { analyticsDashboardService } from '../services/analytics';
import { whitelistAdminService } from '../services/whitelist.service';

export type DashboardTab = 'users' | 'funnels' | 'revenue' | 'health' | 'system' | 'funding' | 'matches';

const SESSION_KEY = 'gtv_dashboard_pw';

function getSavedPassword(): string | null {
    if (typeof window === 'undefined') return null;
    return sessionStorage.getItem(SESSION_KEY);
}

function savePassword(pw: string): void {
    if (typeof window === 'undefined') return;
    sessionStorage.setItem(SESSION_KEY, pw);
}

function clearPassword(): void {
    if (typeof window === 'undefined') return;
    sessionStorage.removeItem(SESSION_KEY);
}

export function useDashboard() {
    const [password, setPassword] = useState<string | null>(getSavedPassword);
    const [passwordError, setPasswordError] = useState(false);
    const [activeTab, setActiveTab] = useState<DashboardTab>('users');

    const isAuthenticated = !!password;

    const {
        data: userMetrics,
        isLoading: userLoading,
        error: userError,
    } = useQuery({
        queryKey: ['dashboard', 'users', password],
        queryFn: () => analyticsDashboardService.getUserMetrics(password!),
        enabled: isAuthenticated,
        retry: false,
        staleTime: 60_000,
    });

    const {
        data: systemMetrics,
        isLoading: systemLoading,
    } = useQuery({
        queryKey: ['dashboard', 'system', password],
        queryFn: () => analyticsDashboardService.getSystemMetrics(password!),
        enabled: isAuthenticated,
        retry: false,
        staleTime: 60_000,
    });

    const {
        data: revenueMetrics,
        isLoading: revenueLoading,
    } = useQuery({
        queryKey: ['dashboard', 'revenue', password],
        queryFn: () => analyticsDashboardService.getRevenueMetrics(password!),
        enabled: isAuthenticated,
        retry: false,
        staleTime: 60_000,
    });

    const {
        data: funnelMetrics,
        isLoading: funnelLoading,
    } = useQuery({
        queryKey: ['dashboard', 'funnels', password],
        queryFn: () => analyticsDashboardService.getFunnelMetrics(password!),
        enabled: isAuthenticated,
        retry: false,
        // Refresh every 60s so the launch view stays glanceable without manual reloads.
        staleTime: 60_000,
        refetchInterval: 60_000,
    });

    const {
        data: whitelist,
        isLoading: whitelistLoading,
    } = useQuery({
        queryKey: ['dashboard', 'whitelist', password],
        queryFn: () => whitelistAdminService.getWhitelist(password!),
        enabled: isAuthenticated,
        retry: false,
        staleTime: 30_000,
    });

    const {
        data: waitlist,
        isLoading: waitlistLoading,
    } = useQuery({
        queryKey: ['dashboard', 'waitlist', password],
        queryFn: () => whitelistAdminService.getWaitlist(password!),
        enabled: isAuthenticated,
        retry: false,
        staleTime: 30_000,
    });

    const handleAuthenticate = useCallback(async (pw: string) => {
        setPasswordError(false);
        setPassword(pw);
        savePassword(pw);
    }, []);

    // If a query comes back 403, the password is wrong — clear and show error
    useEffect(() => {
        if (userError && (userError as Error).message?.includes('403')) {
            clearPassword();
            setPassword(null);
            setPasswordError(true);
        }
    }, [userError]);

    return {
        isAuthenticated,
        password,
        passwordError,
        activeTab,
        setActiveTab,
        handleAuthenticate,
        userMetrics,
        userLoading,
        systemMetrics,
        systemLoading,
        revenueMetrics,
        revenueLoading,
        funnelMetrics,
        funnelLoading,
        whitelist,
        whitelistLoading,
        waitlist,
        waitlistLoading,
    };
}
