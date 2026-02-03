import { paymentTypesApi, accountsApi } from '../lib/api';
import { PaymentType, Account, CreatePaymentTypeData } from '../types/paymentMethods';
import { toast } from '../components/Toast';

interface PaymentMethodsServiceOptions {
  language: 'ar' | 'en';
}

/**
 * Service Layer لطرق الدفع
 * يحتوي على منطق العمل (Business Logic) منفصل عن المكونات
 */
export class PaymentMethodsService {
  private language: 'ar' | 'en';
  private isRTL: boolean;

  constructor(options: PaymentMethodsServiceOptions) {
    this.language = options.language;
    this.isRTL = options.language === 'ar';
  }

  /**
   * جلب جميع طرق الدفع والحسابات
   */
  async loadData(): Promise<{ paymentTypes: PaymentType[]; accounts: Account[] }> {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      throw new Error(
        this.isRTL
          ? 'يجب تسجيل الدخول أولاً. التوكن غير موجود.'
          : 'Please login first. Token not found.'
      );
    }

    try {
      const [paymentTypesData, accountsData] = await Promise.all([
        paymentTypesApi.getAll(),
        accountsApi.getAll(),
      ]);

      return {
        paymentTypes: paymentTypesData,
        accounts: accountsData,
      };
    } catch (error: any) {
      console.error('Error loading payment methods data:', error);
      let errorMsg = error?.message || (this.isRTL ? 'فشل في جلب البيانات من الخادم' : 'Failed to load data from server');

      if (errorMsg.includes('401') || errorMsg.includes('Unauthorized')) {
        errorMsg = this.isRTL
          ? 'خطأ في المصادقة (401). التوكن منتهي الصلاحية أو غير صالح. يرجى تسجيل الدخول مرة أخرى.'
          : 'Authentication error (401). Token expired or invalid. Please login again.';
      }

      throw new Error(errorMsg);
    }
  }

  /**
   * إنشاء طريقة دفع جديدة
   */
  async createPaymentType(data: CreatePaymentTypeData): Promise<PaymentType> {
    try {
      await paymentTypesApi.create(data);
      toast.addSuccess(this.isRTL ? 'طريقة الدفع' : 'Payment Type');
      
      // إعادة جلب البيانات المحدثة
      const paymentTypes = await paymentTypesApi.getAll();
      return paymentTypes[paymentTypes.length - 1]; // إرجاع آخر عنصر مضاف
    } catch (error: any) {
      console.error('Error creating payment type:', error);
      const errorMsg = error?.message || (this.isRTL ? 'فشل في حفظ طريقة الدفع' : 'Failed to save payment type');
      toast.saveError(this.isRTL ? 'طريقة الدفع' : 'Payment Type');
      throw new Error(errorMsg);
    }
  }

  /**
   * تحديث طريقة دفع موجودة
   */
  async updatePaymentType(id: number, data: CreatePaymentTypeData): Promise<PaymentType> {
    try {
      await paymentTypesApi.update(id, data);
      toast.updateSuccess(this.isRTL ? 'طريقة الدفع' : 'Payment Type');
      
      // إعادة جلب البيانات المحدثة
      const paymentTypes = await paymentTypesApi.getAll();
      return paymentTypes.find(pt => pt.paymentTypeId === id)!;
    } catch (error: any) {
      console.error('Error updating payment type:', error);
      const errorMsg = error?.message || (this.isRTL ? 'فشل في تحديث طريقة الدفع' : 'Failed to update payment type');
      toast.saveError(this.isRTL ? 'طريقة الدفع' : 'Payment Type');
      throw new Error(errorMsg);
    }
  }

  /**
   * حذف طريقة دفع
   */
  async deletePaymentType(id: number): Promise<void> {
    try {
      await paymentTypesApi.delete(id);
      toast.deleteSuccess(this.isRTL ? 'طريقة الدفع' : 'Payment Type');
    } catch (error: any) {
      console.error('Error deleting payment type:', error);
      toast.deleteError(this.isRTL ? 'طريقة الدفع' : 'Payment Type');
      throw error;
    }
  }

  /**
   * الحصول على اسم الحساب من ID
   */
  getAccountName(accountId: number | undefined, accounts: Account[]): string {
    if (!accountId) {
      return this.isRTL ? 'غير محدد' : 'Not specified';
    }
    const account = accounts.find((a) => a.accId === accountId);
    return account ? account.accName : (this.isRTL ? 'غير محدد' : 'Not specified');
  }

  /**
   * التحقق من صحة بيانات النموذج
   */
  validateFormData(data: CreatePaymentTypeData): { isValid: boolean; error?: string } {
    if (!data.paymentTypeName?.trim()) {
      return {
        isValid: false,
        error: this.isRTL ? 'يرجى إدخال اسم طريقة الدفع' : 'Please enter payment type name',
      };
    }
    return { isValid: true };
  }
}
