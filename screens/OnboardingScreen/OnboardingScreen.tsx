import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import FreeTextInput from '@/components/shared/FreeTextInput/FreeTextInput';
import { InputType } from '@/components/shared/FreeTextInput/FreeTextInput.types';

import { makeStyles } from './OnboardingScreen.styles';

const OnboardingScreen: React.FC = () => {
    const styles = makeStyles();
    const router = useRouter();
    const [username, setUsername] = useState('');
    const [tagline, setTagline] = useState('');

    const canContinue = username.trim().length > 0;

    const handleContinue = async () => {
        if (!canContinue) return;
        // TODO: PATCH /profiles with username once endpoint is ready
        router.replace('/(tabs)');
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

                <FreeTextInput
                    title="Your tag"
                    placeholder="Who are you in one line?"
                    value={tagline}
                    onChangeText={setTagline}
                    maxLength={80}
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
                    disabled={!canContinue}
                >
                    <Text style={styles.continueButtonText}>Continue</Text>
                </Pressable>
            </View>
        </SafeAreaView>
    );
};

export default OnboardingScreen;
