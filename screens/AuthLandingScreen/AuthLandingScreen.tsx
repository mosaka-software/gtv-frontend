import { ResizeMode, Video } from 'expo-av';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { makeStyles } from './AuthLandingScreen.styles';

interface AuthLandingScreenProps {
    onCreateAccount: () => void;
    onSignIn: () => void;
}

const AuthLandingScreen: React.FC<AuthLandingScreenProps> = ({
    onCreateAccount,
    onSignIn,
}) => {
    const styles = makeStyles();

    return (
        <View style={styles.container}>
            <Video
                source={require('@/assets/videos/auth-bg.mov')}
                style={styles.backgroundVideo}
                resizeMode={ResizeMode.COVER}
                shouldPlay
                isLooping
                isMuted
            />
            <View style={styles.overlay} />
            <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
                <View style={styles.content}>
                    <Text style={styles.brandText}>Guillotine</Text>
                </View>
                <View style={styles.bottomSection}>
                    <Pressable
                        style={({ pressed }) => [
                            styles.createAccountButton,
                            pressed && styles.createAccountButtonPressed,
                        ]}
                        onPress={onCreateAccount}
                    >
                        <Text style={styles.createAccountText}>Create account</Text>
                    </Pressable>
                    <Pressable
                        style={({ pressed }) => [
                            styles.signInButton,
                            pressed && styles.signInButtonPressed,
                        ]}
                        onPress={onSignIn}
                    >
                        <Text style={styles.signInText}>Sign in</Text>
                    </Pressable>
                </View>
            </SafeAreaView>
        </View>
    );
};

export default AuthLandingScreen;
