import React, { type ReactNode } from 'react';
import { X } from 'lucide-react';

interface FullScreenReportOverlayProps {
  onClose: () => void;
  children: ReactNode;
}

export function FullScreenReportOverlay({ onClose, children }: FullScreenReportOverlayProps) {
  return (
    <div className="fixed inset-0 z-50 overflow-auto bg-gray-50">
      <div className="absolute top-4 right-4 z-50">
        <button onClick={onClose} className="p-2 bg-red-500 text-white rounded-full">
          <X className="w-6 h-6" />
        </button>
      </div>
      {children}
    </div>
  );
}
