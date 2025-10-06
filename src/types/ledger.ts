export interface LedgerEntry {
  id: string;
  date: string;
  particulars: string;
  voucherType: string;
  voucherNo: string;
  debit: number;
  credit: number;
  linkedEntryId?: string; // For double-entry linking
  contraAccount?: AccountType; // The opposite account
}

export interface LedgerAccount {
  name: string;
  entries: LedgerEntry[];
  openingBalance: number;
}

export type AccountType = 
  | 'current'
  | 'savings'
  | 'miscellaneous-expenses'
  | 'fuel-expenses'
  | 'withdrawal-expenses'
  | 'customer'
  | 'carpenter'
  | 'carpenter-plybmaking'
  | 'fitter'
  | 'bharai'
  | 'supervisor-salary'
  | 'renting-material'
  | 'khila'
  | 'creditors';

export const ACCOUNT_NAMES: Record<AccountType, string> = {
  'current': 'Current Account',
  'savings': 'Savings Account',
  'miscellaneous-expenses': 'Miscellaneous Expenses',
  'fuel-expenses': 'Fuel Expenses',
  'withdrawal-expenses': 'Withdrawal Expenses',
  'customer': 'Customer Ledger',
  'carpenter': 'Carpenter Ledger',
  'carpenter-plybmaking': 'Carpenter Plybmaking Ledger',
  'fitter': 'Fitter Ledger',
  'bharai': 'Bharai Ledger',
  'supervisor-salary': 'Supervisor Salary Ledger',
  'renting-material': 'Renting Material Ledger',
  'khila': 'Khila Ledger',
  'creditors': 'Creditors Ledger',
};

