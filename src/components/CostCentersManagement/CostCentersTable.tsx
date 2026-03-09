import React from 'react';
import { Search, Trash2, Loader2, GitCompare } from 'lucide-react';
import { PermissionGate } from '../PermissionGate';
import { PERMISSIONS } from '../../config/permissionKeys';
import type { CostCenterWithChildren } from '../../types/costCenters';

interface FlattenedItem {
  item: CostCenterWithChildren;
  level: number;
  index: number;
}

interface CostCentersTableProps {
  language: 'ar' | 'en';
  searchTerm: string;
  onSearchChange: (value: string) => void;
  flattenedItems: FlattenedItem[];
  selectedCostCenter: { costCenterId: number } | null;
  deleting: number | null;
  loading: boolean;
  getBranchName: (branchId: number) => string;
  getParentName: (parentId: number | null) => string;
  getLevelText: (level: number) => string;
  onSelectCostCenter: (costCenter: CostCenterWithChildren) => void;
  onDeleteClick: (costCenter: CostCenterWithChildren) => void;
}

export function CostCentersTable({
  language,
  searchTerm,
  onSearchChange,
  flattenedItems,
  selectedCostCenter,
  deleting,
  loading,
  getBranchName,
  getParentName,
  getLevelText,
  onSelectCostCenter,
  onDeleteClick,
}: CostCentersTableProps) {
  const isRTL = language === 'ar';

  return (
    <div className="w-1/2 border-l border-gray-200 dark:border-slate-700 flex flex-col">
      <div className="p-4 border-b border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800">
        <div className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-3">
          {isRTL ? 'قائمة مراكز التكلفة' : 'List of Cost Centers'}
        </div>
        <div className="relative">
          <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-slate-500 w-4 h-4" />
          <input
            type="text"
            placeholder={isRTL ? 'بحث...' : 'Search...'}
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pr-10 pl-4 py-2 text-sm border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center py-16 gap-3 text-gray-500">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-sm">{isRTL ? 'جاري التحميل...' : 'Loading...'}</span>
          </div>
        ) : flattenedItems.length === 0 ? (
          <div className="text-center py-16">
            <GitCompare className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-sm text-gray-500 dark:text-slate-400">
              {isRTL ? 'لا توجد بيانات' : 'No data found'}
            </p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 sticky top-0">
              <tr>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                  #
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                  {isRTL ? 'كود المركز' : 'Code'}
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                  {isRTL ? 'اسم المركز' : 'Name'}
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                  {isRTL ? 'الفرع' : 'Branch'}
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                  {isRTL ? 'المستوى' : 'Level'}
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                  {isRTL ? 'مفعل' : 'Active'}
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                  {isRTL ? 'المركز الرئيسي' : 'Parent'}
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                  {isRTL ? 'حذف' : 'Delete'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
              {flattenedItems.map(({ item, level, index }) => {
                const isSelected = selectedCostCenter?.costCenterId === item.costCenterId;
                const indent = level * 20;
                return (
                  <tr
                    key={item.costCenterId}
                    className={`hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors cursor-pointer ${
                      isSelected ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                    }`}
                    onClick={() => onSelectCostCenter(item)}
                  >
                    <td
                      className="px-4 py-3 text-gray-500 dark:text-slate-400"
                      style={{ paddingRight: `${indent + 16}px` }}
                    >
                      {index + 1}
                    </td>
                    <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">
                      {item.costCenterCode}
                    </td>
                    <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">
                      {item.costCenterName}
                    </td>
                    <td className="px-4 py-3 text-gray-700 dark:text-slate-200">
                      {getBranchName(item.branchId)}
                    </td>
                    <td className="px-4 py-3 text-gray-700 dark:text-slate-200">
                      {getLevelText(item.level ?? level + 1)}
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={item.isActive}
                        readOnly
                        className="w-4 h-4 text-green-600 rounded focus:ring-green-500"
                      />
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-slate-400 text-xs">
                      {item.parentId ? getParentName(item.parentId) : isRTL ? 'بدون رئيسي' : 'No Parent'}
                    </td>
                    <td className="px-4 py-3">
                      <PermissionGate moduleKey="cost-centers" permissionKey={PERMISSIONS.DELETE}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteClick(item);
                          }}
                          className="p-1.5 text-red-600 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-900/40 rounded transition-colors"
                          title={isRTL ? 'حذف' : 'Delete'}
                          disabled={deleting === item.costCenterId}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </PermissionGate>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
