import { useEffect } from 'react';

/**
 * Custom Hook لإدارة قفل التمرير عند فتح Modal
 * يمنع التمرير في الصفحة الخلفية عند فتح نافذة منبثقة
 */
export function useScrollLock(isLocked: boolean) {
  useEffect(() => {
    if (isLocked) {
      // حفظ موضع التمرير الحالي
      const scrollY = window.scrollY;
      
      // قفل التمرير
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = '100%';
      document.body.style.overflow = 'hidden';
      
      return () => {
        // إعادة فتح التمرير عند الإغلاق
        const scrollYValue = document.body.style.top;
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.width = '';
        document.body.style.overflow = '';
        
        // استعادة موضع التمرير
        if (scrollYValue) {
          window.scrollTo(0, parseInt(scrollYValue || '0') * -1);
        }
      };
    }
  }, [isLocked]);
}
