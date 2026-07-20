import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { UserRole, DBUser } from '../types';

interface Profile {
  id: string;
  email: string;
  role: UserRole;
  created_at?: string;
}

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  dbUser: DBUser | null; // For compatibility with existing HMS state
  loading: boolean;
  isConfigured: boolean;
  signIn: (email: string, password: string) => Promise<{ user: User | null; profile: Profile | null }>;
  signUp: (email: string, password: string, role: UserRole) => Promise<{ user: User | null; profile: Profile | null }>;
  signOut: () => Promise<void>;
  updateRole: (role: UserRole) => Promise<void>; // Profile update helper
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  // Compatible DBUser representation for old code
  const [dbUser, setDbUser] = useState<DBUser | null>(null);

  // Load profile from database
  async function fetchProfile(userId: string, userEmail: string): Promise<Profile | null> {
    if (!isSupabaseConfigured || !supabase) return null;

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          // Profile not found, let's auto-create it (fallback helper)
          const newProfile: Profile = {
            id: userId,
            email: userEmail,
            role: userEmail.includes('admin') ? 'Admin' : 'User',
          };
          const { error: insertError } = await supabase
            .from('profiles')
            .insert([newProfile]);

          if (!insertError) {
            return newProfile;
          }
        }
        console.error('Error fetching profile:', error);
        return null;
      }

      return data as Profile;
    } catch (err) {
      console.error('Catch fetching profile:', err);
      return null;
    }
  }

  // Sync state on mount and subscribe to auth changes
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      // Local fallback initialization
      const localUserRaw = localStorage.getItem('hms_local_fallback_user');
      if (localUserRaw) {
        const parsed = JSON.parse(localUserRaw);
        setUser({ id: parsed.id, email: parsed.email } as any);
        setProfile({ id: parsed.id, email: parsed.email, role: parsed.role });
        setDbUser(parsed);
      }
      setLoading(false);
      return;
    }

    let authSubscription: any = null;

    async function initSession() {
      try {
        const { data: { session } } = await supabase!.auth.getSession();
        if (session?.user) {
          setUser(session.user);
          const prof = await fetchProfile(session.user.id, session.user.email || '');
          if (prof) {
            setProfile(prof);
            setDbUser({
              id: prof.id,
              email: prof.email,
              role: prof.role,
              fullName: prof.role === 'Admin' ? 'Admin Administrator' : 'Staff Clinician',
            });
          }
        }
      } catch (err) {
        console.error('Session initialization error:', err);
      } finally {
        setLoading(false);
      }
    }

    initSession();

    // Listen to changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        setUser(session.user);
        const prof = await fetchProfile(session.user.id, session.user.email || '');
        if (prof) {
          setProfile(prof);
          setDbUser({
            id: prof.id,
            email: prof.email,
            role: prof.role,
            fullName: prof.role === 'Admin' ? 'Admin Administrator' : 'Staff Clinician',
          });
        }
      } else {
        setUser(null);
        setProfile(null);
        setDbUser(null);
      }
      setLoading(false);
    });

    authSubscription = subscription;

    return () => {
      if (authSubscription) {
        authSubscription.unsubscribe();
      }
    };
  }, []);

  // Actions
  const signIn = async (email: string, password: string) => {
    if (!isSupabaseConfigured || !supabase) {
      // Fallback local auth simulation
      const fallbackRole: UserRole = email.includes('admin') ? 'Admin' : 'User';
      const mockUser = {
        id: fallbackRole === 'Admin' ? 'USR-ADMIN-001' : 'USR-USER-002',
        email,
        role: fallbackRole,
        fullName: fallbackRole === 'Admin' ? 'Admin Administrator' : 'Staff Clinician',
      };
      localStorage.setItem('hms_local_fallback_user', JSON.stringify(mockUser));
      setUser({ id: mockUser.id, email: mockUser.email } as any);
      setProfile({ id: mockUser.id, email: mockUser.email, role: mockUser.role });
      setDbUser(mockUser);
      return { user: { id: mockUser.id, email: mockUser.email } as any, profile: { id: mockUser.id, email: mockUser.email, role: mockUser.role } };
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;

    if (data.user) {
      let prof = await fetchProfile(data.user.id, data.user.email || '');
      if (!prof) {
        // Fallback profile creation if fetch failed/missing
        prof = {
          id: data.user.id,
          email: data.user.email || '',
          role: 'User',
        };
        setProfile(prof);
      } else {
        setProfile(prof);
      }
      return { user: data.user, profile: prof };
    }

    throw new Error('Could not authenticate user.');
  };

  const signUp = async (email: string, password: string, role: UserRole) => {
    if (!isSupabaseConfigured || !supabase) {
      // Fallback local registration
      const mockUser = {
        id: `USR-${Math.random().toString(36).substr(2, 9)}`,
        email,
        role,
        fullName: role === 'Admin' ? 'Registered Admin' : 'Registered Clinician',
      };
      localStorage.setItem('hms_local_fallback_user', JSON.stringify(mockUser));
      setUser({ id: mockUser.id, email: mockUser.email } as any);
      setProfile({ id: mockUser.id, email: mockUser.email, role: mockUser.role });
      setDbUser(mockUser);
      return { user: { id: mockUser.id, email: mockUser.email } as any, profile: { id: mockUser.id, email: mockUser.email, role: mockUser.role } };
    }

    // SignUp in Supabase
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;

    if (data.user) {
      // Insert profile record as requested
      const newProfile: Profile = {
        id: data.user.id,
        email: email,
        role: role,
      };

      const { error: profileError } = await supabase
        .from('profiles')
        .insert([newProfile]);

      if (profileError) {
        console.error('Error inserting profiles table on signup:', profileError);
      }

      setProfile(newProfile);
      return { user: data.user, profile: newProfile };
    }

    throw new Error('Could not complete signup.');
  };

  const signOut = async () => {
    if (!isSupabaseConfigured || !supabase) {
      localStorage.removeItem('hms_local_fallback_user');
      setUser(null);
      setProfile(null);
      setDbUser(null);
      return;
    }

    const { error } = await supabase.auth.signOut();
    if (error) console.error('Supabase signout warning:', error);
    setUser(null);
    setProfile(null);
    setDbUser(null);
  };

  const updateRole = async (newRole: UserRole) => {
    if (!user) return;
    if (!isSupabaseConfigured || !supabase) {
      const updated = { ...dbUser!, role: newRole };
      localStorage.setItem('hms_local_fallback_user', JSON.stringify(updated));
      setProfile(prev => prev ? { ...prev, role: newRole } : null);
      setDbUser(updated);
      return;
    }

    const { error } = await supabase
      .from('profiles')
      .update({ role: newRole })
      .eq('id', user.id);

    if (error) throw error;

    setProfile(prev => prev ? { ...prev, role: newRole } : null);
    if (dbUser) {
      setDbUser({ ...dbUser, role: newRole });
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      dbUser,
      loading,
      isConfigured: isSupabaseConfigured,
      signIn,
      signUp,
      signOut,
      updateRole
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
