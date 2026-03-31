import React from 'react';
import { Users } from 'lucide-react';
import { ManagementHeader } from '../ui';
import { usePermission } from '../../hooks/usePermission';
import { PERMISSIONS } from '../../config/permissionKeys';

interface UserHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function UserHeader({ language, onAddClick, onClose }: UserHeaderProps) {
  const isRTL = language === 'ar';
  const { allowed: canAdd } = usePermission('Settings_UserPermissions', PERMISSIONS.ADD);
  return (
    <ManagementHeader
      icon={<Users className="w-8 h-8" />}
      title={isRTL ? 'إدارة المستخدمين' : 'Users Management'}
      subtitle={isRTL ? 'إضافة وتعديل المستخدمين في نظام KAYAN ERP' : 'Add and manage users in KAYAN ERP system'}
      addLabel={canAdd ? (isRTL ? 'إضافة جديد' : 'Add New') : undefined}
      onAddClick={canAdd ? onAddClick : undefined}
      onClose={onClose}
      isRTL={isRTL}
      section="settings"
    />
  );
}
