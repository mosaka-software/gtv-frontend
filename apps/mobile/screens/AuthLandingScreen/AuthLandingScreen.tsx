import { ResizeMode, Video } from "expo-av";
import React, { useEffect } from "react";
import { Pressable, Text, View } from "react-native";
import { BlurView } from "expo-blur";
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withSpring,
    withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

import { makeStyles } from "./AuthLandingScreen.styles";

const LETTERS = "GUILLOTINE".split("");

// Each letter floats in from a distant off-screen position
// Scattered around the edges — some from above, below, sides
const LETTER_ENTRY = LETTERS.map((_, i) => ({
  x: Math.sin(i * 7.3 + 2.1) * 500,
  y: Math.cos(i * 5.1 + 1.7) * 600,
  rotate: Math.sin(i * 3.7 + 4.2) * 360,
  scale: 0.1 + Math.abs(Math.sin(i * 2.3)) * 0.3,
}));

interface AuthLandingScreenProps {
  onCreateAccount: () => void;
  onSignIn: () => void;
}

// Fill colors sampled from aura gradient (cool tones, left → right)
// Glow/shadow colors sampled from ambient BG (warm earth tones, left → right)
// Cool fill + warm shadow = dimensional, lit-from-behind effect
const LETTER_COLORS = [
  { fill: "#7B9CC8", glow: "#8A7020" }, // G — periwinkle / burnt gold
  { fill: "#8DA4C4", glow: "#B07828" }, // U — steel blue / rich amber
  { fill: "#A0AAC0", glow: "#C88040" }, // I — lavender / hot copper
  { fill: "#B8ACA0", glow: "#E89060" }, // L — dusty mauve / vivid salmon
  { fill: "#C8BCA0", glow: "#F0A070" }, // L — warm taupe / bright peach
  { fill: "#D4CCA4", glow: "#E89868" }, // O — golden cream / warm coral
  { fill: "#CCC4A4", glow: "#D08050" }, // T — butter / burnt salmon
  { fill: "#B4B0A0", glow: "#985830" }, // I — sage / rich sienna
  { fill: "#A0A098", glow: "#782018" }, // N — muted olive / deep crimson
  { fill: "#9098A8", glow: "#601010" }, // E — slate mauve / blood red
];

// Last letter (E, index 9): delay ≈ 500 + 9*350 + ~120 ≈ 3770ms
// Spring with mass 3 / stiffness 10 takes ~3500ms to settle
// All letters landed by ~7300ms. N breaks at ~8000ms.
const N_BREAK_DELAY = 8000;

function AnimatedLetter({ letter, index }: { letter: string; index: number }) {
  const progress = useSharedValue(0);
  const nBreak = useSharedValue(0);
  const entry = LETTER_ENTRY[index];
  const isN = letter === "N";

  useEffect(() => {
    // Each letter floats in with a staggered delay
    const delay = 500 + index * 350 + Math.sin(index * 3) * 150;
    progress.value = withDelay(
      delay,
      withSpring(1, {
        damping: 16,
        stiffness: 10,
        mass: 3,
      }),
    );

    // After all letters have arrived, the N breaks
    if (isN) {
      nBreak.value = withDelay(
        N_BREAK_DELAY,
        withSpring(1, {
          damping: 8,
          stiffness: 60,
          mass: 0.8,
        }),
      );
    }
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    const p = progress.value;
    const b = nBreak.value;
    return {
      transform: [
        { translateX: entry.x * (1 - p) },
        { translateY: entry.y * (1 - p) + (isN ? 4 * b : 0) },
        { rotate: `${entry.rotate * (1 - p) + (isN ? 8 * b : 0)}deg` },
        { scale: entry.scale + (1 - entry.scale) * p },
      ],
      opacity: Math.min(1, p * 1.5),
    };
  });

  const colors = LETTER_COLORS[index] || LETTER_COLORS[0];

  return (
    <Animated.Text
      style={[
        {
          fontSize: 52,
          fontWeight: "900",
          letterSpacing: 4,
          color: colors.fill,
          textShadowColor: colors.glow,
          textShadowOffset: { width: 0, height: 2 },
          textShadowRadius: 35,
        },
        animatedStyle,
      ]}
    >
      {letter}
    </Animated.Text>
  );
}

const AuthLandingScreen: React.FC<AuthLandingScreenProps> = ({
  onCreateAccount,
  onSignIn,
}) => {
  const styles = makeStyles();
  const buttonsOpacity = useSharedValue(0);

  useEffect(() => {
    // Fade in buttons after letters settle
    buttonsOpacity.value = withDelay(
      8500,
      withTiming(1, { duration: 1000, easing: Easing.out(Easing.ease) }),
    );
  }, []);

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
          <View style={styles.letterRow}>
            {LETTERS.map((letter, i) => (
              <AnimatedLetter key={i} letter={letter} index={i} />
            ))}
          </View>
        </View>
        <Animated.View style={[styles.bottomSection, animatedButtonsStyle]}>
          <Pressable
            onPress={onCreateAccount}
            style={({ pressed }) => [
              styles.glassButtonWrapper,
              pressed && styles.glassButtonPressed,
            ]}
          >
            <BlurView intensity={40} tint="light" style={styles.glassButton}>
              <Text style={styles.createAccountText}>Create account</Text>
            </BlurView>
          </Pressable>
          <Pressable
            onPress={onSignIn}
            style={({ pressed }) => [
              styles.glassButtonWrapper,
              styles.signInWrapper,
              pressed && styles.glassButtonPressed,
            ]}
          >
            <BlurView intensity={30} tint="dark" style={styles.glassButton}>
              <Text style={styles.signInText}>Sign in</Text>
            </BlurView>
          </Pressable>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
};

export default AuthLandingScreen;
