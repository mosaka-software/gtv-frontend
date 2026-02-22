import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import FreeTextInput from '@/components/shared/FreeTextInput/FreeTextInput';
import { InputType } from '@/components/shared/FreeTextInput/FreeTextInput.types';
import { useAuth } from '@/hooks/useAuth';
import { profileService } from '@/services/profile';

import { makeStyles } from './OnboardingScreen.styles';

const OnboardingScreen: React.FC = () => {
    const styles = makeStyles();
    const router = useRouter();
    const { userId } = useAuth();
    const [username, setUsername] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const canContinue = username.trim().length > 0;

    const handleContinue = async () => {
        if (!userId || !canContinue) return;
        setIsLoading(true);
        try {
            await profileService.create(username.trim());
        } catch (err) {
            console.error('Profile creation error:', err);
            // Backend not ready yet — continue anyway
        } finally {
            setIsLoading(false);
            router.replace('/(tabs)');
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
            <View style={styles.header} />

            <View style={styles.content}>
                <Text style={styles.title}>Welcome to Vert Vest</Text>
                <Text style={styles.subtitle}>Pick a username to get started.</Text>

                <FreeTextInput
                    title="Username"
                    placeholder="Enter a username"
                    value={username}
                    onChangeText={setUsername}
                    maxLength={30}
                    inputType={InputType.TITLE}
                />
            </View>

            <View style={styles.footer}>
                <Pressable
                    style={({ pressed }) => [
                        styles.continueButton,
                        pressed && styles.continueButtonPressed,
                        !canContinue && styles.continueButtonDisabled,
                    ]}
                    onPress={handleContinue}
                    disabled={!canContinue || isLoading}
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

export default OnboardingScreen;
