import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { ManagementHeader } from '../ui';

interface NearExpiryHeaderProps {
  language: 'ar' | 'en';
  onClose?: () => void;
}

export function NearExpiryHeader({ language, onClose }: NearExpiryHeaderProps) {
  const isRTL = language === 'ar';
  return (
    <ManagementHeader
      icon={<AlertTriangle className="w-8 h-8" />}
      title={isRTL ? 'الأصناف قريبة الإنتهاء' : 'Near Expiry Items'}
      subtitle={isRTL ? 'تنبيهات الأصناف قريبة الانتهاء' : 'Near expiry items alerts'}
      onClose={onClose}
      isRTL={isRTL}
      section="inventory"
    />
  );
}
