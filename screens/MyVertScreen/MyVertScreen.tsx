import * as WebBrowser from 'expo-web-browser';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/hooks/useAuth';
import { useStripeStatus } from '@/hooks/useStripeStatus';
import { onboardingService, profileService } from '@/services';
import type { Profile } from '@/services';
import { supabase } from '@/lib/supabaseClient';

import { makeStyles } from './MyVertScreen.styles';

const MyVertScreen: React.FC = () => {
    const styles = makeStyles();
    const router = useRouter();
    const { userId } = useAuth();
    const { isLoading: isCheckingStatus, status, refetch } = useStripeStatus();
    const [isLoading, setIsLoading] = useState(false);
    const [profile, setProfile] = useState<Profile | null>(null);

    React.useEffect(() => {
        profileService.get().then(setProfile);
    }, []);

    const handleOnboarding = async () => {
        if (!userId) return;
        setIsLoading(true);
        try {
            const isResuming = status?.connected && !status?.onboarding_complete;
            const response = isResuming
                ? await onboardingService.refreshOnboardingLink(userId)
                : await onboardingService.createConnectedAccount(userId);

            await WebBrowser.openAuthSessionAsync(
                response.onboarding_url,
                'vertvest://connect/return',
            );

            // Re-check status after browser closes (regardless of how it closed)
            await refetch();
        } catch (err) {
            console.error('Onboarding error:', err);
            Alert.alert('Error', 'Failed to start onboarding. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const renderContent = () => {
        if (isCheckingStatus) {
            return <ActivityIndicator size="large" color="#fff" />;
        }

        // Fully onboarded
        if (status?.charges_enabled) {
            return (
                <View style={styles.statusContainer}>
                    <Text style={styles.statusIcon}>✓</Text>
                    <Text style={styles.statusText}>Payouts active</Text>
                    <Text style={styles.statusSubtext}>
                        Your Stripe account is connected and ready to receive payments.
                    </Text>
                </View>
            );
        }

        // Connected but onboarding incomplete
        if (status?.connected && !status?.onboarding_complete) {
            return (
                <>
                    <Text style={styles.subtitle}>
                        Your account setup is incomplete. Continue to finish setting up payouts.
                    </Text>
                    <Pressable
                        style={({ pressed }) => [
                            styles.button,
                            pressed && styles.buttonPressed,
                        ]}
                        onPress={handleOnboarding}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <ActivityIndicator size="small" color="#000" />
                        ) : (
                            <Text style={styles.buttonText}>Continue setup</Text>
                        )}
                    </Pressable>
                </>
            );
        }

        // Not connected
        return (
            <>
                <Text style={styles.subtitle}>
                    Set up your payout account to start earning from your content.
                </Text>
                <Pressable
                    style={({ pressed }) => [
                        styles.button,
                        pressed && styles.buttonPressed,
                    ]}
                    onPress={handleOnboarding}
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <ActivityIndicator size="small" color="#000" />
                    ) : (
                        <Text style={styles.buttonText}>Set up payouts</Text>
                    )}
                </Pressable>
            </>
        );
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.content}>
                <Text style={styles.title}>
                    {profile?.username ?? 'My Vert'}
                </Text>
                {renderContent()}
            </View>
            <View style={styles.footer}>
                <Pressable
                    style={({ pressed }) => [
                        styles.signOutButton,
                        pressed && styles.signOutButtonPressed,
                    ]}
                    onPress={async () => {
                        await supabase.auth.signOut();
                        router.replace('/');
                    }}
                >
                    <Text style={styles.signOutText}>Sign out</Text>
                </Pressable>
            </View>
        </SafeAreaView>
    );
};

export default MyVertScreen;
