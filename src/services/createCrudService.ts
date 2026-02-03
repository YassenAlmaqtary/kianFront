/**
 * مصنع لإنشاء خدمات CRUD عامة - يقلل التكرار بين BranchesService, UnitsService, BanksService, إلخ.
 * الفرق بين الوحدات يكون فقط في: الـ API، اسم الكيان، والحقل المطلوب للتحقق.
 */

import { toast } from '../components/Toast';

export interface CrudApi<T, CreateData = Partial<T>> {
  getAll(): Promise<T[]>;
  create(data: CreateData): Promise<T>;
  update(id: number, data: CreateData): Promise<T>;
  delete(id: number): Promise<void>;
}

export interface CreateCrudServiceConfig<T, CreateData = Partial<T>> {
  api: CrudApi<T, CreateData>;
  entityNameAr: string;
  entityNameEn: string;
  /** اسم الحقل المطلوب في النموذج (مثل branchName, unitName, bankName) - يُستخدم إذا لم يُمرّر validateForm */
  requiredField?: keyof CreateData & string;
  /** رسالة التحقق المخصصة (اختياري) */
  requiredMessageAr?: string;
  requiredMessageEn?: string;
  /** استخراج معرف العنصر من الكيان (مثل item => item.branchId أو item.unitId) */
  getId: (item: T) => number;
  /** تحقق مخصص (اختياري) - إذا وُجد يُستخدم بدل التحقق الافتراضي بحقل واحد */
  validateForm?: (data: CreateData, isRTL: boolean) => { isValid: boolean; error?: string };
  /** تحضير البيانات قبل الإرسال عند الإنشاء (اختياري) */
  prepareCreate?: (data: CreateData) => CreateData;
  /** تحضير البيانات قبل الإرسال عند التحديث (اختياري) */
  prepareUpdate?: (id: number, data: CreateData) => CreateData;
}

export function createCrudService<T, CreateData = Partial<T>>(
  config: CreateCrudServiceConfig<T, CreateData>,
  language: 'ar' | 'en'
) {
  const {
    api,
    entityNameAr,
    entityNameEn,
    requiredField,
    requiredMessageAr = 'يرجى إدخال الحقل المطلوب',
    requiredMessageEn = 'Please enter the required field',
    getId,
    validateForm: customValidate,
    prepareCreate,
    prepareUpdate,
  } = config;
  const isRTL = language === 'ar';
  const entityName = isRTL ? entityNameAr : entityNameEn;

  return {
    async loadAll(): Promise<T[]> {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        throw new Error(
          isRTL ? 'يجب تسجيل الدخول أولاً. التوكن غير موجود.' : 'Please login first. Token not found.'
        );
      }
      return api.getAll();
    },

    async create(data: CreateData): Promise<T> {
      const payload = prepareCreate ? prepareCreate(data) : data;
      const created = await api.create(payload);
      toast.addSuccess(entityName);
      return created;
    },

    async update(id: number, data: CreateData): Promise<T> {
      const payload = prepareUpdate ? prepareUpdate(id, data) : data;
      const updated = await api.update(id, payload);
      toast.updateSuccess(entityName);
      return updated;
    },

    async delete(id: number): Promise<void> {
      await api.delete(id);
      toast.deleteSuccess(entityName);
    },

    validateForm(data: CreateData): { isValid: boolean; error?: string } {
      if (customValidate) return customValidate(data, isRTL);
      const field = requiredField as keyof CreateData;
      const value = field != null ? data[field] : undefined;
      const str = value != null ? String(value).trim() : '';
      if (!str) {
        return {
          isValid: false,
          error: isRTL ? requiredMessageAr : requiredMessageEn,
        };
      }
      return { isValid: true };
    },

    getId,
  };
}
