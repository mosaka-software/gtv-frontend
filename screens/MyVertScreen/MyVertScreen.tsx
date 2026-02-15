import * as WebBrowser from 'expo-web-browser';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { onboardingService } from '@/services';

import { makeStyles } from './MyVertScreen.styles';

const MyVertScreen: React.FC = () => {
    const styles = makeStyles();
    const [isLoading, setIsLoading] = useState(false);

    const handleSetupPayouts = async () => {
        setIsLoading(true);
        try {
            const { url } = await onboardingService.createAccountLink();
            const result = await WebBrowser.openAuthSessionAsync(
                url,
                'vertvest://connect/return',
            );
            if (result.type === 'success') {
                Alert.alert('Onboarding Complete', 'Your payout account has been set up.');
            }
        } catch (err) {
            console.error('Onboarding error:', err);
            Alert.alert('Error', 'Failed to start onboarding. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.content}>
                <Text style={styles.title}>My Vert</Text>
                <Text style={styles.subtitle}>
                    Set up your payout account to start earning from your content.
                </Text>
                <Pressable
                    style={({ pressed }) => [
                        styles.button,
                        pressed && styles.buttonPressed,
                    ]}
                    onPress={handleSetupPayouts}
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <ActivityIndicator size="small" color="#000" />
                    ) : (
                        <Text style={styles.buttonText}>Set up payouts</Text>
                    )}
                </Pressable>
            </View>
        </SafeAreaView>
    );
};

export default MyVertScreen;
