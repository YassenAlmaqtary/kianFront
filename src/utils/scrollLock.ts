/**
 * Utility Functions لإدارة قفل التمرير
 */

/**
 * قفل التمرير في الصفحة
 */
export function lockScroll(): number {
  const scrollY = window.scrollY;
  document.body.style.position = 'fixed';
  document.body.style.top = `-${scrollY}px`;
  document.body.style.width = '100%';
  document.body.style.overflow = 'hidden';
  return scrollY;
}

/**
 * فتح التمرير في الصفحة
 */
export function unlockScroll(savedScrollY?: number): void {
  const scrollYValue = document.body.style.top;
  document.body.style.position = '';
  document.body.style.top = '';
  document.body.style.width = '';
  document.body.style.overflow = '';
  
  if (savedScrollY !== undefined) {
    window.scrollTo(0, savedScrollY);
  } else if (scrollYValue) {
    window.scrollTo(0, parseInt(scrollYValue || '0') * -1);
  }
}
