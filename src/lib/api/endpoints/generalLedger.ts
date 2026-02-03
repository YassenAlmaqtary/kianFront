/**
 * API دفتر الأستاذ العام وميزان المراجعة - GET /GeneralLedger
 */
import { apiRequest } from '../client';

export interface GeneralLedger {
  ledgerID: number;
  entryID: number;
  accId: number;
  accCode?: string;
  debit?: number;
  credit?: number;
  balance?: number;
  transactionDate: string;
  description?: string;
  branchID: number;
  costCenterID?: number;
  userID?: number;
  referenceNo?: string;
  currencyID?: number;
  amountInCurrency?: number;
  exchangeRate?: number;
  accName?: string;
  accName_2?: string;
}

export interface AccountLedgerReportDto {
  accId: number;
  accCode: string;
  accName: string;
  openingBalance: number;
  transactions: GeneralLedger[];
  netBalance: number;
}

export interface TrialBalanceDto {
  accCode: number;
  accName: string;
  accName2?: string;
  openingBalance: number;
  totalDebit: number;
  totalCredit: number;
  netBalance: number;
  branchId?: number;
}

export const generalLedgerApi = {
  getLedger: async (params: {
    accId: number;
    fromDate: string;
    toDate: string;
    branchId?: number;
    costCenterId?: number;
  }): Promise<AccountLedgerReportDto> => {
    const query = new URLSearchParams({
      accId: params.accId.toString(),
      fromDate: params.fromDate,
      toDate: params.toDate,
    });
    if (params.branchId) query.append('branchId', params.branchId.toString());
    if (params.costCenterId) query.append('costCenterId', params.costCenterId.toString());
    return apiRequest<AccountLedgerReportDto>(`/GeneralLedger/ledger?${query.toString()}`);
  },
  getTrialBalance: async (params: {
    fromDate: string;
    toDate: string;
    branchId?: number;
  }): Promise<TrialBalanceDto[]> => {
    const query = new URLSearchParams({ fromDate: params.fromDate, toDate: params.toDate });
    if (params.branchId) query.append('branchId', params.branchId.toString());
    return apiRequest<TrialBalanceDto[]>(`/GeneralLedger/trial-balance?${query.toString()}`);
  },
};
