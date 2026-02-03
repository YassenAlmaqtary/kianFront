import React from 'react';
import { overlay, modalCard } from './theme';

interface ModalProps {
  isOpen: boolean;
  onClose?: () => void;
  children: React.ReactNode;
  /** عرض أقصى للمحتوى، مثال: max-w-5xl أو max-w-2xl */
  maxWidth?: string;
  /** النقر على الخلفية يغلق النافذة */
  closeOnOverlayClick?: boolean;
  /** اتجاه النص (للـ RTL) */
  dir?: 'rtl' | 'ltr';
  /** محتوى إضافي للـ className على البطاقة */
  className?: string;
}

export function Modal({
  isOpen,
  onClose,
  children,
  maxWidth = 'max-w-2xl',
  closeOnOverlayClick = true,
  dir,
  className = '',
}: ModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className={overlay}
      dir={dir}
      onClick={closeOnOverlayClick && onClose ? (e) => e.target === e.currentTarget && onClose() : undefined}
    >
      <div
        className={`${modalCard} ${maxWidth} ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}
