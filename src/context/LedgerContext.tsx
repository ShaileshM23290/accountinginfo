'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { LedgerEntry, LedgerAccount, AccountType, ACCOUNT_NAMES } from '@/types/ledger';

interface LedgerContextType {
  accounts: Record<AccountType, LedgerAccount>;
  addEntry: (accountType: AccountType, entry: Omit<LedgerEntry, 'id'>) => void;
  addDoubleEntry: (primaryAccount: AccountType, contraAccount: AccountType, entry: Omit<LedgerEntry, 'id' | 'linkedEntryId' | 'contraAccount'>) => void;
  deleteEntry: (accountType: AccountType, entryId: string) => void;
  updateEntry: (accountType: AccountType, entryId: string, entry: Omit<LedgerEntry, 'id'>) => void;
  getAccountBalance: (accountType: AccountType) => number;
  setOpeningBalance: (accountType: AccountType, balance: number) => void;
}

const LedgerContext = createContext<LedgerContextType | undefined>(undefined);

export const useLedger = () => {
  const context = useContext(LedgerContext);
  if (!context) {
    throw new Error('useLedger must be used within a LedgerProvider');
  }
  return context;
};

const initializeAccounts = (): Record<AccountType, LedgerAccount> => {
  const accounts: Partial<Record<AccountType, LedgerAccount>> = {};
  
  (Object.keys(ACCOUNT_NAMES) as AccountType[]).forEach((key) => {
    accounts[key] = {
      name: ACCOUNT_NAMES[key],
      entries: [],
      openingBalance: 0,
    };
  });
  
  return accounts as Record<AccountType, LedgerAccount>;
};

export const LedgerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [accounts, setAccounts] = useState<Record<AccountType, LedgerAccount>>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('ledger-accounts');
      if (saved) {
        return JSON.parse(saved);
      }
    }
    return initializeAccounts();
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('ledger-accounts', JSON.stringify(accounts));
    }
  }, [accounts]);

  const addEntry = (accountType: AccountType, entry: Omit<LedgerEntry, 'id'>) => {
    setAccounts((prev) => ({
      ...prev,
      [accountType]: {
        ...prev[accountType],
        entries: [
          ...prev[accountType].entries,
          { ...entry, id: Date.now().toString() },
        ],
      },
    }));
  };

  const addDoubleEntry = (primaryAccount: AccountType, contraAccount: AccountType, entry: Omit<LedgerEntry, 'id' | 'linkedEntryId' | 'contraAccount'>) => {
    const primaryId = `${Date.now()}-primary`;
    const contraId = `${Date.now()}-contra`;

    // Create primary entry (debit in primary account)
    const primaryEntry: LedgerEntry = {
      ...entry,
      id: primaryId,
      linkedEntryId: contraId,
      contraAccount: contraAccount,
    };

    // Create contra entry (credit in contra account)
    const contraEntry: LedgerEntry = {
      id: contraId,
      date: entry.date,
      particulars: entry.particulars,
      voucherType: entry.voucherType,
      voucherNo: entry.voucherNo,
      debit: entry.credit, // Reverse: primary credit becomes contra debit
      credit: entry.debit, // Reverse: primary debit becomes contra credit
      linkedEntryId: primaryId,
      contraAccount: primaryAccount,
    };

    setAccounts((prev) => ({
      ...prev,
      [primaryAccount]: {
        ...prev[primaryAccount],
        entries: [...prev[primaryAccount].entries, primaryEntry],
      },
      [contraAccount]: {
        ...prev[contraAccount],
        entries: [...prev[contraAccount].entries, contraEntry],
      },
    }));
  };

  const deleteEntry = (accountType: AccountType, entryId: string) => {
    setAccounts((prev) => {
      const entry = prev[accountType].entries.find((e) => e.id === entryId);
      
      // If this entry has a linked entry, delete both
      if (entry?.linkedEntryId && entry?.contraAccount) {
        return {
          ...prev,
          [accountType]: {
            ...prev[accountType],
            entries: prev[accountType].entries.filter((e) => e.id !== entryId),
          },
          [entry.contraAccount]: {
            ...prev[entry.contraAccount],
            entries: prev[entry.contraAccount].entries.filter((e) => e.id !== entry.linkedEntryId),
          },
        };
      }

      // Normal single entry deletion
      return {
        ...prev,
        [accountType]: {
          ...prev[accountType],
          entries: prev[accountType].entries.filter((e) => e.id !== entryId),
        },
      };
    });
  };

  const updateEntry = (accountType: AccountType, entryId: string, entry: Omit<LedgerEntry, 'id'>) => {
    setAccounts((prev) => ({
      ...prev,
      [accountType]: {
        ...prev[accountType],
        entries: prev[accountType].entries.map((e) =>
          e.id === entryId ? { ...entry, id: entryId } : e
        ),
      },
    }));
  };

  const getAccountBalance = (accountType: AccountType): number => {
    const account = accounts[accountType];
    const totalDebit = account.entries.reduce((sum, entry) => sum + entry.debit, 0);
    const totalCredit = account.entries.reduce((sum, entry) => sum + entry.credit, 0);
    return account.openingBalance + totalDebit - totalCredit;
  };

  const setOpeningBalance = (accountType: AccountType, balance: number) => {
    setAccounts((prev) => ({
      ...prev,
      [accountType]: {
        ...prev[accountType],
        openingBalance: balance,
      },
    }));
  };

  return (
    <LedgerContext.Provider
      value={{
        accounts,
        addEntry,
        addDoubleEntry,
        deleteEntry,
        updateEntry,
        getAccountBalance,
        setOpeningBalance,
      }}
    >
      {children}
    </LedgerContext.Provider>
  );
};

