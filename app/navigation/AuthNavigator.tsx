import { Ionicons } from '@expo/vector-icons';
import { User } from '@supabase/supabase-js';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../lib/supabaseClient';
import { NOTION } from '@/styles/colors';

interface AuthNavigatorProps {
  initialMode?: 'signin' | 'signup';
  onBack?: () => void;
}

const AuthNavigator: React.FC<AuthNavigatorProps> = ({
  initialMode = 'signin',
  onBack,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });
    if (error) alert(error.message);
    else alert('Check your email for confirmation link');
  }

  if (user) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <Text style={styles.welcomeText}>Welcome, {user.email}</Text>
        <Pressable style={styles.secondaryButton} onPress={() => supabase.auth.signOut()}>
          <Text style={styles.secondaryButtonText}>Sign Out</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const isSignUp = mode === 'signup';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {onBack && (
        <Pressable style={styles.backButton} onPress={onBack}>
          <Ionicons name="chevron-back" size={24} color={NOTION.accent} />
        </Pressable>
      )}

      <View style={styles.formContainer}>
        <Text style={styles.title}>{isSignUp ? 'Create account' : 'Sign in'}</Text>

        <TextInput
          placeholder="Email"
          placeholderTextColor={NOTION.textSecondary}
          value={email}
          onChangeText={setEmail}
          style={styles.input}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextInput
          placeholder="Password"
          placeholderTextColor={NOTION.textSecondary}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          style={styles.input}
        />

        <Pressable
          style={({ pressed }) => [styles.primaryButton, pressed && styles.primaryButtonPressed]}
          onPress={isSignUp ? signUp : signIn}
        >
          <Text style={styles.primaryButtonText}>
            {isSignUp ? 'Create account' : 'Sign in'}
          </Text>
        </Pressable>

        <Pressable
          style={styles.toggleButton}
          onPress={() => setMode(isSignUp ? 'signin' : 'signup')}
        >
          <Text style={styles.toggleText}>
            {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Create one"}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: NOTION.background,
  },
  backButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignSelf: 'flex-start',
  },
  formContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: '300',
    color: NOTION.accent,
    marginBottom: 32,
  },
  input: {
    borderWidth: 1,
    borderColor: NOTION.border,
    borderRadius: 12,
    width: '100%',
    padding: 14,
    marginBottom: 14,
    fontSize: 16,
    color: NOTION.text,
    backgroundColor: NOTION.backgroundSecondary,
  },
  primaryButton: {
    backgroundColor: NOTION.accent,
    borderRadius: 999,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  primaryButtonPressed: {
    backgroundColor: NOTION.accentHover,
  },
  primaryButtonText: {
    fontSize: 17,
    fontWeight: '500',
    color: NOTION.background,
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: NOTION.accent,
    borderRadius: 999,
    paddingVertical: 14,
    paddingHorizontal: 32,
    alignItems: 'center',
  },
  secondaryButtonText: {
    fontSize: 16,
    color: NOTION.accent,
  },
  toggleButton: {
    marginTop: 24,
    alignItems: 'center',
  },
  toggleText: {
    fontSize: 15,
    color: NOTION.textSecondary,
  },
  welcomeText: {
    fontSize: 18,
    color: NOTION.text,
    textAlign: 'center',
    marginTop: 40,
  },
});

export default AuthNavigator;
