import { NOTION } from "@/styles/colors";
import { Ionicons } from "@expo/vector-icons";
import { User } from "@supabase/supabase-js";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useMemo, useState } from "react";
import {
  Dimensions,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { supabase } from "../../lib/supabaseClient";
import { profileService } from "@/services/profile";

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window");

const PARTICLE_COUNT = 18;

interface ParticleConfig {
  id: number;
  startX: number;
  startY: number;
  size: number;
  opacity: number;
  driftX: number;
  driftY: number;
  duration: number;
  delay: number;
}

const Particle: React.FC<{ config: ParticleConfig }> = ({ config }) => {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const particleOpacity = useSharedValue(0);

  useEffect(() => {
    translateX.value = withDelay(
      config.delay,
      withRepeat(
        withTiming(config.driftX, {
          duration: config.duration,
          easing: Easing.inOut(Easing.sin),
        }),
        -1,
        true,
      ),
    );
    translateY.value = withDelay(
      config.delay,
      withRepeat(
        withTiming(config.driftY, {
          duration: config.duration * 0.8,
          easing: Easing.inOut(Easing.sin),
        }),
        -1,
        true,
      ),
    );
    particleOpacity.value = withDelay(
      config.delay,
      withRepeat(
        withTiming(config.opacity, {
          duration: config.duration * 0.6,
          easing: Easing.inOut(Easing.sin),
        }),
        -1,
        true,
      ),
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
    ],
    opacity: particleOpacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          left: config.startX,
          top: config.startY,
          width: config.size,
          height: config.size,
          borderRadius: config.size / 2,
          backgroundColor: "rgba(160, 150, 220, 0.6)",
        },
        animatedStyle,
      ]}
    />
  );
};

const ParticleField: React.FC = () => {
  const particles = useMemo<ParticleConfig[]>(() => {
    return Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
      id: i,
      startX: Math.random() * SCREEN_W,
      startY: Math.random() * SCREEN_H,
      size: 1.5 + Math.random() * 2.5,
      opacity: 0.15 + Math.random() * 0.35,
      driftX: -30 + Math.random() * 60,
      driftY: -40 + Math.random() * 80,
      duration: 6000 + Math.random() * 8000,
      delay: Math.random() * 4000,
    }));
  }, []);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {particles.map((p) => (
        <Particle key={p.id} config={p} />
      ))}
    </View>
  );
};

interface AuthNavigatorProps {
  initialMode?: "signin" | "signup";
  onBack?: () => void;
  onSignupStart?: () => void;
  onSignupComplete?: () => void;
}

const AuthNavigator: React.FC<AuthNavigatorProps> = ({
  initialMode = "signin",
  onBack,
  onSignupStart,
  onSignupComplete,
}) => {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [mode, setMode] = useState(initialMode);

  async function signIn() {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) alert(error.message);
    else setUser(data.user);
  }

  async function signUp() {
    onSignupStart?.();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });
    if (error) {
      alert(error.message);
      return;
    }
    try {
      await profileService.create();
    } catch (err) {
      console.error("Failed to create profile:", err);
    }
    onSignupComplete?.();
    router.replace("/onboarding");
  }

  const insets = useSafeAreaInsets();

  if (user) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <Text style={styles.welcomeText}>Welcome, {user.email}</Text>
        <Pressable
          style={styles.secondaryButton}
          onPress={() => supabase.auth.signOut()}
        >
          <Text style={styles.secondaryButtonText}>Sign Out</Text>
        </Pressable>
      </View>
    );
  }

  const isSignUp = mode === "signup";

  return (
    <View style={styles.container}>
      {/* Ambient void gradient — seamless edge-to-edge depth */}
      <LinearGradient
        colors={["#000000", "#050510", "#0a0a1a", "#050510", "#000000"]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Floating ambient orb — ethereal depth cue */}
      <View style={styles.ambientOrb} pointerEvents="none">
        <LinearGradient
          colors={[
            "transparent",
            "rgba(60, 50, 120, 0.08)",
            "rgba(80, 70, 150, 0.14)",
            "rgba(60, 50, 120, 0.08)",
            "transparent",
          ]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />
        <LinearGradient
          colors={[
            "transparent",
            "rgba(60, 50, 120, 0.06)",
            "rgba(80, 70, 150, 0.12)",
            "rgba(60, 50, 120, 0.06)",
            "transparent",
          ]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      </View>

      {/* Floating particle field */}
      <ParticleField />

      {/* Back button — floats at the top */}
      {onBack && (
        <Pressable
          style={[styles.backButton, { top: insets.top + 8 }]}
          onPress={onBack}
        >
          <Ionicons
            name="chevron-back"
            size={22}
            color="rgba(200, 200, 220, 0.5)"
          />
        </Pressable>
      )}

      {/* Form content — vertically centered, full bleed */}
      <View style={styles.formContainer}>
        <Text style={styles.title}>
          {isSignUp ? "Create account" : "Sign in"}
        </Text>
        <Text style={styles.subtitle}>
          {isSignUp ? "Enter the void" : "Welcome back"}
        </Text>

        <View style={styles.glassCard}>
          <LinearGradient
            colors={[
              "rgba(140, 140, 180, 0.06)",
              "rgba(100, 100, 150, 0.03)",
              "rgba(80, 80, 130, 0.02)",
            ]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.glassGradient}
          />

          <TextInput
            placeholder="Email"
            placeholderTextColor="rgba(160, 160, 180, 0.35)"
            value={email}
            onChangeText={setEmail}
            style={styles.input}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <View style={styles.inputDivider} />

          <TextInput
            placeholder="Password"
            placeholderTextColor="rgba(160, 160, 180, 0.35)"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            style={styles.input}
          />
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.primaryButtonPressed,
          ]}
          onPress={isSignUp ? signUp : signIn}
        >
          <Text style={styles.primaryButtonText}>
            {isSignUp ? "Create account" : "Sign in"}
          </Text>
        </Pressable>

        <Pressable
          style={styles.toggleButton}
          onPress={() => setMode(isSignUp ? "signin" : "signup")}
        >
          <Text style={styles.toggleText}>
            {isSignUp
              ? "Already have an account? Sign in"
              : "Don't have an account? Create one"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },
  ambientOrb: {
    position: "absolute",
    top: 0,
    left: -80,
    right: -80,
    bottom: 0,
  },
  backButton: {
    position: "absolute",
    left: 16,
    zIndex: 10,
    paddingHorizontal: 4,
    paddingVertical: 8,
  },
  formContainer: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 36,
  },
  title: {
    fontSize: 32,
    fontWeight: "200",
    letterSpacing: 4,
    color: "rgba(220, 220, 240, 0.9)",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: "400",
    letterSpacing: 2,
    color: "rgba(140, 140, 170, 0.4)",
    textTransform: "uppercase",
    marginBottom: 48,
  },
  glassCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(140, 140, 180, 0.1)",
    borderTopColor: "rgba(180, 180, 210, 0.15)",
    backgroundColor: "rgba(20, 20, 40, 0.4)",
    overflow: "hidden",
    marginBottom: 32,
  },
  glassGradient: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 20,
  },
  input: {
    width: "100%",
    paddingVertical: 18,
    paddingHorizontal: 20,
    fontSize: 16,
    fontWeight: "300",
    letterSpacing: 0.5,
    color: "rgba(220, 220, 240, 0.85)",
    backgroundColor: "transparent",
  },
  inputDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: "rgba(140, 140, 180, 0.1)",
    marginHorizontal: 20,
  },
  primaryButton: {
    borderWidth: 1,
    borderColor: "rgba(180, 180, 210, 0.2)",
    borderRadius: 999,
    paddingVertical: 17,
    alignItems: "center",
    backgroundColor: "rgba(220, 220, 240, 0.06)",
  },
  primaryButtonPressed: {
    backgroundColor: "rgba(220, 220, 240, 0.12)",
    borderColor: "rgba(180, 180, 210, 0.35)",
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: "400",
    letterSpacing: 1,
    color: "rgba(220, 220, 240, 0.8)",
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: "rgba(140, 140, 180, 0.15)",
    borderRadius: 999,
    paddingVertical: 14,
    paddingHorizontal: 32,
    alignItems: "center",
  },
  secondaryButtonText: {
    fontSize: 16,
    color: "rgba(200, 200, 220, 0.6)",
  },
  toggleButton: {
    marginTop: 28,
    alignItems: "center",
  },
  toggleText: {
    fontSize: 14,
    fontWeight: "300",
    letterSpacing: 0.3,
    color: "rgba(140, 140, 170, 0.35)",
  },
  welcomeText: {
    fontSize: 18,
    color: NOTION.text,
    textAlign: "center",
    marginTop: 40,
  },
});

export default AuthNavigator;
