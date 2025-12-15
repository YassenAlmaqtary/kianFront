import React, { useState, useEffect, useRef } from 'react';
import { Search, X, FileText, Users, Package, ShoppingCart, TrendingUp, Clock, ArrowRight } from 'lucide-react';

interface GlobalSearchProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onNavigate: (section: string, subsection?: string) => void;
}

interface SearchResult {
  id: string;
  type: 'invoice' | 'customer' | 'product' | 'report' | 'section';
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  action: () => void;
}

export function GlobalSearch({ language, isDarkMode, onNavigate }: GlobalSearchProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const isRTL = language === 'ar';

  const allSearchableItems: SearchResult[] = [
    {
      id: 'invoices',
      type: 'section',
      title: isRTL ? 'الفواتير' : 'Invoices',
      subtitle: isRTL ? 'إدارة جميع الفواتير' : 'Manage all invoices',
      icon: <FileText className="w-5 h-5" />,
      action: () => onNavigate('invoices')
    },
    {
      id: 'customers',
      type: 'section',
      title: isRTL ? 'العملاء' : 'Customers',
      subtitle: isRTL ? 'إدارة العملاء' : 'Manage customers',
      icon: <Users className="w-5 h-5" />,
      action: () => onNavigate('sales', 'customers')
    },
    {
      id: 'products',
      type: 'section',
      title: isRTL ? 'المنتجات' : 'Products',
      subtitle: isRTL ? 'إدارة المنتجات والمخزون' : 'Manage products and inventory',
      icon: <Package className="w-5 h-5" />,
      action: () => onNavigate('sales', 'products')
    },
    {
      id: 'pos',
      type: 'section',
      title: isRTL ? 'نقاط البيع' : 'Point of Sale',
      subtitle: isRTL ? 'إدارة المبيعات' : 'Manage sales',
      icon: <ShoppingCart className="w-5 h-5" />,
      action: () => onNavigate('pos')
    },
    {
      id: 'reports',
      type: 'section',
      title: isRTL ? 'التقارير والتحليلات' : 'Reports & Analytics',
      subtitle: isRTL ? 'عرض التقارير المالية' : 'View financial reports',
      icon: <TrendingUp className="w-5 h-5" />,
      action: () => onNavigate('reports')
    },
    {
      id: 'dashboard',
      type: 'section',
      title: isRTL ? 'لوحة التحكم' : 'Dashboard',
      subtitle: isRTL ? 'نظرة عامة على النظام' : 'System overview',
      icon: <TrendingUp className="w-5 h-5" />,
      action: () => onNavigate('dashboard')
    },
    {
      id: 'branch-analytics',
      type: 'section',
      title: isRTL ? 'تحليلات الفروع' : 'Branch Analytics',
      subtitle: isRTL ? 'مقارنة أداء الفروع' : 'Compare branch performance',
      icon: <TrendingUp className="w-5 h-5" />,
      action: () => onNavigate('dashboard', 'branch-analytics')
    }
  ];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(true);
        setTimeout(() => inputRef.current?.focus(), 100);
      }

      if (e.key === 'Escape') {
        setIsOpen(false);
        setQuery('');
      }

      if (isOpen) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setSelectedIndex(prev => (prev + 1) % results.length);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setSelectedIndex(prev => (prev - 1 + results.length) % results.length);
        } else if (e.key === 'Enter' && results[selectedIndex]) {
          e.preventDefault();
          results[selectedIndex].action();
          setIsOpen(false);
          setQuery('');
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, results, selectedIndex]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (query.trim() === '') {
      setResults(allSearchableItems.slice(0, 5));
    } else {
      const filtered = allSearchableItems.filter(item =>
        item.title.toLowerCase().includes(query.toLowerCase()) ||
        item.subtitle.toLowerCase().includes(query.toLowerCase())
      );
      setResults(filtered);
    }
    setSelectedIndex(0);
  }, [query]);

  const getTypeColor = (type: SearchResult['type']) => {
    const colors = {
      invoice: 'bg-blue-500',
      customer: 'bg-green-500',
      product: 'bg-purple-500',
      report: 'bg-orange-500',
      section: 'bg-cyan-500'
    };
    return colors[type];
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className={`flex items-center gap-3 px-4 py-2 rounded-xl border-2 transition-all ${
          isDarkMode
            ? 'bg-gray-800 border-gray-700 text-gray-300 hover:border-cyan-500'
            : 'bg-white border-gray-200 text-gray-700 hover:border-cyan-500'
        }`}
      >
        <Search className="w-5 h-5" />
        <span className="text-sm">
          {isRTL ? 'بحث سريع...' : 'Quick search...'}
        </span>
        <kbd className={`px-2 py-1 text-xs rounded ${
          isDarkMode ? 'bg-gray-700' : 'bg-gray-100'
        }`}>
          Ctrl+K
        </kbd>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-black/50 backdrop-blur-sm">
          <div
            ref={searchRef}
            className={`w-full max-w-2xl mx-4 rounded-2xl shadow-2xl overflow-hidden ${
              isDarkMode ? 'bg-gray-800' : 'bg-white'
            }`}
          >
            <div className="p-4 border-b border-gray-700">
              <div className="flex items-center gap-3">
                <Search className="w-6 h-6 text-cyan-500" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={isRTL ? 'ابحث عن أي شيء...' : 'Search anything...'}
                  className={`flex-1 bg-transparent outline-none text-lg ${
                    isDarkMode ? 'text-white' : 'text-gray-900'
                  }`}
                  autoFocus
                />
                <button
                  onClick={() => {
                    setIsOpen(false);
                    setQuery('');
                  }}
                  className="p-2 rounded-lg hover:bg-gray-700 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="max-h-96 overflow-y-auto">
              {results.length === 0 ? (
                <div className="p-8 text-center">
                  <Clock className={`w-12 h-12 mx-auto mb-3 ${
                    isDarkMode ? 'text-gray-600' : 'text-gray-400'
                  }`} />
                  <p className={isDarkMode ? 'text-gray-400' : 'text-gray-600'}>
                    {isRTL ? 'لا توجد نتائج' : 'No results found'}
                  </p>
                </div>
              ) : (
                <div className="p-2">
                  {results.map((result, index) => (
                    <button
                      key={result.id}
                      onClick={() => {
                        result.action();
                        setIsOpen(false);
                        setQuery('');
                      }}
                      className={`w-full flex items-center gap-4 p-3 rounded-xl mb-2 transition-all ${
                        index === selectedIndex
                          ? 'bg-cyan-500/20 border-2 border-cyan-500'
                          : isDarkMode
                          ? 'hover:bg-gray-700 border-2 border-transparent'
                          : 'hover:bg-gray-50 border-2 border-transparent'
                      }`}
                    >
                      <div className={`p-2 rounded-lg ${getTypeColor(result.type)} text-white`}>
                        {result.icon}
                      </div>
                      <div className={`flex-1 text-${isRTL ? 'right' : 'left'}`}>
                        <div className={`font-semibold ${
                          isDarkMode ? 'text-white' : 'text-gray-900'
                        }`}>
                          {result.title}
                        </div>
                        <div className={`text-sm ${
                          isDarkMode ? 'text-gray-400' : 'text-gray-600'
                        }`}>
                          {result.subtitle}
                        </div>
                      </div>
                      <ArrowRight className={`w-5 h-5 text-gray-400 ${
                        isRTL ? 'rotate-180' : ''
                      }`} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className={`p-3 border-t flex items-center justify-between text-xs ${
              isDarkMode
                ? 'bg-gray-900 border-gray-700 text-gray-400'
                : 'bg-gray-50 border-gray-200 text-gray-600'
            }`}>
              <div className="flex items-center gap-4">
                <span>
                  <kbd className="px-2 py-1 rounded bg-gray-700 text-white">↑↓</kbd> {isRTL ? 'للتنقل' : 'to navigate'}
                </span>
                <span>
                  <kbd className="px-2 py-1 rounded bg-gray-700 text-white">Enter</kbd> {isRTL ? 'للفتح' : 'to open'}
                </span>
                <span>
                  <kbd className="px-2 py-1 rounded bg-gray-700 text-white">Esc</kbd> {isRTL ? 'للإغلاق' : 'to close'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
