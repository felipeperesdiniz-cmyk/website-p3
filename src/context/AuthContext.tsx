import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { Profile, UserRole } from '../types';

interface AuthContextType {
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  // Demo mode: lets you explore the app without a real Supabase connection
  demoRole: UserRole | null;
  setDemoRole: (role: UserRole | null) => void;
  isDemoMode: boolean;
}

export const AuthContext = createContext<AuthContextType>({
  session: null,
  profile: null,
  loading: true,
  signIn: async () => ({ error: null }),
  signOut: async () => {},
  demoRole: null,
  setDemoRole: () => {},
  isDemoMode: false,
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [demoRole, setDemoRoleState] = useState<UserRole | null>(() => {
    return (localStorage.getItem('p3x_demo_role') as UserRole | null);
  });

  const isDemoMode = !isSupabaseConfigured || demoRole !== null;

  const setDemoRole = (role: UserRole | null) => {
    setDemoRoleState(role);
    if (role) {
      localStorage.setItem('p3x_demo_role', role);
      // Build a mock profile for demo mode
      setProfile({
        id: 'demo-user',
        full_name: role === 'coach' ? 'Coach Demo'
          : role === 'strength_coach' ? 'S&C Demo'
          : role === 'physio' ? 'Physio Demo'
          : 'Athlete Demo',
        role,
        created_at: new Date().toISOString(),
      });
    } else {
      localStorage.removeItem('p3x_demo_role');
      setProfile(null);
    }
  };

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) loadProfile(session.user.id);
      else setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user) loadProfile(session.user.id);
      else { setProfile(null); setLoading(false); }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadProfile = async (userId: string) => {
    // TODO: This matches the `profiles` table used by the native app.
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    setProfile(data ?? null);
    setLoading(false);
  };

  const signIn = async (email: string, password: string) => {
    if (!isSupabaseConfigured) {
      return { error: 'Supabase not configured. Use demo mode.' };
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error?.message ?? null };
  };

  const signOut = async () => {
    setDemoRole(null);
    if (isSupabaseConfigured) await supabase.auth.signOut();
    setSession(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider value={{ session, profile, loading, signIn, signOut, demoRole, setDemoRole, isDemoMode }}>
      {children}
    </AuthContext.Provider>
  );
}
