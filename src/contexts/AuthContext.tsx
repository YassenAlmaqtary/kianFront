import React, { createContext, useContext, useEffect, useState } from 'react';
import { authApi, User as ApiUser } from '../lib/api';

interface Profile {
  full_name?: string;
  role?: string | null;
}

type Session = null;

interface AuthContextType {
  user: ApiUser | null;
  profile: Profile | null;
  session: Session;
  loading: boolean;
  signIn: (username: string, password: string) => Promise<{ error: any }>;
  signUp: (email: string, password: string, fullName: string, role: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<ApiUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [session] = useState<Session>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // تحميل المستخدم من التخزين المحلي إن وجد
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const parsed = JSON.parse(storedUser);
      setUser(parsed);
      setProfile({
        full_name: parsed.full_name,
        role: parsed.role,
      });
    }
    setLoading(false);
  }, []);

  const signIn = async (username: string, password: string) => {
    try {
      const result = await authApi.login({ userName: username, password });
      setUser(result.user);
      setProfile({
        full_name: result.user.full_name,
        role: result.user.role,
      });
      return { error: null };
    } catch (error: any) {
      return { error };
    }
  };

  const signUp = async (_email: string, _password: string, _fullName: string, _role: string) => {
    // التسجيل غير مفعل حالياً عبر الواجهة
    return { error: new Error('التسجيل غير متاح عبر الواجهة حالياً') };
  };

  const signOut = async () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        session,
        loading,
        signIn,
        signUp,
        signOut,
      }}
    >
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
