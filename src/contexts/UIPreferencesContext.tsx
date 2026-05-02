import React, { createContext, useContext, useMemo, useState } from 'react';

type Language = 'en' | 'ar';

interface UIPreferencesContextType {
  language: Language;
  setLanguage: (value: Language) => void;
  isDarkMode: boolean;
  setIsDarkMode: (value: boolean) => void;
}

const UIPreferencesContext = createContext<UIPreferencesContextType | undefined>(undefined);

export function UIPreferencesProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>('ar');
  const [isDarkMode, setIsDarkMode] = useState(false);

  const value = useMemo(
    () => ({ language, setLanguage, isDarkMode, setIsDarkMode }),
    [language, isDarkMode]
  );

  return (
    <UIPreferencesContext.Provider value={value}>
      {children}
    </UIPreferencesContext.Provider>
  );
}

export function useUIPreferences() {
  const context = useContext(UIPreferencesContext);
  if (!context) {
    throw new Error('useUIPreferences must be used within UIPreferencesProvider');
  }
  return context;
}
