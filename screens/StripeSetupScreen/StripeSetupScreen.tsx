import * as WebBrowser from 'expo-web-browser';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/hooks/useAuth';
import { useStripeStatus } from '@/hooks/useStripeStatus';
import { onboardingService } from '@/services';

import { makeStyles } from './StripeSetupScreen.styles';

const StripeSetupScreen: React.FC = () => {
    const styles = makeStyles();
    const router = useRouter();
    const { userId } = useAuth();
    const { status, refetch } = useStripeStatus();
    const [isLoading, setIsLoading] = useState(false);

    const handleContinue = async () => {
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

            await refetch();
            router.back();
        } catch (err) {
            console.error('Onboarding error:', err);
            Alert.alert('Error', 'Failed to start onboarding. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
            <View style={styles.header}>
                <Pressable style={styles.backButton} onPress={() => router.back()}>
                    <Text style={styles.backText}>←</Text>
                </Pressable>
            </View>

            <View style={styles.content}>
                <Text style={styles.title}>Set up Stripe account</Text>

                <Text style={styles.paragraph}>
                    To receive your earnings, you need to set up an account with Stripe, our payment provider.
                </Text>

                <Text style={styles.paragraph}>
                    In the next step, Stripe will verify your identity and account information.
                </Text>

                <Text style={styles.paragraph}>
                    Once your account is verified, you'll provide your direct deposit information.
                </Text>
            </View>

            <View style={styles.footer}>
                <Pressable
                    style={({ pressed }) => [
                        styles.continueButton,
                        pressed && styles.continueButtonPressed,
                    ]}
                    onPress={handleContinue}
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <ActivityIndicator size="small" color="#000" />
                    ) : (
                        <Text style={styles.continueButtonText}>Continue</Text>
                    )}
                </Pressable>
            </View>
        </SafeAreaView>
    );
};

export default StripeSetupScreen;
