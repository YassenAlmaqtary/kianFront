import React from 'react';
import { Plus, X } from 'lucide-react';
import { button, getHeaderGradient } from './theme';
import type { SectionColor } from './theme';

interface ManagementHeaderProps {
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  onAddClick?: () => void;
  addLabel?: string;
  onClose?: () => void;
  isRTL?: boolean;
  /** قسم القائمة: محاسبة (أخضر)، مخزون (أحمر)، إعدادات (أسود) */
  section?: SectionColor | null;
  /** نمط مدمج أكثر للهيدر لتقليل الارتفاع وتحسين استغلال المساحة */
  compact?: boolean;
}

export function ManagementHeader({
  title,
  subtitle,
  icon,
  onAddClick,
  addLabel,
  onClose,
  isRTL = false,
  section,
  compact = false,
}: ManagementHeaderProps) {
  const gradient = getHeaderGradient(section);
  const paddingClass = compact ? 'p-4 sm:p-5' : 'p-6';
  const titleClass = compact ? 'text-xl sm:text-2xl font-bold truncate' : 'text-2xl sm:text-3xl font-bold truncate';
  const iconWrapperClass = compact ? 'p-2.5 bg-white/20 rounded-xl flex-shrink-0' : 'p-3 bg-white/20 rounded-xl flex-shrink-0';
  return (
    <div className={`${gradient} ${paddingClass} text-white ${isRTL ? 'text-right' : 'text-left'}`}>
      <div className={`flex items-center justify-between gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
        <div className="flex items-center gap-4 min-w-0">
          <div className={iconWrapperClass}>
            {icon}
          </div>
          <div className="min-w-0">
            <h2 className={titleClass}>{title}</h2>
            {subtitle && (
              <p className="text-sm opacity-90 mt-1 truncate">{subtitle}</p>
            )}
          </div>
        </div>
        <div className={`flex items-center gap-2 flex-shrink-0 ${isRTL ? 'flex-row-reverse' : ''}`}>
          {onAddClick && addLabel && (
            <button
              type="button"
              onClick={onAddClick}
              className={`${button.headerAction} whitespace-nowrap`}
            >
              <Plus className="w-5 h-5" />
              <span>{addLabel}</span>
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className={`${button.icon} text-white`}
              aria-label={isRTL ? 'إغلاق' : 'Close'}
            >
              <X className="w-6 h-6" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
