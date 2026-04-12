import { ResizeMode, Video } from "expo-av";
import { useFonts } from "expo-font";
import { Anton_400Regular } from "@expo-google-fonts/anton";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect } from "react";
import { Pressable, Text, View } from "react-native";
import { BlurView } from "expo-blur";
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

import { makeStyles } from "./AuthLandingScreen.styles";

// Diamond gradient — same as .text-diamond on the web (Studio title, nav logo)
// Colors sampled at even intervals across the gradient for each of the 10 letters.
// Pattern: bright white at edges, deep steel-blue at centre — creates the shimmering
// highlight/shadow depth that makes the web version look dimensional.
const DIAMOND_LETTERS: { letter: string; color: string }[] = [
    { letter: "G", color: "#FAFCFE" }, // 0%  — bright white
    { letter: "U", color: "#D8E4EC" }, // 11% — light silver
    { letter: "I", color: "#A8B8C4" }, // 22% — steel blue
    { letter: "L", color: "#7A92A2" }, // 33% — deeper steel
    { letter: "L", color: "#6A8090" }, // 44% — darkest (midpoint)
    { letter: "O", color: "#8AAABB" }, // 56% — turning back to light
    { letter: "T", color: "#B0C8D4" }, // 67% — lighter steel
    { letter: "I", color: "#CCD8E4" }, // 78% — light silver
    { letter: "N", color: "#E4EEF4" }, // 89% — near white
    { letter: "E", color: "#FAFCFE" }, // 100% — bright white
];

// Used for the buttons
const DIAMOND: [string, string, ...string[]] = [
    "#ffffff",
    "#e8eef2",
    "#a8b8c4",
    "#6a8090",
    "#8aaabb",
    "#d0dde4",
    "#f4f8fa",
    "#ffffff",
];

interface AuthLandingScreenProps {
    onCreateAccount: () => void;
    onSignIn: () => void;
}

const AuthLandingScreen: React.FC<AuthLandingScreenProps> = ({
    onCreateAccount,
    onSignIn,
}) => {
    const [fontsLoaded] = useFonts({ Anton_400Regular });
    const styles = makeStyles();
    const titleOpacity = useSharedValue(0);
    const buttonsOpacity = useSharedValue(0);

    useEffect(() => {
        titleOpacity.value = withDelay(
            400,
            withTiming(1, { duration: 450, easing: Easing.out(Easing.ease) }),
        );
        buttonsOpacity.value = withDelay(
            1400,
            withTiming(1, { duration: 1000, easing: Easing.out(Easing.ease) }),
        );
    }, []);

    const animatedTitleStyle = useAnimatedStyle(() => ({
        opacity: titleOpacity.value,
    }));

    const animatedButtonsStyle = useAnimatedStyle(() => ({
        opacity: buttonsOpacity.value,
    }));

    return (
        <View style={styles.container}>
            <Video
                source={require("@/assets/videos/newSignUpScreen.mov")}
                style={styles.backgroundVideo}
                resizeMode={ResizeMode.COVER}
                shouldPlay
                isLooping
                isMuted
            />
            <View style={styles.overlay} />

            <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
                <View style={styles.content}>
                    <Animated.View style={[styles.letterRow, animatedTitleStyle]}>
                        {DIAMOND_LETTERS.map(({ letter, color }, i) => (
                            <Text
                                key={i}
                                style={[
                                    styles.title,
                                    fontsLoaded && styles.titleFont,
                                    {
                                        color,
                                        // Drop shadow gives letters weight and lift
                                        textShadowColor: "rgba(0, 0, 0, 0.9)",
                                        textShadowOffset: { width: 0, height: 5 },
                                        textShadowRadius: 12,
                                    },
                                ]}
                            >
                                {letter}
                            </Text>
                        ))}
                    </Animated.View>
                </View>

                <Animated.View style={[styles.bottomSection, animatedButtonsStyle]}>
                    {/* Create account — filled diamond gradient */}
                    <Pressable
                        onPress={onCreateAccount}
                        style={({ pressed }) => [
                            styles.buttonWrapper,
                            pressed && styles.buttonPressed,
                        ]}
                    >
                        <LinearGradient
                            colors={DIAMOND}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.primaryButton}
                        >
                            <Text style={styles.createAccountText}>Create account</Text>
                        </LinearGradient>
                    </Pressable>

                    {/* Sign in — diamond gradient border, dark interior */}
                    <Pressable
                        onPress={onSignIn}
                        style={({ pressed }) => [
                            styles.buttonWrapper,
                            pressed && styles.buttonPressed,
                        ]}
                    >
                        <LinearGradient
                            colors={DIAMOND}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.secondaryButtonOuter}
                        >
                            <BlurView
                                intensity={40}
                                tint="dark"
                                style={styles.secondaryButtonInner}
                            >
                                <Text style={styles.signInText}>Sign in</Text>
                            </BlurView>
                        </LinearGradient>
                    </Pressable>
                </Animated.View>
            </SafeAreaView>
        </View>
    );
};

export default AuthLandingScreen;
