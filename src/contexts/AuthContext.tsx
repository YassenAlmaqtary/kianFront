import React, { createContext, useContext, useEffect, useState } from 'react';
import { authApi, User as ApiUser, type LoginUserBranchRole } from '../lib/api';

interface Profile {
  full_name?: string;
  role?: string | null;
}

type Session = null;

export interface SignInResult {
  error: any;
  requiresRoleSelection?: boolean;
  branches?: LoginUserBranchRole[];
  userInfo?: { userId: number; userName: string };
}

interface AuthContextType {
  user: ApiUser | null;
  profile: Profile | null;
  selectedBranch: LoginUserBranchRole | null;
  session: Session;
  loading: boolean;
  signIn: (username: string, password: string) => Promise<SignInResult>;
  completeLoginWithRole: (selectedBranch: LoginUserBranchRole, userInfo: { userId: number; userName: string }) => void;
  signUp: (email: string, password: string, fullName: string, role: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<ApiUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [selectedBranch, setSelectedBranch] = useState<LoginUserBranchRole | null>(null);
  const [session] = useState<Session>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const parsed = JSON.parse(storedUser);
      setUser(parsed);
      setProfile({
        full_name: parsed.full_name,
        role: parsed.role,
      });
    }
    const branch = authApi.getSelectedBranch();
    setSelectedBranch(branch);
    setLoading(false);
  }, []);

  const signIn = async (username: string, password: string): Promise<SignInResult> => {
    try {
      const result = await authApi.login({ userName: username, password });
      if ('requiresRoleSelection' in result && result.requiresRoleSelection) {
        return {
          error: null,
          requiresRoleSelection: true,
          branches: result.branches,
          userInfo: result.userInfo,
        };
      }
      const authResult = result as { user: ApiUser; token: string };
      setUser(authResult.user);
      setProfile({
        full_name: authResult.user.full_name,
        role: authResult.user.role,
      });
      setSelectedBranch(authApi.getSelectedBranch());
      return { error: null };
    } catch (error: any) {
      return { error };
    }
  };

  const completeLoginWithRole = (selectedBranchItem: LoginUserBranchRole, userInfo: { userId: number; userName: string }) => {
    const auth = authApi.completeLoginWithRole(selectedBranchItem, userInfo);
    setUser(auth.user);
    setProfile({
      full_name: auth.user.full_name,
      role: auth.user.role,
    });
    setSelectedBranch(selectedBranchItem);
  };

  const signUp = async (_email: string, _password: string, _fullName: string, _role: string) => {
    // التسجيل غير مفعل حالياً عبر الواجهة
    return { error: new Error('التسجيل غير متاح عبر الواجهة حالياً') };
  };

  const signOut = async () => {
    authApi.logout();
    setUser(null);
    setProfile(null);
    setSelectedBranch(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        selectedBranch,
        session,
        loading,
        signIn,
        completeLoginWithRole,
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
