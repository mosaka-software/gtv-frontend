import { ResizeMode, Video } from "expo-av";
import { useFonts } from "expo-font";
import { Anton_400Regular } from "@expo-google-fonts/anton";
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
    // All letters illuminate at once — like stage lights coming on
    titleOpacity.value = withDelay(
      400,
      withTiming(1, { duration: 450, easing: Easing.out(Easing.ease) }),
    );
    // Buttons fade in after title settles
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
          <Animated.Text
            style={[
              styles.title,
              fontsLoaded && styles.titleFont,
              animatedTitleStyle,
            ]}
            adjustsFontSizeToFit
            numberOfLines={1}
          >
            GUILLOTINE
          </Animated.Text>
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
