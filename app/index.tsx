import { Redirect } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { profileService } from '@/services/profile';
import AuthLandingScreen from '@/screens/AuthLandingScreen';
import AuthNavigator from './navigation/AuthNavigator';
import { checkAuthStatus } from './utils/auth';

type AuthMode = 'signin' | 'signup';

export default function Index() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [hasProfile, setHasProfile] = useState<boolean | null>(null);
  const [showAuthForm, setShowAuthForm] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>('signin');
  const [signupInProgress, setSignupInProgress] = useState(false);

  useEffect(() => {
    checkAuthStatus().then(setIsAuthenticated);

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(!!session);
      if (!session) {
        setShowAuthForm(false);
        setHasProfile(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!isAuthenticated || signupInProgress) return;
    const checkProfile = async () => {
      const profile = await profileService.get();
      setHasProfile(!!profile);
    };
    checkProfile();
  }, [isAuthenticated, signupInProgress]);

  const handleSignupComplete = useCallback(() => {
    setSignupInProgress(false);
    setHasProfile(true);
  }, []);

  if (isAuthenticated === null) return null;

  if (isAuthenticated) {
    if (hasProfile === null) return null; // loading profile check
    if (!hasProfile) return <Redirect href="/onboarding" />;
    return <Redirect href="/(tabs)" />;
  }

  if (showAuthForm) {
    return (
      <AuthNavigator
        initialMode={authMode}
        onBack={() => setShowAuthForm(false)}
        onSignupStart={() => setSignupInProgress(true)}
        onSignupComplete={handleSignupComplete}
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
