import React from 'react';
import { Users, Shield, Key, Monitor, ArrowRight } from 'lucide-react';

interface PermissionsControlPanelProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onUserManagement: () => void;
  onRoleManagement: () => void;
  onPermissionTypes: () => void;
  onScreensManagement: () => void;
}

const CARDS = [
  {
    id: 'users',
    icon: Users,
    nameAr: 'إدارة المستخدمين',
    nameEn: 'User Management',
    color: 'from-blue-500 to-cyan-500',
  },
  {
    id: 'roles',
    icon: Shield,
    nameAr: 'إدارة الأدوار',
    nameEn: 'Role Management',
    color: 'from-fuchsia-500 to-pink-500',
  },
  {
    id: 'permission-types',
    icon: Key,
    nameAr: 'إدارة أنواع الصلاحيات',
    nameEn: 'Permissions Types Management',
    color: 'from-amber-500 to-orange-500',
  },
  {
    id: 'screens',
    icon: Monitor,
    nameAr: 'إدارة الشاشات',
    nameEn: 'Screens Management',
    color: 'from-emerald-500 to-teal-500',
  },
] as const;

export function PermissionsControlPanel({
  language,
  isDarkMode,
  onUserManagement,
  onRoleManagement,
  onPermissionTypes,
  onScreensManagement,
}: PermissionsControlPanelProps) {
  const isRTL = language === 'ar';
  const handlers = {
    users: onUserManagement,
    roles: onRoleManagement,
    'permission-types': onPermissionTypes,
    screens: onScreensManagement,
  };

  return (
    <div className="space-y-8" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="text-center mb-10">
        <h3 className={`text-2xl md:text-3xl font-black mb-2 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
          {isRTL ? 'لوحة تحكم نظام الصلاحيات' : 'Permissions System Control Panel'}
        </h3>
        <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
          {isRTL ? 'اختر أحد الأقسام أدناه للبدء' : 'Select one of the sections below to get started'}
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-4xl mx-auto">
        {CARDS.map((card) => {
          const Icon = card.icon;
          const onClick = handlers[card.id];
          return (
            <button
              key={card.id}
              type="button"
              onClick={onClick}
              className={`group relative overflow-hidden rounded-2xl border-2 p-8 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl flex flex-col items-center gap-4 text-center ${
                isDarkMode
                  ? 'bg-slate-800/80 border-slate-700 hover:border-slate-500'
                  : 'bg-white border-slate-200 hover:border-slate-300 shadow-lg'
              }`}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${card.color} opacity-0 group-hover:opacity-10 transition-opacity`} />
              <div className={`relative p-4 rounded-2xl bg-gradient-to-br ${card.color} shadow-lg group-hover:scale-110 transition-transform`}>
                <Icon className="w-10 h-10 text-white" />
              </div>
              <span className={`relative font-bold text-lg ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                {isRTL ? card.nameAr : card.nameEn}
              </span>
              <span className="relative flex items-center gap-2 text-sm text-fuchsia-500 opacity-0 group-hover:opacity-100 transition-opacity">
                {isRTL ? 'الدخول' : 'Enter'}
                <ArrowRight className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
