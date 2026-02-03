import type { LucideIcon } from 'lucide-react';

export interface SubMenuItem {
  id: string;
  icon: LucideIcon;
  nameAr: string;
  nameEn: string;
}

export interface MainMenuItem {
  id: string;
  icon: LucideIcon;
  nameAr: string;
  nameEn: string;
  color: string;
  subItems: SubMenuItem[];
}

export interface SubMenuAction {
  id: string;
  icon: LucideIcon;
  nameAr: string;
  nameEn: string;
}
