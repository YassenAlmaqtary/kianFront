import React, { ReactNode } from 'react';
import { Menu, Crown, LogOut, Moon, Sun, Bell, MessageSquare, ShoppingCart, ChevronDown } from 'lucide-react';
import type { MainMenuItem, SubMenuItem, SubMenuAction } from './types';

export interface MainLayoutProps {
  language: 'en' | 'ar';
  isDarkMode: boolean;
  profile: { full_name?: string; role?: string | null } | null;
  isSuperAdmin: boolean;
  isSidebarOpen: boolean;
  setIsSidebarOpen: (v: boolean) => void;
  isMobileSidebarOpen: boolean;
  setIsMobileSidebarOpen: (v: boolean) => void;
  currentSection: string;
  setCurrentSection: (s: string) => void;
  currentSubSection: string;
  setCurrentSubSection: (s: string) => void;
  activeSubMenuItem: string;
  setActiveSubMenuItem: (s: string) => void;
  mainMenu: MainMenuItem[];
  currentMenuSection: MainMenuItem | undefined;
  getSubMenuActions: (subItemId: string) => SubMenuAction[];
  onSubItemClick: (subItem: SubMenuItem, currentSection: string) => void;
  onSubMenuActionClick: (actionId: string, activeSubMenuItemId: string) => void;
  onShowPOS: () => void;
  onShowChat: () => void;
  onShowNotifications: () => void;
  onThemeToggle: () => void;
  onShowSuperAdmin: () => void;
  onLanguageToggle: () => void;
  onLogout: () => void;
  children: ReactNode;
}

export function MainLayout({
  language,
  isDarkMode,
  profile,
  isSuperAdmin,
  isSidebarOpen,
  setIsSidebarOpen,
  isMobileSidebarOpen,
  setIsMobileSidebarOpen,
  currentSection,
  setCurrentSection,
  currentSubSection,
  setCurrentSubSection,
  activeSubMenuItem,
  setActiveSubMenuItem,
  mainMenu,
  currentMenuSection,
  getSubMenuActions,
  onSubItemClick,
  onSubMenuActionClick,
  onShowPOS,
  onShowChat,
  onShowNotifications,
  onThemeToggle,
  onShowSuperAdmin,
  onLanguageToggle,
  onLogout,
  children,
}: MainLayoutProps) {
  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950' : 'bg-gradient-to-br from-slate-50 via-white to-slate-50'}`} dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <header className={`${isDarkMode ? 'bg-slate-900/95 border-slate-700' : 'bg-white/95 border-slate-200'} backdrop-blur-xl shadow-lg border-b px-4 py-2.5 relative overflow-hidden`}>
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-sky-500/5 to-transparent" />
        <div className="flex items-center justify-between relative z-10">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className={`hidden md:block p-2 ${isDarkMode ? 'glass-effect hover:bg-white/10' : 'glass-effect-light hover:bg-white'} rounded-xl transition-all duration-300`}
            >
              <Menu className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
              className={`md:hidden p-2 ${isDarkMode ? 'glass-effect hover:bg-white/10' : 'glass-effect-light hover:bg-white'} rounded-xl transition-all duration-300`}
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 group">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-400 via-cyan-400 to-amber-400 rounded-xl blur-lg opacity-30 group-hover:opacity-50 transition-opacity" />
                <img
                  src="/شعار طيف بدون الاسم .png"
                  alt="KAYAN Logo"
                  className="relative w-9 h-9 object-contain drop-shadow-xl transform group-hover:scale-105 transition-all duration-300"
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className={`text-xl font-black tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                    KAYAN ERP
                  </h1>
                  <div className="flex items-center gap-0.5">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" />
                    <div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse delay-75" />
                    <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-pulse delay-150" />
                  </div>
                </div>
                <p className={`text-[10px] font-bold ${isDarkMode ? 'text-slate-400' : 'text-slate-600'} leading-tight`}>
                  {language === 'ar' ? 'نظام تخطيط موارد المؤسسات' : 'Enterprise Resource Planning'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {profile && (
              <div className={`hidden md:block text-right ${isDarkMode
                ? 'bg-gradient-to-br from-slate-800/90 to-slate-900/90 border border-slate-700/50'
                : 'bg-gradient-to-br from-white to-slate-50 border border-slate-200/80 shadow-sm'
              } backdrop-blur-xl px-4 py-2 rounded-2xl transition-all duration-300 hover:scale-[1.02]`}>
                <div className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'} leading-tight`}>
                  {profile.full_name}
                </div>
                <div className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-600'} leading-tight mt-0.5`}>
                  {profile.role === 'admin' ? (language === 'ar' ? 'مدير' : 'Admin') :
                    profile.role === 'accountant' ? (language === 'ar' ? 'محاسب' : 'Accountant') :
                      profile.role === 'cashier' ? (language === 'ar' ? 'أمين صندوق' : 'Cashier') :
                        (language === 'ar' ? 'مشرف' : 'Admin')}
                </div>
              </div>
            )}
            <div className={`h-10 w-px ${isDarkMode ? 'bg-slate-700' : 'bg-slate-300'}`} />

            <button
              onClick={onShowPOS}
              className={`group relative p-2.5 rounded-2xl transition-all duration-300 transform hover:scale-110 hover:rotate-3 ${isDarkMode
                ? 'bg-gradient-to-br from-emerald-500 via-green-500 to-teal-600 hover:from-emerald-600 hover:via-green-600 hover:to-teal-700'
                : 'bg-gradient-to-br from-emerald-400 via-green-400 to-teal-500 hover:from-emerald-500 hover:via-green-500 hover:to-teal-600'
              } shadow-lg hover:shadow-2xl hover:shadow-emerald-500/50`}
              title={language === 'ar' ? 'نقطة البيع' : 'Point of Sale'}
            >
              <ShoppingCart className="w-5 h-5 text-white" />
              <div className="absolute inset-0 rounded-2xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </button>

            <button
              onClick={onShowChat}
              className={`group relative p-2.5 rounded-2xl transition-all duration-300 transform hover:scale-110 ${isDarkMode
                ? 'bg-gradient-to-br from-blue-500 via-cyan-500 to-blue-600 hover:from-blue-600 hover:via-cyan-600 hover:to-blue-700'
                : 'bg-gradient-to-br from-blue-400 via-cyan-400 to-blue-500 hover:from-blue-500 hover:via-cyan-500 hover:to-blue-600'
              } shadow-lg hover:shadow-2xl hover:shadow-blue-500/50`}
              title={language === 'ar' ? 'المراسلات الداخلية' : 'Internal Messages'}
            >
              <MessageSquare className="w-5 h-5 text-white" />
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-br from-pink-500 to-rose-600 rounded-full flex items-center justify-center shadow-lg animate-bounce">
                <span className="text-[10px] font-black text-white">5</span>
              </div>
              <div className="absolute inset-0 rounded-2xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </button>

            <button
              onClick={onShowNotifications}
              className={`group relative p-2.5 rounded-2xl transition-all duration-300 transform hover:scale-110 hover:rotate-12 ${isDarkMode
                ? 'bg-gradient-to-br from-orange-500 via-amber-500 to-yellow-600 hover:from-orange-600 hover:via-amber-600 hover:to-yellow-700'
                : 'bg-gradient-to-br from-orange-400 via-amber-400 to-yellow-500 hover:from-orange-500 hover:via-amber-500 hover:to-yellow-600'
              } shadow-lg hover:shadow-2xl hover:shadow-orange-500/50`}
              title={language === 'ar' ? 'الإشعارات' : 'Notifications'}
            >
              <Bell className="w-5 h-5 text-white animate-pulse" />
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-br from-red-500 to-rose-600 rounded-full flex items-center justify-center shadow-lg animate-pulse">
                <span className="text-[10px] font-black text-white">3</span>
              </div>
              <div className="absolute inset-0 rounded-2xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </button>

            <button
              onClick={onThemeToggle}
              className={`group relative p-2.5 rounded-2xl transition-all duration-500 transform hover:scale-110 hover:rotate-180 ${isDarkMode
                ? 'bg-gradient-to-br from-yellow-400 via-amber-400 to-orange-500 hover:from-yellow-500 hover:via-amber-500 hover:to-orange-600'
                : 'bg-gradient-to-br from-indigo-500 via-blue-600 to-slate-700 hover:from-indigo-600 hover:via-blue-700 hover:to-slate-800'
              } shadow-lg hover:shadow-2xl ${isDarkMode ? 'hover:shadow-yellow-500/50' : 'hover:shadow-indigo-500/50'}`}
              title={language === 'ar' ? (isDarkMode ? 'الوضع النهاري' : 'الوضع الليلي') : (isDarkMode ? 'Light Mode' : 'Dark Mode')}
            >
              {isDarkMode ? <Sun className="w-5 h-5 text-white" /> : <Moon className="w-5 h-5 text-white" />}
              <div className="absolute inset-0 rounded-2xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </button>

            <div className={`flex items-center gap-2 px-4 py-2 rounded-2xl shadow-lg transition-all duration-300 ${isDarkMode
              ? 'bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600'
              : 'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500'
            }`}>
              <div className="relative">
                <div className="w-2 h-2 bg-white rounded-full" />
                <div className="absolute inset-0 w-2 h-2 bg-white rounded-full animate-ping" />
              </div>
              <span className="text-xs font-black text-white tracking-wide">
                {language === 'ar' ? 'متصل' : 'Online'}
              </span>
            </div>

            {isSuperAdmin && (
              <button
                onClick={onShowSuperAdmin}
                className={`group relative px-4 py-2 rounded-2xl text-sm font-black transition-all duration-300 shadow-lg transform hover:scale-105 flex items-center gap-2 ${isDarkMode
                  ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-600 hover:from-amber-600 hover:via-orange-600 hover:to-rose-700'
                  : 'bg-gradient-to-r from-amber-400 via-orange-400 to-rose-500 hover:from-amber-500 hover:via-orange-500 hover:to-rose-600'
                } text-white hover:shadow-2xl hover:shadow-amber-500/50`}
                title={language === 'ar' ? 'سوبر أدمن' : 'Super Admin'}
              >
                <Crown className="w-5 h-5 animate-pulse" />
                <span>{language === 'ar' ? 'سوبر أدمن' : 'Super Admin'}</span>
                <div className="absolute inset-0 rounded-2xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </button>
            )}

            <button
              onClick={onLanguageToggle}
              className={`group relative px-4 py-2 rounded-2xl text-sm font-black transition-all duration-300 shadow-lg transform hover:scale-105 ${isDarkMode
                ? 'bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-600 hover:from-violet-600 hover:via-fuchsia-600 hover:to-pink-700'
                : 'bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-500 hover:from-violet-500 hover:via-fuchsia-500 hover:to-pink-600'
              } text-white hover:shadow-2xl hover:shadow-violet-500/50`}
              title={language === 'ar' ? 'English' : 'العربية'}
            >
              <span className="text-base">{language === 'ar' ? 'EN' : 'ع'}</span>
              <div className="absolute inset-0 rounded-2xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </button>

            <div className={`h-10 w-px ${isDarkMode ? 'bg-slate-700' : 'bg-slate-300'}`} />

            <button
              onClick={onLogout}
              className={`group relative p-2.5 rounded-2xl transition-all duration-300 transform hover:scale-110 hover:rotate-12 ${isDarkMode
                ? 'bg-gradient-to-br from-red-500 via-rose-500 to-pink-600 hover:from-red-600 hover:via-rose-600 hover:to-pink-700'
                : 'bg-gradient-to-br from-red-400 via-rose-400 to-pink-500 hover:from-red-500 hover:via-rose-500 hover:to-pink-600'
              } shadow-lg hover:shadow-2xl hover:shadow-red-500/50`}
              title={language === 'ar' ? 'تسجيل الخروج' : 'Sign Out'}
            >
              <LogOut className="w-5 h-5 text-white" />
              <div className="absolute inset-0 rounded-2xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </button>
          </div>
        </div>
      </header>

      <div className="flex h-[calc(100vh-64px)] relative">
        {isMobileSidebarOpen && (
          <div
            className="md:hidden fixed inset-0 bg-black/50 z-40"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
        )}
        <aside className={`
          ${isSidebarOpen ? 'w-64' : 'w-16'}
          ${isDarkMode ? 'bg-slate-900/95' : 'bg-white/95'}
          backdrop-blur-xl border-l
          ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}
          p-2.5 overflow-y-auto transition-all duration-300 shadow-xl
          fixed md:relative z-50 h-[calc(100vh-120px)]
          ${isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}>
          <nav className="space-y-1">
            {mainMenu.map((item) => {
              const Icon = item.icon;
              const isActive = currentSection === item.id;
              return (
                <div key={item.id} className="relative group">
                  <button
                    onClick={() => {
                      setCurrentSection(item.id);
                      setCurrentSubSection('');
                      setActiveSubMenuItem('');
                      setIsMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg transition-all duration-300 ${isActive
                      ? `bg-gradient-to-r ${item.color} text-white shadow-md ring-1 ring-white/20`
                      : isDarkMode
                        ? 'bg-slate-800/30 text-slate-200 hover:bg-slate-800/60 hover:shadow'
                        : 'bg-slate-100/60 text-slate-900 hover:bg-slate-200 hover:shadow'
                    }`}
                  >
                    <Icon className="w-4.5 h-4.5 flex-shrink-0" />
                    {isSidebarOpen && (
                      <span className="font-semibold text-xs whitespace-nowrap flex-1 text-right">
                        {language === 'ar' ? item.nameAr : item.nameEn}
                      </span>
                    )}
                  </button>
                  {!isSidebarOpen && (
                    <div className={`
                      absolute ${language === 'ar' ? 'right-full mr-2' : 'left-full ml-2'} top-0
                      ${isDarkMode ? 'bg-slate-800' : 'bg-white'}
                      border ${isDarkMode ? 'border-slate-700' : 'border-slate-200'}
                      rounded-lg px-2.5 py-1.5 shadow-xl opacity-0 invisible group-hover:opacity-100
                      group-hover:visible transition-all duration-300 whitespace-nowrap z-50
                    `}>
                      <span className={`text-xs font-semibold ${isDarkMode ? 'text-white' : 'text-blue-900'}`}>
                        {language === 'ar' ? item.nameAr : item.nameEn}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </aside>

        <main className="flex-1 p-4 md:p-6 overflow-y-auto transition-all duration-300">
          {currentMenuSection && currentMenuSection.subItems.length > 0 && (
            <div className="mb-6">
              <div className="flex items-center gap-4 mb-6">
                <div className={`h-1.5 w-16 rounded-full bg-gradient-to-r ${currentMenuSection.color} shadow-lg`} />
                <h2 className={`text-2xl md:text-3xl font-black text-shadow ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                  {language === 'ar' ? currentMenuSection.nameAr : currentMenuSection.nameEn}
                </h2>
                <div className={`h-1 flex-1 rounded-full bg-gradient-to-r ${currentMenuSection.color} opacity-20`} />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-4">
                {currentMenuSection.subItems.map((subItem) => {
                  const SubIcon = subItem.icon;
                  const isActive = currentSubSection === subItem.id;
                  return (
                    <button
                      key={subItem.id}
                      onClick={() => onSubItemClick(subItem, currentSection)}
                      className={`group relative overflow-hidden ${isDarkMode ? 'bg-slate-800/80 border-slate-700/60' : 'bg-white border-slate-200'
                        } backdrop-blur-sm border-2 rounded-2xl px-4 py-4 transition-all duration-300 hover:scale-[1.05] hover:shadow-xl ${isActive
                          ? `ring-2 ring-offset-2 ${isDarkMode ? 'ring-cyan-400 ring-offset-slate-900' : 'ring-blue-500 ring-offset-white'} shadow-xl shadow-blue-500/30`
                          : 'hover:shadow-lg hover:border-blue-400/60'
                        }`}
                    >
                      <div className={`absolute inset-0 bg-gradient-to-br ${currentMenuSection.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />
                      <div className="relative flex flex-col items-center gap-3">
                        <div className={`flex-shrink-0 p-3 rounded-xl ${isActive
                          ? `bg-gradient-to-br ${currentMenuSection.color} shadow-lg`
                          : isDarkMode ? 'bg-slate-700/60' : 'bg-slate-100'
                        } transition-all duration-300 group-hover:scale-110 group-hover:rotate-3`}>
                          <SubIcon className={`w-5 h-5 ${isActive ? 'text-white' : isDarkMode ? 'text-cyan-400' : 'text-blue-600'
                            }`} />
                        </div>
                        <p className={`text-xs md:text-sm font-bold leading-tight text-center ${isActive
                          ? isDarkMode ? 'text-cyan-300' : 'text-blue-700'
                          : isDarkMode ? 'text-slate-200' : 'text-slate-900'
                        }`}>
                          {language === 'ar' ? subItem.nameAr : subItem.nameEn}
                        </p>
                        {getSubMenuActions(subItem.id).length > 0 && (
                          <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${activeSubMenuItem === subItem.id ? 'rotate-180' : ''
                            } ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`} />
                        )}
                      </div>
                      {isActive && (
                        <div className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${currentMenuSection.color} shadow-lg`} />
                      )}
                    </button>
                  );
                })}
              </div>

              {activeSubMenuItem && (
                <div className="mt-3 animate-in fade-in duration-200">
                  <div className="flex items-center gap-2 flex-wrap">
                    {getSubMenuActions(activeSubMenuItem).map((action) => {
                      const ActionIcon = action.icon;
                      return (
                        <button
                          key={action.id}
                          onClick={() => onSubMenuActionClick(action.id, activeSubMenuItem)}
                          className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 ${isDarkMode
                            ? 'bg-slate-800/80 hover:bg-slate-700 border border-slate-700/50 text-slate-200 hover:text-white'
                            : 'bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 hover:text-slate-900'
                          } hover:scale-[1.02] shadow-sm hover:shadow-md`}
                        >
                          <ActionIcon className="w-4 h-4" />
                          <span className="text-xs font-bold whitespace-nowrap">
                            {language === 'ar' ? action.nameAr : action.nameEn}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className={`${isDarkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200'} backdrop-blur-sm border rounded-2xl p-4 md:p-8 shadow-lg`}>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
