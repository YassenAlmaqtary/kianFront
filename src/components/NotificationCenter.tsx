import React, { useState, useEffect } from 'react';
import { Bell, X, AlertCircle, CheckCircle, Info, TrendingDown, Package, Users, Clock } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Notification {
  id: string;
  type: 'warning' | 'success' | 'info' | 'error';
  title: string;
  message: string;
  time: string;
  read: boolean;
}

interface NotificationCenterProps {
  onClose: () => void;
}

export function NotificationCenter({ onClose }: NotificationCenterProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const mockNotifications: Notification[] = [];

      const { data: products } = await supabase
        .from('products')
        .select('name, current_stock, min_stock_level')
        .lt('current_stock', 10);

      if (products && products.length > 0) {
        products.forEach(product => {
          if (product.current_stock <= product.min_stock_level) {
            mockNotifications.push({
              id: `low-stock-${product.name}`,
              type: 'error',
              title: 'تنبيه: مخزون منخفض جداً',
              message: `المنتج "${product.name}" وصل للحد الأدنى (${product.current_stock} وحدة)`,
              time: 'الآن',
              read: false
            });
          } else {
            mockNotifications.push({
              id: `warning-stock-${product.name}`,
              type: 'warning',
              title: 'تحذير: مخزون منخفض',
              message: `المنتج "${product.name}" المخزون قليل (${product.current_stock} وحدة)`,
              time: 'منذ ساعة',
              read: false
            });
          }
        });
      }

      const { data: employees } = await supabase
        .from('employees')
        .select('full_name')
        .eq('employment_status', 'on_leave');

      if (employees && employees.length > 0) {
        mockNotifications.push({
          id: 'employees-leave',
          type: 'info',
          title: 'موظفين في إجازة',
          message: `${employees.length} موظف في إجازة اليوم`,
          time: 'منذ ساعتين',
          read: false
        });
      }

      mockNotifications.push({
        id: 'success-sale',
        type: 'success',
        title: 'عملية بيع ناجحة',
        message: 'تم إتمام عملية بيع بقيمة 5,250 ر.س',
        time: 'منذ 3 ساعات',
        read: true
      });

      setNotifications(mockNotifications);
    } catch (error) {
      console.error('Error loading notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(notif =>
        notif.id === id ? { ...notif, read: true } : notif
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(notif => ({ ...notif, read: true })));
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'warning':
        return <AlertCircle className="w-5 h-5 text-yellow-600" />;
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      default:
        return <Info className="w-5 h-5 text-blue-600" />;
    }
  };

  const getBgColor = (type: string, read: boolean) => {
    if (read) return 'bg-gray-50 border-gray-200';
    switch (type) {
      case 'warning':
        return 'bg-yellow-50 border-yellow-200';
      case 'success':
        return 'bg-green-50 border-green-200';
      case 'error':
        return 'bg-red-50 border-red-200';
      default:
        return 'bg-blue-50 border-blue-200';
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] flex flex-col">
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-6 text-white rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-white bg-opacity-20 rounded-xl">
                <Bell className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold">مركز الإشعارات</h3>
                <p className="text-sm opacity-90">
                  {unreadCount > 0 ? `${unreadCount} إشعار جديد` : 'لا توجد إشعارات جديدة'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {unreadCount > 0 && (
          <div className="p-4 border-b border-gray-200">
            <button
              onClick={markAllAsRead}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              وضع علامة مقروء على الكل
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : notifications.length === 0 ? (
            <div className="text-center py-12">
              <Bell className="w-16 h-16 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">لا توجد إشعارات</p>
              <p className="text-sm text-gray-400 mt-1">ستظهر هنا جميع التنبيهات المهمة</p>
            </div>
          ) : (
            notifications.map((notification) => (
              <div
                key={notification.id}
                onClick={() => markAsRead(notification.id)}
                className={`border-2 rounded-xl p-4 transition-all cursor-pointer hover:shadow-md ${getBgColor(notification.type, notification.read)} ${!notification.read ? 'border-l-4' : ''}`}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-1">
                    {getIcon(notification.type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-bold text-gray-900">{notification.title}</h4>
                      <span className="text-xs text-gray-500 whitespace-nowrap flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {notification.time}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 mt-1">{notification.message}</p>
                  </div>
                  {!notification.read && (
                    <div className="w-2 h-2 bg-blue-600 rounded-full flex-shrink-0 mt-2"></div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="border-t border-gray-200 bg-gray-50 px-6 py-4 rounded-b-2xl">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">آخر تحديث: الآن</span>
            <button className="text-blue-600 hover:text-blue-700 font-medium">
              إعدادات الإشعارات
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
