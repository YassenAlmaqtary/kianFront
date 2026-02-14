import { brandsApi, companiesApi } from '../lib/api';
import type { Brand, Company, CreateBrandData } from '../types/brands';
import { toast } from '../components/Toast';

interface BrandsServiceOptions {
  language: 'ar' | 'en';
}

export class BrandsService {
  private isRTL: boolean;

  constructor(options: BrandsServiceOptions) {
    this.isRTL = options.language === 'ar';
  }

  async loadData(): Promise<{ brands: Brand[]; companies: Company[] }> {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      throw new Error(this.isRTL ? 'يجب تسجيل الدخول أولاً. التوكن غير موجود.' : 'Please login first. Token not found.');
    }
    const [brandsData, companiesData] = await Promise.all([
      brandsApi.getAll(),
      companiesApi.getAll(),
    ]);
    return { brands: brandsData, companies: companiesData };
  }

  async create(data: CreateBrandData): Promise<Brand> {
    const cleanData: CreateBrandData = {
      brandArName: data.brandArName.trim(),
      brandEnName: data.brandEnName.trim(),
      details: data.details?.trim() || '',
      companyId: data.companyId !== undefined ? Number(data.companyId) : 1,
      status: data.status !== undefined ? data.status : true,
      userId: data.userId !== undefined ? Number(data.userId) : 0,
      factoryInsertId: data.factoryInsertId !== undefined ? Number(data.factoryInsertId) : 0,
    };
    const created = await brandsApi.create(cleanData);
    toast.addSuccess(this.isRTL ? 'البراند' : 'Brand');
    return created;
  }

  async update(id: number, data: CreateBrandData): Promise<Brand> {
    if (id === undefined || id === null) {
      throw new Error(this.isRTL ? 'معرف البراند غير موجود' : 'Brand ID not found');
    }
    const cleanData: CreateBrandData = {
      brandArName: data.brandArName.trim(),
      brandEnName: data.brandEnName.trim(),
      details: data.details?.trim() || '',
      companyId: data.companyId !== undefined ? Number(data.companyId) : 1,
      status: data.status !== undefined ? data.status : true,
      userId: data.userId !== undefined ? Number(data.userId) : 0,
      factoryInsertId: data.factoryInsertId !== undefined ? Number(data.factoryInsertId) : 0,
    };
    const updated = await brandsApi.update(id, cleanData);
    toast.updateSuccess(this.isRTL ? 'البراند' : 'Brand');
    return updated;
  }

  async delete(id: number): Promise<void> {
    await brandsApi.delete(id);
    toast.deleteSuccess(this.isRTL ? 'البراند' : 'Brand');
  }

  getCompanyName(companyId: number, companies: Company[]): string {
    const company = companies.find((c) => c.companyId === companyId);
    return company ? company.companyArName : (this.isRTL ? 'غير محدد' : 'Not specified');
  }

  validateForm(data: CreateBrandData): { isValid: boolean; error?: string } {
    if (!data.brandArName?.trim() || !data.brandEnName?.trim()) {
      return { isValid: false, error: this.isRTL ? 'يرجى ملء جميع الحقول المطلوبة' : 'Please fill all required fields' };
    }
    if (!data.companyId || data.companyId === 0) {
      return { isValid: false, error: this.isRTL ? 'يرجى اختيار الشركة' : 'Please select a company' };
    }
    return { isValid: true };
  }
}
