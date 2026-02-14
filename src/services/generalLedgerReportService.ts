import { generalLedgerApi, lookupsApi, branchesApi, costCentersApi } from '../lib/api';
import type { AccountLookupDto } from '../types/generalLedgerReport';
import type { Branch } from '../types/branches';
import type { CostCenter } from '../types/costCenters';
import type { AccountLedgerReportDto } from '../lib/api';

export interface GeneralLedgerReportLookups {
  accounts: AccountLookupDto[];
  branches: Branch[];
  costCenters: CostCenter[];
}

export class GeneralLedgerReportService {
  async loadLookups(): Promise<GeneralLedgerReportLookups> {
    const [accounts, branches, costCenters] = await Promise.all([
      lookupsApi.getAccounts(),
      branchesApi.getAll(),
      costCentersApi.getAll(),
    ]);
    return { accounts: accounts ?? [], branches: branches ?? [], costCenters: costCenters ?? [] };
  }

  async getLedger(params: {
    accId: number;
    fromDate: string;
    toDate: string;
    branchId?: number;
    costCenterId?: number;
  }): Promise<AccountLedgerReportDto> {
    return generalLedgerApi.getLedger(params);
  }
}
