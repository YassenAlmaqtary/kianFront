import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Lock, Mail, User, Briefcase } from 'lucide-react';
import { RoleSelectionModal } from './RoleSelectionModal';
import type { LoginUserBranchRole } from '../lib/api';

interface LoginProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
}

export function Login({ language, isDarkMode }: LoginProps) {
  const { signIn, signUp, completeLoginWithRole, signOut } = useAuth();
  const [isSignUp, setIsSignUp] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('salesperson');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [pendingRoleSelection, setPendingRoleSelection] = useState<{
    branches: LoginUserBranchRole[];
    userInfo: { userId: number; userName: string };
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isSignUp) {
        const { error } = await signUp(email, password, fullName, role);
        if (error) throw error;
      } else {
        const result = await signIn(username, password);
        if (result.error) throw result.error;
        if (result.requiresRoleSelection && result.branches?.length && result.userInfo) {
          setPendingRoleSelection({
            branches: result.branches,
            userInfo: result.userInfo,
          });
        }
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleConfirm = (selected: LoginUserBranchRole) => {
    if (!pendingRoleSelection) return;
    completeLoginWithRole(selected, pendingRoleSelection.userInfo);
    setPendingRoleSelection(null);
  };

  const handleRoleCancel = () => {
    signOut();
    setPendingRoleSelection(null);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4">
      <div className="w-full max-w-md">
        <div className={`${isDarkMode ? 'bg-slate-900/95 border-slate-700' : 'bg-white/95 border-slate-200'} backdrop-blur-xl border rounded-3xl p-8 shadow-2xl`}>
          <div className="text-center mb-8">
            <div className="flex flex-col items-center gap-4 mb-6">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-400 via-cyan-400 to-amber-400 rounded-3xl blur-xl opacity-40"></div>
                <img
                  src="/شعار طيف بدون الاسم .png"
                  alt="KAYAN Logo"
                  className="relative w-24 h-24 object-contain drop-shadow-2xl"
                />
              </div>
              <div className="space-y-2">
                <h2 className={`text-4xl font-black ${isDarkMode ? 'text-white' : 'text-slate-900'} tracking-tight`}>
                  KAYAN ERP
                </h2>
                <p className={`text-lg font-bold ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`}>
                  {language === 'ar' ? 'نظام تخطيط موارد المؤسسات' : 'Enterprise Resource Planning'}
                </p>
              </div>
            </div>
            <p className={`${isDarkMode ? 'text-slate-400' : 'text-slate-600'} text-sm mt-2`}>
              {language === 'ar'
                ? (isSignUp ? 'إنشاء حساب جديد' : 'تسجيل الدخول إلى النظام')
                : (isSignUp ? 'Create new account' : 'Sign in to your account')}
            </p>
            <p className={`${isDarkMode ? 'text-slate-400' : 'text-slate-600'} text-sm`}>
              {language === 'ar'
                ? (isSignUp ? 'إنشاء حساب جديد' : 'تسجيل الدخول إلى النظام')
                : (isSignUp ? 'Create new account' : 'Sign in to your account')}
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500 rounded-lg text-red-500 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <>
                <div>
                  <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                    {language === 'ar' ? 'الاسم الكامل' : 'Full Name'}
                  </label>
                  <div className="relative">
                    <User className="absolute right-3 top-3 w-5 h-5 text-slate-400" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className={`w-full pr-10 pl-4 py-3 rounded-2xl border ${
                        isDarkMode ? 'bg-slate-800 border-slate-600 text-white' : 'bg-white border-slate-300 text-slate-900'
                      } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                    {language === 'ar' ? 'الدور الوظيفي' : 'Role'}
                  </label>
                  <div className="relative">
                    <Briefcase className="absolute right-3 top-3 w-5 h-5 text-slate-400" />
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className={`w-full pr-10 pl-4 py-3 rounded-2xl border ${
                        isDarkMode ? 'bg-slate-800 border-slate-600 text-white' : 'bg-white border-slate-300 text-slate-900'
                      } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                    >
                      <option value="salesperson">{language === 'ar' ? 'موظف مبيعات' : 'Salesperson'}</option>
                      <option value="cashier">{language === 'ar' ? 'أمين صندوق' : 'Cashier'}</option>
                      <option value="accountant">{language === 'ar' ? 'محاسب' : 'Accountant'}</option>
                      <option value="admin">{language === 'ar' ? 'مدير' : 'Admin'}</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            {!isSignUp ? (
              <div>
                <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                  {language === 'ar' ? 'اسم المستخدم' : 'Username'}
                </label>
                <div className="relative">
                  <Mail className="absolute right-3 top-3 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className={`w-full pr-10 pl-4 py-2 rounded-lg border ${
                      isDarkMode ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-slate-300 text-slate-900'
                    } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                    required
                  />
                </div>
              </div>
            ) : (
              <div>
                <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                  {language === 'ar' ? 'البريد الإلكتروني' : 'Email'}
                </label>
                <div className="relative">
                  <Mail className="absolute right-3 top-3 w-5 h-5 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full pr-10 pl-4 py-2 rounded-lg border ${
                      isDarkMode ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-slate-300 text-slate-900'
                    } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                    required
                  />
                </div>
              </div>
            )}

            <div>
              <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                {language === 'ar' ? 'كلمة المرور' : 'Password'}
              </label>
              <div className="relative">
                <Lock className="absolute right-3 top-3 w-5 h-5 text-slate-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full pr-10 pl-4 py-2 rounded-lg border ${
                    isDarkMode ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-slate-300 text-slate-900'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-sky-500 to-blue-600 text-white rounded-2xl font-bold hover:from-sky-600 hover:to-blue-700 transition-all duration-300 disabled:opacity-50 shadow-lg hover:shadow-xl"
            >
              {loading
                ? (language === 'ar' ? 'جاري التحميل...' : 'Loading...')
                : (isSignUp
                  ? (language === 'ar' ? 'إنشاء حساب' : 'Sign Up')
                  : (language === 'ar' ? 'تسجيل الدخول' : 'Sign In')
                )}
            </button>
          </form>

          <button
            onClick={() => setIsSignUp(!isSignUp)}
            className={`w-full mt-4 text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'} hover:underline`}
          >
            {isSignUp
              ? (language === 'ar' ? 'لديك حساب؟ سجل دخول' : 'Have an account? Sign In')
              : (language === 'ar' ? 'ليس لديك حساب؟ سجل الآن' : "Don't have an account? Sign Up")}
          </button>
        </div>
      </div>

      <RoleSelectionModal
        isOpen={!!pendingRoleSelection}
        language={language}
        isDarkMode={isDarkMode}
        branches={pendingRoleSelection?.branches ?? []}
        onConfirm={handleRoleConfirm}
        onCancel={handleRoleCancel}
      />
    </div>
  );
}
