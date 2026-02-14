export type { GeneralLedger, AccountLedgerReportDto, AccountLookupDto } from '../lib/api';

export interface GeneralLedgerWithBalance extends import('../lib/api').GeneralLedger {
  runningBalance: number;
}
