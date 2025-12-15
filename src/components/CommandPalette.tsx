import React, { useState, useEffect, useRef } from 'react';
import { Search, TrendingUp, ShoppingCart, Package, Users, FileText, Settings, Zap, ArrowRight, Clock, Star } from 'lucide-react';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (section: string, subSection?: string) => void;
  language: 'ar' | 'en';
  isDarkMode: boolean;
}

interface Command {
  id: string;
  label: string;
  icon: any;
  section: string;
  subSection?: string;
  keywords: string[];
  category: string;
}

export function CommandPalette({ isOpen, onClose, onNavigate, language, isDarkMode }: CommandPaletteProps) {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(0);
  const [recentCommands, setRecentCommands] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const isRTL = language === 'ar';

  const commands: Command[] = [
    { id: 'dashboard', label: isRTL ? 'لوحة التحكم' : 'Dashboard', icon: TrendingUp, section: 'dashboard', keywords: ['dashboard', 'لوحة', 'تحكم', 'home'], category: isRTL ? 'عام' : 'General' },
    { id: 'sales', label: isRTL ? 'المبيعات' : 'Sales', icon: ShoppingCart, section: 'sales', keywords: ['sales', 'مبيعات', 'فواتير'], category: isRTL ? 'مبيعات' : 'Sales' },
    { id: 'pos', label: isRTL ? 'نقاط البيع' : 'POS', icon: ShoppingCart, section: 'sales', subSection: 'pos', keywords: ['pos', 'نقاط', 'بيع'], category: isRTL ? 'مبيعات' : 'Sales' },
    { id: 'invoices', label: isRTL ? 'الفواتير' : 'Invoices', icon: FileText, section: 'sales', subSection: 'invoices', keywords: ['invoices', 'فواتير'], category: isRTL ? 'مبيعات' : 'Sales' },
    { id: 'customers', label: isRTL ? 'العملاء' : 'Customers', icon: Users, section: 'sales', subSection: 'customers', keywords: ['customers', 'عملاء'], category: isRTL ? 'مبيعات' : 'Sales' },
    { id: 'products', label: isRTL ? 'المنتجات' : 'Products', icon: Package, section: 'inventory', subSection: 'products', keywords: ['products', 'منتجات', 'مخزون'], category: isRTL ? 'مخزون' : 'Inventory' },
    { id: 'settings', label: isRTL ? 'الإعدادات' : 'Settings', icon: Settings, section: 'settings', keywords: ['settings', 'إعدادات'], category: isRTL ? 'عام' : 'General' },
  ];

  const filteredCommands = search
    ? commands.filter(cmd =>
        cmd.label.toLowerCase().includes(search.toLowerCase()) ||
        cmd.keywords.some(k => k.toLowerCase().includes(search.toLowerCase()))
      )
    : commands.slice(0, 8);

  const recentCommandsData = commands.filter(cmd => recentCommands.includes(cmd.id));

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelected(prev => (prev + 1) % filteredCommands.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelected(prev => (prev - 1 + filteredCommands.length) % filteredCommands.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleSelect(filteredCommands[selected]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selected, filteredCommands]);

  const handleSelect = (command: Command) => {
    onNavigate(command.section, command.subSection);

    const updatedRecent = [command.id, ...recentCommands.filter(id => id !== command.id)].slice(0, 5);
    setRecentCommands(updatedRecent);
    localStorage.setItem('recentCommands', JSON.stringify(updatedRecent));

    onClose();
    setSearch('');
    setSelected(0);
  };

  useEffect(() => {
    const saved = localStorage.getItem('recentCommands');
    if (saved) {
      setRecentCommands(JSON.parse(saved));
    }
  }, []);

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9998] animate-fadeIn"
        onClick={onClose}
      />
      <div className="fixed inset-0 z-[9999] flex items-start justify-center pt-[20vh] px-4">
        <div className={`w-full max-w-2xl ${isDarkMode ? 'bg-slate-800' : 'bg-white'} rounded-2xl shadow-2xl animate-scaleIn overflow-hidden border ${isDarkMode ? 'border-slate-700' : 'border-gray-200'}`}>
          <div className="p-4 border-b ${isDarkMode ? 'border-slate-700' : 'border-gray-200'}">
            <div className="flex items-center gap-3">
              <Search className={`w-6 h-6 ${isDarkMode ? 'text-slate-400' : 'text-gray-400'}`} />
              <input
                ref={inputRef}
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setSelected(0);
                }}
                placeholder={isRTL ? 'ابحث عن صفحة أو ميزة...' : 'Search for a page or feature...'}
                className={`flex-1 ${isDarkMode ? 'bg-transparent text-white placeholder-slate-400' : 'bg-transparent text-slate-900 placeholder-gray-400'} outline-none text-lg`}
                dir={isRTL ? 'rtl' : 'ltr'}
              />
              <kbd className={`px-2 py-1 rounded ${isDarkMode ? 'bg-slate-700 text-slate-400' : 'bg-gray-100 text-gray-600'} text-sm font-mono`}>
                ESC
              </kbd>
            </div>
          </div>

          <div className="max-h-[400px] overflow-y-auto scrollbar-thin">
            {!search && recentCommandsData.length > 0 && (
              <div className="p-2">
                <div className={`flex items-center gap-2 px-3 py-2 ${isDarkMode ? 'text-slate-400' : 'text-gray-600'} text-sm`}>
                  <Clock className="w-4 h-4" />
                  <span>{isRTL ? 'الأخيرة' : 'Recent'}</span>
                </div>
                {recentCommandsData.map((cmd, idx) => (
                  <button
                    key={cmd.id}
                    onClick={() => handleSelect(cmd)}
                    className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-lg transition-all ${
                      selected === idx
                        ? `${isDarkMode ? 'bg-blue-500/20 border-blue-500/50' : 'bg-blue-50 border-blue-200'} border-2`
                        : `${isDarkMode ? 'hover:bg-slate-700/50' : 'hover:bg-gray-50'}`
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <cmd.icon className={`w-5 h-5 ${selected === idx ? 'text-blue-500' : isDarkMode ? 'text-slate-400' : 'text-gray-600'}`} />
                      <div className={`text-${isRTL ? 'right' : 'left'}`}>
                        <div className={`font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                          {cmd.label}
                        </div>
                        <div className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-gray-600'}`}>
                          {cmd.category}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className={`w-4 h-4 ${isDarkMode ? 'text-slate-400' : 'text-gray-400'}`} />
                  </button>
                ))}
              </div>
            )}

            {(search || recentCommandsData.length === 0) && (
              <div className="p-2">
                {!search && (
                  <div className={`flex items-center gap-2 px-3 py-2 ${isDarkMode ? 'text-slate-400' : 'text-gray-600'} text-sm`}>
                    <Star className="w-4 h-4" />
                    <span>{isRTL ? 'الأكثر استخداماً' : 'Popular'}</span>
                  </div>
                )}
                {filteredCommands.length === 0 ? (
                  <div className={`text-center py-8 ${isDarkMode ? 'text-slate-400' : 'text-gray-600'}`}>
                    {isRTL ? 'لا توجد نتائج' : 'No results found'}
                  </div>
                ) : (
                  filteredCommands.map((cmd, idx) => (
                    <button
                      key={cmd.id}
                      onClick={() => handleSelect(cmd)}
                      className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-lg transition-all ${
                        selected === idx
                          ? `${isDarkMode ? 'bg-blue-500/20 border-blue-500/50' : 'bg-blue-50 border-blue-200'} border-2`
                          : `${isDarkMode ? 'hover:bg-slate-700/50' : 'hover:bg-gray-50'}`
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <cmd.icon className={`w-5 h-5 ${selected === idx ? 'text-blue-500' : isDarkMode ? 'text-slate-400' : 'text-gray-600'}`} />
                        <div className={`text-${isRTL ? 'right' : 'left'}`}>
                          <div className={`font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                            {cmd.label}
                          </div>
                          <div className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-gray-600'}`}>
                            {cmd.category}
                          </div>
                        </div>
                      </div>
                      <ArrowRight className={`w-4 h-4 ${isDarkMode ? 'text-slate-400' : 'text-gray-400'}`} />
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          <div className={`p-3 border-t ${isDarkMode ? 'border-slate-700 bg-slate-900/50' : 'border-gray-200 bg-gray-50'} flex items-center justify-between text-sm ${isDarkMode ? 'text-slate-400' : 'text-gray-600'}`}>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                <kbd className={`px-2 py-1 rounded ${isDarkMode ? 'bg-slate-700' : 'bg-gray-200'} font-mono text-xs`}>↑↓</kbd>
                <span>{isRTL ? 'للتنقل' : 'Navigate'}</span>
              </div>
              <div className="flex items-center gap-1">
                <kbd className={`px-2 py-1 rounded ${isDarkMode ? 'bg-slate-700' : 'bg-gray-200'} font-mono text-xs`}>⏎</kbd>
                <span>{isRTL ? 'للاختيار' : 'Select'}</span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Zap className="w-4 h-4" />
              <span>{isRTL ? 'بحث سريع' : 'Quick Search'}</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
