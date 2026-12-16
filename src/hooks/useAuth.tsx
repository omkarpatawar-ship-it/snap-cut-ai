import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { getSupabaseClient } from '@/services/supabaseClient';
import { fetchUserProfile } from '@/services/dashboardService';
import { isSupabaseConfigured } from '@/utils/config';
import {
  DEMO_ACCOUNT,
  DEMO_PASSWORD_MIN_LENGTH,
  DEMO_STORAGE_KEY,
  createDemoProfile,
  createDemoSession,
} from '@/utils/demoData';
import type { UserProfile } from '@/types';

interface AuthContextValue {
  isConfigured: boolean;
  /** True when running without Supabase credentials — auth is simulated locally. */
  isDemoMode: boolean;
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

interface PersistedDemoState {
  session: Session;
  profile: UserProfile;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readPersistedDemoState(): PersistedDemoState | null {
  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedDemoState;
    if (!parsed?.session?.user || !parsed.profile) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writePersistedDemoState(state: PersistedDemoState | null): void {
  try {
    if (state) {
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
    } else {
      window.localStorage.removeItem(DEMO_STORAGE_KEY);
    }
  } catch {
    // Storage can be unavailable in private browsing — demo still works in-memory.
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const configured = isSupabaseConfigured();
  const demoMode = !configured;

  const [isLoading, setIsLoading] = useState<boolean>(configured);
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const loadProfile = useCallback(
    async (currentUser: User | null) => {
      if (!currentUser) {
        setProfile(null);
        return;
      }

      // Demo mode keeps the illustrative profile (credits, plan, usage counters)
      // instead of zeroing it out through a non-existent database.
      if (demoMode) {
        const persisted = readPersistedDemoState();
        setProfile(persisted?.profile ?? createDemoProfile());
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
    },
    [demoMode]
  );

  const refreshProfile = useCallback(async () => {
    if (demoMode) {
      setProfile(readPersistedDemoState()?.profile ?? createDemoProfile());
      return;
    }
    await loadProfile(user);
  }, [demoMode, loadProfile, user]);

  const applyDemoSession = useCallback(
    (nextProfile: UserProfile) => {
      const nextSession = createDemoSession();
      setSession(nextSession);
      setUser(nextSession.user);
      setProfile(nextProfile);
      writePersistedDemoState({ session: nextSession, profile: nextProfile });
    },
    []
  );

  useEffect(() => {
    if (demoMode) {
      const persisted = readPersistedDemoState();
      if (persisted) {
        setSession(persisted.session);
        setUser(persisted.session.user);
        setProfile(persisted.profile);
      }
      setIsLoading(false);
      return;
    }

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
  }, [demoMode, loadProfile]);

  const signIn = async (email: string, password: string) => {
    if (demoMode) {
      if (password.length < DEMO_PASSWORD_MIN_LENGTH) {
        return {
          error: `Demo mode requires a password of at least ${DEMO_PASSWORD_MIN_LENGTH} characters.`,
        };
      }
      await delay(600);
      applyDemoSession(
        createDemoProfile({
          fullName: email.trim().toLowerCase() === DEMO_ACCOUNT.email ? DEMO_ACCOUNT.fullName : null,
          email: email.trim(),
        })
      );
      return { error: null };
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      return { error: 'Supabase authentication is not configured in .env.' };
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error ? error.message : null };
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    if (demoMode) {
      if (password.length < DEMO_PASSWORD_MIN_LENGTH) {
        return {
          error: `Demo mode requires a password of at least ${DEMO_PASSWORD_MIN_LENGTH} characters.`,
        };
      }
      await delay(700);
      applyDemoSession(
        createDemoProfile({
          email: email.trim(),
          fullName: fullName.trim() || null,
          plan: 'free',
          creditsRemaining: 25,
          totalProcessed: 0,
          dailyProcessedCount: 0,
          subscriptionStatus: 'inactive',
          billingInterval: null,
        })
      );
      return { error: null, needsEmailVerification: false };
    }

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
    if (demoMode) {
      writePersistedDemoState(null);
      setSession(null);
      setUser(null);
      setProfile(null);
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    setProfile(null);
  };

  const sendPasswordReset = async (email: string) => {
    if (demoMode) {
      await delay(600);
      return { error: null };
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      return { error: 'Supabase authentication is not configured in .env.' };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/settings`,
    });
    return { error: error ? error.message : null };
  };

  const updateProfileName = async (fullName: string) => {
    if (demoMode) {
      if (!user) {
        return { error: 'You must be signed in to update your profile.' };
      }
      const nextProfile = { ...(profile ?? createDemoProfile()), fullName };
      setProfile(nextProfile);
      const persisted = readPersistedDemoState();
      if (persisted) {
        writePersistedDemoState({ session: persisted.session, profile: nextProfile });
      }
      return { error: null };
    }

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
        isDemoMode: demoMode,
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
