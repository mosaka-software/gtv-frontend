'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useDashboard, type DashboardTab } from './useDashboard';
import { PasswordGate } from './PasswordGate';
import { UserMetricsTab } from './UserMetricsTab';
import { FunnelsTab } from './FunnelsTab';
import { RevenueTab } from './RevenueTab';
import { HealthTab } from './HealthTab';
import { SystemManagementTab } from './SystemManagementTab';
import { FundingOpportunitiesTab } from './FundingOpportunitiesTab';
import { MatchReviewTab } from './MatchReviewTab';
import { styles } from './Dashboard.styles';

const TABS: { id: DashboardTab; label: string }[] = [
    { id: 'users', label: 'User Metrics' },
    { id: 'funnels', label: 'Funnels' },
    { id: 'revenue', label: 'Revenue' },
    { id: 'health', label: 'System Health' },
    { id: 'system', label: 'System Management' },
    { id: 'funding', label: 'Funding' },
    { id: 'matches', label: 'Matches' },
];

export function Dashboard() {
    const qc = useQueryClient();
    const {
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
    } = useDashboard();

    function handleRefresh() {
        qc.invalidateQueries({ queryKey: ['dashboard'] });
    }

    if (!isAuthenticated) {
        return <PasswordGate onAuthenticated={handleAuthenticate} error={passwordError} />;
    }

    return (
        <div className={styles.page}>
            <header className={styles.header}>
                <div>
                    <p className={styles.wordmark}>Dory</p>
                    <h1 className={styles.title}>Dashboard</h1>
                </div>
            </header>

            <nav className={styles.tabBar}>
                {TABS.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`${styles.tab} ${activeTab === tab.id ? styles.tabActive : styles.tabInactive}`}
                    >
                        {tab.label}
                    </button>
                ))}
            </nav>

            <main className={styles.content}>
                <div className={styles.refreshRow}>
                    <button onClick={handleRefresh} className={styles.refreshBtn}>
                        Refresh
                    </button>
                </div>

                {activeTab === 'users' && (
                    <UserMetricsTab data={userMetrics} loading={userLoading} />
                )}
                {activeTab === 'funnels' && (
                    <FunnelsTab data={funnelMetrics} loading={funnelLoading} />
                )}
                {activeTab === 'revenue' && (
                    <RevenueTab data={revenueMetrics} loading={revenueLoading} />
                )}
                {activeTab === 'health' && (
                    <HealthTab data={systemMetrics} loading={systemLoading} />
                )}
                {activeTab === 'system' && (
                    <SystemManagementTab
                        password={password!}
                        whitelist={whitelist}
                        waitlist={waitlist}
                        loading={whitelistLoading || waitlistLoading}
                        onRefresh={handleRefresh}
                    />
                )}
                {activeTab === 'funding' && (
                    <FundingOpportunitiesTab password={password!} />
                )}
                {activeTab === 'matches' && (
                    <MatchReviewTab password={password!} />
                )}
            </main>
        </div>
    );
}
