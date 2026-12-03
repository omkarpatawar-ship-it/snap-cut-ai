import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { getSupabaseClient } from '@/services/supabaseClient';
import { fetchUserProfile } from '@/services/dashboardService';
import { isSupabaseConfigured } from '@/utils/config';
import type { UserProfile } from '@/types';

interface AuthContextValue {
  isConfigured: boolean;
  isLoading: boolean;
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (
    email: string,
    password: string,
    fullName: string
  ) => Promise<{ error: string | null; needsEmailVerification?: boolean }>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<{ error: string | null }>;
  updateProfileName: (fullName: string) => Promise<{ error: string | null }>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const configured = isSupabaseConfigured();
  const [isLoading, setIsLoading] = useState<boolean>(configured);
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const loadProfile = useCallback(async (currentUser: User | null) => {
    if (!currentUser) {
      setProfile(null);
      return;
    }

    try {
      const dbProfile = await fetchUserProfile(currentUser.id);
      if (dbProfile) {
        setProfile(dbProfile);
      } else {
        // Fallback metadata derived strictly from authenticated Supabase user
        setProfile({
          id: currentUser.id,
          email: currentUser.email ?? '',
          fullName: (currentUser.user_metadata?.full_name as string | undefined) ?? null,
          avatarUrl: (currentUser.user_metadata?.avatar_url as string | undefined) ?? null,
          plan: 'free',
          creditsRemaining: 0,
          totalProcessed: 0,
          dailyProcessedCount: 0,
          subscriptionStatus: 'inactive',
          billingInterval: null,
          createdAt: currentUser.created_at,
        });
      }
    } catch {
      setProfile(null);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    await loadProfile(user);
  }, [loadProfile, user]);

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setIsLoading(false);
      return;
    }

    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session ?? null);
      setUser(data.session?.user ?? null);
      loadProfile(data.session?.user ?? null).finally(() => {
        if (active) setIsLoading(false);
      });
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      void loadProfile(nextSession?.user ?? null);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [loadProfile]);

  const signIn = async (email: string, password: string) => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return { error: 'Supabase authentication is not configured in .env.' };
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error ? error.message : null };
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return { error: 'Supabase authentication is not configured in .env.' };
    }
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: `${window.location.origin}/dashboard`,
      },
    });
    return {
      error: error ? error.message : null,
      needsEmailVerification: Boolean(data.user && !data.session),
    };
  };

  const signOut = async () => {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    setProfile(null);
  };

  const sendPasswordReset = async (email: string) => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return { error: 'Supabase authentication is not configured in .env.' };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/profile`,
    });
    return { error: error ? error.message : null };
  };

  const updateProfileName = async (fullName: string) => {
    const supabase = getSupabaseClient();
    if (!supabase || !user) {
      return { error: 'You must be signed in with Supabase configured.' };
    }
    const { error: authError } = await supabase.auth.updateUser({
      data: { full_name: fullName },
    });
    if (authError) {
      return { error: authError.message };
    }

    const { error: dbError } = await supabase
      .from('profiles')
      .update({ full_name: fullName })
      .eq('id', user.id);

    if (dbError) {
      // Auth metadata succeeded even if profiles table isn't provisioned yet
      await refreshProfile();
      return { error: null };
    }

    await refreshProfile();
    return { error: null };
  };

  return (
    <AuthContext.Provider
      value={{
        isConfigured: configured,
        isLoading,
        user,
        session,
        profile,
        signIn,
        signUp,
        signOut,
        sendPasswordReset,
        updateProfileName,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
