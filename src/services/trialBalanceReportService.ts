import { generalLedgerApi, branchesApi } from '../lib/api';
import type { TrialBalanceDto } from '../types/trialBalanceReport';
import type { Branch } from '../types/branches';

export class TrialBalanceReportService {
  async loadBranches(): Promise<Branch[]> {
    const data = await branchesApi.getAll();
    return data ?? [];
  }

  async getTrialBalance(params: {
    fromDate: string;
    toDate: string;
    branchId?: number;
  }): Promise<TrialBalanceDto[]> {
    return generalLedgerApi.getTrialBalance(params);
  }
}
