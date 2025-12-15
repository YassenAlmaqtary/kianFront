import React, { useState, useEffect } from 'react';
import { Bell, AlertTriangle, AlertCircle, Clock, DollarSign, Package, TrendingDown, X, Check, Archive, Filter } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface SmartNotificationsProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose: () => void;
}

interface Notification {
  id: string;
  type: 'overdue_invoice' | 'low_stock' | 'expiring_product' | 'payment_reminder' | 'system' | 'warning';
  title: string;
  message: string;
  priority: 'high' | 'medium' | 'low';
  timestamp: Date;
  read: boolean;
  actionUrl?: string;
}

export function SmartNotifications({ language, isDarkMode, onClose }: SmartNotificationsProps) {
  const isRTL = language === 'ar';
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread' | 'high'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, []);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const mockNotifications: Notification[] = [
        {
          id: '1',
          type: 'overdue_invoice',
          title: isRTL ? 'فاتورة متأخرة' : 'Overdue Invoice',
          message: isRTL ? 'فاتورة #INV-2024-001 متأخرة 15 يوم - المبلغ: 15,000 ريال' : 'Invoice #INV-2024-001 is 15 days overdue - Amount: SAR 15,000',
          priority: 'high',
          timestamp: new Date(Date.now() - 1000 * 60 * 30),
          read: false,
          actionUrl: '/invoices/INV-2024-001'
        },
        {
          id: '2',
          type: 'low_stock',
          title: isRTL ? 'مخزون منخفض' : 'Low Stock Alert',
          message: isRTL ? 'منتج "لابتوب HP" وصل إلى الحد الأدنى - الكمية المتبقية: 3 وحدات' : 'Product "HP Laptop" reached minimum level - Remaining: 3 units',
          priority: 'high',
          timestamp: new Date(Date.now() - 1000 * 60 * 45),
          read: false
        },
        {
          id: '3',
          type: 'expiring_product',
          title: isRTL ? 'منتج قارب على الانتهاء' : 'Product Expiring Soon',
          message: isRTL ? 'منتج "حليب نادك" سينتهي خلال 5 أيام - الكمية: 24 وحدة' : 'Product "Nadec Milk" expires in 5 days - Quantity: 24 units',
          priority: 'medium',
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
          read: false
        },
        {
          id: '4',
          type: 'payment_reminder',
          title: isRTL ? 'تذكير دفع' : 'Payment Reminder',
          message: isRTL ? '3 فواتير مستحقة الدفع غداً - المبلغ الإجمالي: 45,000 ريال' : '3 invoices due tomorrow - Total: SAR 45,000',
          priority: 'medium',
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4),
          read: true
        },
        {
          id: '5',
          type: 'system',
          title: isRTL ? 'تحديث النظام' : 'System Update',
          message: isRTL ? 'تم تحديث النظام بنجاح - الإصدار 2.5.0' : 'System updated successfully - Version 2.5.0',
          priority: 'low',
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24),
          read: true
        }
      ];

      setNotifications(mockNotifications);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = (id: string) => {
    setNotifications(notifications.map(n =>
      n.id === id ? { ...n, read: true } : n
    ));
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications(notifications.filter(n => n.id !== id));
  };

  const getFilteredNotifications = () => {
    let filtered = notifications;
    if (filter === 'unread') {
      filtered = notifications.filter(n => !n.read);
    } else if (filter === 'high') {
      filtered = notifications.filter(n => n.priority === 'high');
    }
    return filtered;
  };

  const getIcon = (type: Notification['type']) => {
    switch (type) {
      case 'overdue_invoice':
        return <DollarSign className="w-5 h-5" />;
      case 'low_stock':
        return <Package className="w-5 h-5" />;
      case 'expiring_product':
        return <Clock className="w-5 h-5" />;
      case 'payment_reminder':
        return <Bell className="w-5 h-5" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5" />;
      default:
        return <AlertCircle className="w-5 h-5" />;
    }
  };

  const getPriorityColor = (priority: Notification['priority']) => {
    switch (priority) {
      case 'high':
        return 'from-red-500 to-pink-600';
      case 'medium':
        return 'from-orange-500 to-amber-600';
      case 'low':
        return 'from-blue-500 to-cyan-600';
    }
  };

  const getTimeAgo = (date: Date) => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);

    if (seconds < 60) return isRTL ? 'الآن' : 'Now';
    if (seconds < 3600) return isRTL ? `منذ ${Math.floor(seconds / 60)} دقيقة` : `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return isRTL ? `منذ ${Math.floor(seconds / 3600)} ساعة` : `${Math.floor(seconds / 3600)}h ago`;
    return isRTL ? `منذ ${Math.floor(seconds / 86400)} يوم` : `${Math.floor(seconds / 86400)}d ago`;
  };

  const filteredNotifications = getFilteredNotifications();
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-2xl mx-4 rounded-2xl shadow-2xl overflow-hidden ${
          isDarkMode ? 'bg-gray-800' : 'bg-white'
        }`}
        dir={isRTL ? 'rtl' : 'ltr'}
      >
        <div className={`p-6 border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-600">
                <Bell className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  {isRTL ? 'التنبيهات الذكية' : 'Smart Notifications'}
                </h2>
                <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  {unreadCount > 0
                    ? isRTL ? `${unreadCount} تنبيه غير مقروء` : `${unreadCount} unread`
                    : isRTL ? 'لا توجد تنبيهات جديدة' : 'No new notifications'
                  }
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className={`p-2 rounded-lg ${
                isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
              } transition-colors`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === 'all'
                  ? 'bg-blue-500 text-white'
                  : isDarkMode
                  ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {isRTL ? 'الكل' : 'All'}
            </button>
            <button
              onClick={() => setFilter('unread')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === 'unread'
                  ? 'bg-blue-500 text-white'
                  : isDarkMode
                  ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {isRTL ? 'غير مقروء' : 'Unread'}
            </button>
            <button
              onClick={() => setFilter('high')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === 'high'
                  ? 'bg-blue-500 text-white'
                  : isDarkMode
                  ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {isRTL ? 'عالية' : 'High Priority'}
            </button>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className={`${isRTL ? 'mr-auto' : 'ml-auto'} px-4 py-2 rounded-lg font-medium transition-colors ${
                  isDarkMode
                    ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Check className="w-4 h-4 inline mr-2" />
                {isRTL ? 'تحديد الكل كمقروء' : 'Mark all as read'}
              </button>
            )}
          </div>
        </div>

        <div className="max-h-[500px] overflow-y-auto p-4">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="text-center py-12">
              <Bell className={`w-16 h-16 mx-auto mb-4 ${isDarkMode ? 'text-gray-600' : 'text-gray-400'}`} />
              <p className={`text-lg ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                {isRTL ? 'لا توجد تنبيهات' : 'No notifications'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredNotifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    notification.read
                      ? isDarkMode
                        ? 'bg-gray-900/50 border-gray-700'
                        : 'bg-gray-50 border-gray-200'
                      : isDarkMode
                      ? 'bg-gray-700 border-gray-600'
                      : 'bg-white border-blue-200'
                  } hover:shadow-lg`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-lg bg-gradient-to-br ${getPriorityColor(notification.priority)} text-white`}>
                      {getIcon(notification.type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                          {notification.title}
                        </h3>
                        <span className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                          {getTimeAgo(notification.timestamp)}
                        </span>
                      </div>
                      <p className={`text-sm mb-3 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                        {notification.message}
                      </p>
                      <div className="flex items-center gap-2">
                        {!notification.read && (
                          <button
                            onClick={() => markAsRead(notification.id)}
                            className="px-3 py-1 text-xs rounded-lg bg-blue-500 text-white hover:bg-blue-600 transition-colors"
                          >
                            {isRTL ? 'تحديد كمقروء' : 'Mark as read'}
                          </button>
                        )}
                        <button
                          onClick={() => deleteNotification(notification.id)}
                          className={`px-3 py-1 text-xs rounded-lg transition-colors ${
                            isDarkMode
                              ? 'bg-gray-600 text-gray-300 hover:bg-gray-500'
                              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                          }`}
                        >
                          {isRTL ? 'حذف' : 'Delete'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
