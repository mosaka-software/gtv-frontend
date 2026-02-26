import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ImageBackground, Pressable, Text, TextInput, View } from 'react-native';
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { makeStyles } from './OnboardingScreen.styles';

const LINE_1 = "You're at the guillotine now, welcome to the movement.";
const LINE_2 = '\nWhat should we call you?';
const FULL_TEXT = LINE_1 + LINE_2;

const CHAR_SPEED = 40; // ms per character
const PAUSE_BETWEEN = 400; // pause between sentences
const TOTAL_TYPEWRITER_MS =
    LINE_1.length * CHAR_SPEED + PAUSE_BETWEEN + LINE_2.length * CHAR_SPEED;

const OnboardingScreen: React.FC = () => {
    const styles = makeStyles();
    const router = useRouter();
    const [username, setUsername] = useState('');
    const [displayedText, setDisplayedText] = useState('');

    const inputOpacity = useSharedValue(0);
    const buttonOpacity = useSharedValue(0);

    const canContinue = username.trim().length > 0;

    useEffect(() => {
        let charIndex = 0;
        let isPaused = false;

        const tick = () => {
            if (charIndex >= FULL_TEXT.length) {
                // Typewriter done — fade in input + button
                inputOpacity.value = withTiming(1, {
                    duration: 600,
                    easing: Easing.out(Easing.ease),
                });
                buttonOpacity.value = withDelay(
                    200,
                    withTiming(1, {
                        duration: 600,
                        easing: Easing.out(Easing.ease),
                    }),
                );
                return;
            }

            // Check if we've reached the pause point (end of first sentence)
            if (charIndex === LINE_1.length && !isPaused) {
                isPaused = true;
                setTimeout(tick, PAUSE_BETWEEN);
                return;
            }

            charIndex++;
            setDisplayedText(FULL_TEXT.slice(0, charIndex));
            setTimeout(tick, CHAR_SPEED);
        };

        // Start after a brief initial delay
        setTimeout(tick, 300);
    }, []);

    const animatedInputStyle = useAnimatedStyle(() => ({
        opacity: inputOpacity.value,
    }));

    const animatedButtonStyle = useAnimatedStyle(() => ({
        opacity: buttonOpacity.value,
    }));

    const handleContinue = async () => {
        if (!canContinue) return;
        router.replace('/(tabs)');
    };

    return (
        <ImageBackground
            source={require('@/assets/images/aura-bg.png')}
            style={styles.backgroundImage}
            resizeMode="cover"
        >
            <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
                <View style={styles.header} />

                <View style={styles.content}>
                    <Text style={styles.typewriterText}>{displayedText}</Text>

                    <Animated.View style={animatedInputStyle}>
                        <View style={styles.glassCard}>
                            <LinearGradient
                                colors={[
                                    'rgba(140, 140, 180, 0.06)',
                                    'rgba(100, 100, 150, 0.03)',
                                    'rgba(80, 80, 130, 0.02)',
                                ]}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={styles.glassGradient}
                            />
                            <TextInput
                                placeholder="Enter your name"
                                placeholderTextColor="rgba(255, 255, 255, 0.35)"
                                value={username}
                                onChangeText={setUsername}
                                style={styles.input}
                                autoCapitalize="words"
                                autoFocus={false}
                            />
                        </View>
                    </Animated.View>
                </View>

                <Animated.View style={[styles.footer, animatedButtonStyle]}>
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
                </Animated.View>
            </SafeAreaView>
        </ImageBackground>
    );
};

export default OnboardingScreen;
