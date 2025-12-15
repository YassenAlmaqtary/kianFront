import React, { useState } from 'react';
import { Download, FileText, FileSpreadsheet, Printer, X } from 'lucide-react';

interface ExportMenuProps {
  data: any[];
  filename: string;
  onClose: () => void;
}

export function ExportMenu({ data, filename, onClose }: ExportMenuProps) {
  const [exporting, setExporting] = useState(false);

  const exportToCSV = () => {
    if (!data || data.length === 0) {
      alert('لا توجد بيانات للتصدير');
      return;
    }

    setExporting(true);
    try {
      const headers = Object.keys(data[0]).join(',');
      const rows = data.map(row =>
        Object.values(row).map(val => {
          if (typeof val === 'string' && val.includes(',')) {
            return `"${val}"`;
          }
          return val;
        }).join(',')
      ).join('\n');

      const csv = `${headers}\n${rows}`;
      const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`;
      link.click();

      setTimeout(() => {
        onClose();
      }, 500);
    } catch (error) {
      console.error('Error exporting CSV:', error);
      alert('حدث خطأ أثناء التصدير');
    } finally {
      setExporting(false);
    }
  };

  const exportToJSON = () => {
    if (!data || data.length === 0) {
      alert('لا توجد بيانات للتصدير');
      return;
    }

    setExporting(true);
    try {
      const json = JSON.stringify(data, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `${filename}_${new Date().toISOString().split('T')[0]}.json`;
      link.click();

      setTimeout(() => {
        onClose();
      }, 500);
    } catch (error) {
      console.error('Error exporting JSON:', error);
      alert('حدث خطأ أثناء التصدير');
    } finally {
      setExporting(false);
    }
  };

  const handlePrint = () => {
    window.print();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-100 rounded-xl">
              <Download className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900">تصدير البيانات</h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          <button
            onClick={exportToCSV}
            disabled={exporting}
            className="w-full flex items-center gap-4 p-4 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl hover:border-green-300 transition-all group"
          >
            <div className="p-3 bg-green-100 rounded-lg group-hover:bg-green-200 transition-colors">
              <FileSpreadsheet className="w-6 h-6 text-green-600" />
            </div>
            <div className="flex-1 text-right">
              <h4 className="font-bold text-gray-900">Excel / CSV</h4>
              <p className="text-sm text-gray-600">تصدير كملف جداول بيانات</p>
            </div>
          </button>

          <button
            onClick={exportToJSON}
            disabled={exporting}
            className="w-full flex items-center gap-4 p-4 bg-gradient-to-r from-blue-50 to-cyan-50 border-2 border-blue-200 rounded-xl hover:border-blue-300 transition-all group"
          >
            <div className="p-3 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition-colors">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
            <div className="flex-1 text-right">
              <h4 className="font-bold text-gray-900">JSON</h4>
              <p className="text-sm text-gray-600">تصدير كملف بيانات منظم</p>
            </div>
          </button>

          <button
            onClick={handlePrint}
            disabled={exporting}
            className="w-full flex items-center gap-4 p-4 bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 rounded-xl hover:border-purple-300 transition-all group"
          >
            <div className="p-3 bg-purple-100 rounded-lg group-hover:bg-purple-200 transition-colors">
              <Printer className="w-6 h-6 text-purple-600" />
            </div>
            <div className="flex-1 text-right">
              <h4 className="font-bold text-gray-900">طباعة</h4>
              <p className="text-sm text-gray-600">طباعة الصفحة الحالية</p>
            </div>
          </button>
        </div>

        <div className="mt-6 bg-amber-50 border border-amber-200 rounded-lg p-3">
          <p className="text-xs text-amber-800">
            📊 سيتم تصدير {data?.length || 0} سجل
          </p>
        </div>
      </div>
    </div>
  );
}
