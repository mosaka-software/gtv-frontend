import { profileService } from "@/services/profile";
import { NOTION } from "@/styles/colors";
import { Ionicons } from "@expo/vector-icons";
import { User } from "@supabase/supabase-js";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { supabase } from "../../lib/supabaseClient";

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
    <ImageBackground
      source={require("@/assets/images/aura-bg.png")}
      style={styles.container}
      resizeMode="cover"
    >
      {/* Back button — floats at the top */}
      {onBack && (
        <Pressable
          style={[styles.backButton, { top: insets.top + 8 }]}
          onPress={onBack}
        >
          <Ionicons
            name="chevron-back"
            size={22}
            color="rgba(255, 255, 255, 0.6)"
          />
        </Pressable>
      )}

      {/* Form content — vertically centered, full bleed */}
      <View style={styles.formContainer}>
        <Text style={styles.title}>
          {isSignUp ? "Create account" : "Sign in"}
        </Text>
        <Text style={styles.subtitle}>
          {isSignUp ? "Join the movement" : "Welcome back"}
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
            placeholderTextColor="rgba(255, 255, 255, 0.35)"
            value={email}
            onChangeText={setEmail}
            style={styles.input}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <View style={styles.inputDivider} />

          <TextInput
            placeholder="Password"
            placeholderTextColor="rgba(255, 255, 255, 0.35)"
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
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
    color: "#FFFFFF",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: "400",
    letterSpacing: 2,
    color: "rgba(255, 255, 255, 0.5)",
    textTransform: "uppercase",
    marginBottom: 48,
  },
  glassCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
    borderTopColor: "rgba(255, 255, 255, 0.25)",
    backgroundColor: "rgba(255, 255, 255, 0.12)",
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
    color: "#FFFFFF",
    backgroundColor: "transparent",
  },
  inputDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    marginHorizontal: 20,
  },
  primaryButton: {
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.25)",
    borderRadius: 999,
    paddingVertical: 17,
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.15)",
  },
  primaryButtonPressed: {
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    borderColor: "rgba(255, 255, 255, 0.4)",
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: "400",
    letterSpacing: 1,
    color: "#FFFFFF",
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
    color: "rgba(255, 255, 255, 0.45)",
  },
  welcomeText: {
    fontSize: 18,
    color: NOTION.text,
    textAlign: "center",
    marginTop: 40,
  },
});

export default AuthNavigator;
