import { Redirect } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import AuthLandingScreen from '@/screens/AuthLandingScreen';
import AuthNavigator from './navigation/AuthNavigator';
import { checkAuthStatus } from './utils/auth';

type AuthMode = 'signin' | 'signup';

export default function Index() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [showAuthForm, setShowAuthForm] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>('signin');

  useEffect(() => {
    checkAuthStatus().then(setIsAuthenticated);

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(!!session);
      if (!session) {
        setShowAuthForm(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  if (isAuthenticated === null) return null;

  if (isAuthenticated) return <Redirect href="/(tabs)" />;

  if (showAuthForm) {
    return (
      <AuthNavigator
        initialMode={authMode}
        onBack={() => setShowAuthForm(false)}
      />
    );
  }

  return (
    <AuthLandingScreen
      onCreateAccount={() => {
        setAuthMode('signup');
        setShowAuthForm(true);
      }}
      onSignIn={() => {
        setAuthMode('signin');
        setShowAuthForm(true);
      }}
    />
  );
}
