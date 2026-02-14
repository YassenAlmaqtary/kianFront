import React from 'react';
import { form } from './theme';

interface FormFieldProps {
  label: React.ReactNode;
  required?: boolean;
  isRTL?: boolean;
  children: React.ReactNode;
  error?: string;
}

export function FormField({ label, required, isRTL = false, children, error }: FormFieldProps) {
  return (
    <div className="space-y-1">
      <label className={form.label(isRTL)}>
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
      {error && (
        <p className={`text-sm text-red-600 dark:text-red-400 ${isRTL ? 'text-right' : ''}`}>{error}</p>
      )}
    </div>
  );
}
