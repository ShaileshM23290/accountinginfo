'use client';

import React, { useState } from 'react';
import { useLedger } from '@/context/LedgerContext';
import { AccountType, ACCOUNT_NAMES } from '@/types/ledger';
import { PieChart, colorPalettes } from './PieChart';

export const CashFlowView: React.FC = () => {
  const { accounts, getAccountBalance } = useLedger();
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Bank accounts (Cash and Cash Equivalents)
  const bankAccounts: AccountType[] = ['current', 'savings'];
  
  // Expense accounts
  const expenseAccounts: AccountType[] = [
    'miscellaneous-expenses',
    'fuel-expenses',
    'withdrawal-expenses',
    'renting-material',
  ];

  // Labour and salary accounts
  const labourAccounts: AccountType[] = [
    'carpenter',
    'carpenter-plybmaking',
    'fitter',
    'bharai',
    'supervisor-salary',
    'khila',
  ];

  // Party accounts
  const partyAccounts: AccountType[] = ['customer', 'creditors'];

  const filterEntriesByDate = (entries: any[]) => {
    if (!startDate && !endDate) return entries;
    return entries.filter(entry => {
      const entryDate = new Date(entry.date);
      const start = startDate ? new Date(startDate) : new Date('1970-01-01');
      const end = endDate ? new Date(endDate) : new Date('2099-12-31');
      return entryDate >= start && entryDate <= end;
    });
  };

  const calculateCashFlow = (accountTypes: AccountType[]) => {
    let totalInflow = 0;
    let totalOutflow = 0;

    accountTypes.forEach(accountType => {
      const account = accounts[accountType];
      const filteredEntries = filterEntriesByDate(account.entries);
      
      filteredEntries.forEach(entry => {
        totalInflow += entry.debit;
        totalOutflow += entry.credit;
      });
    });

    return { totalInflow, totalOutflow, net: totalInflow - totalOutflow };
  };

  const bankCashFlow = calculateCashFlow(bankAccounts);
  const expenseCashFlow = calculateCashFlow(expenseAccounts);
  const labourCashFlow = calculateCashFlow(labourAccounts);
  const partyCashFlow = calculateCashFlow(partyAccounts);

  // Opening and closing balances for bank accounts
  const openingBankBalance = bankAccounts.reduce((sum, acc) => sum + accounts[acc].openingBalance, 0);
  const closingBankBalance = bankAccounts.reduce((sum, acc) => sum + getAccountBalance(acc), 0);

  // All accounts combined
  const allAccountTypes = Object.keys(ACCOUNT_NAMES) as AccountType[];
  const totalCashFlow = calculateCashFlow(allAccountTypes);

  // Detailed transactions
  const getAllTransactions = () => {
    const transactions: any[] = [];
    allAccountTypes.forEach(accountType => {
      const account = accounts[accountType];
      const filteredEntries = filterEntriesByDate(account.entries);
      filteredEntries.forEach(entry => {
        transactions.push({
          ...entry,
          accountType,
          accountName: ACCOUNT_NAMES[accountType],
        });
      });
    });
    return transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  };

  const allTransactions = getAllTransactions();

  const clearFilter = () => {
    setStartDate('');
    setEndDate('');
  };

  return (
    <div className="cashflow-container">
      <div className="cashflow-header">
        <h2>Cash Flow Statement</h2>
        <div className="date-filter">
          <div className="filter-group">
            <label>From Date:</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className="filter-group">
            <label>To Date:</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
          <button onClick={clearFilter} className="btn-clear-filter">Clear Filter</button>
        </div>
      </div>

      {/* Bank Accounts Summary */}
      <div className="cashflow-section">
        <h3>Cash and Bank Accounts</h3>
        <div className="cashflow-stats">
          <div className="stat-card">
            <div className="stat-label">Opening Balance</div>
            <div className="stat-value">₹ {openingBankBalance.toFixed(2)}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Cash Inflow</div>
            <div className="stat-value inflow">₹ {bankCashFlow.totalInflow.toFixed(2)}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Cash Outflow</div>
            <div className="stat-value outflow">₹ {bankCashFlow.totalOutflow.toFixed(2)}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Closing Balance</div>
            <div className="stat-value">₹ {closingBankBalance.toFixed(2)}</div>
          </div>
        </div>
      </div>

      {/* Cash Flow by Category */}
      <div className="cashflow-table-section">
        <h3>Cash Flow by Category</h3>
        <table className="cashflow-table">
          <thead>
            <tr>
              <th>Category</th>
              <th className="amount-col">Inflow (₹)</th>
              <th className="amount-col">Outflow (₹)</th>
              <th className="amount-col">Net Cash Flow (₹)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Bank Accounts</strong></td>
              <td className="amount-col inflow-text">{bankCashFlow.totalInflow.toFixed(2)}</td>
              <td className="amount-col outflow-text">{bankCashFlow.totalOutflow.toFixed(2)}</td>
              <td className={`amount-col ${bankCashFlow.net >= 0 ? 'balance-positive' : 'balance-negative'}`}>
                {bankCashFlow.net.toFixed(2)}
              </td>
            </tr>
            <tr>
              <td><strong>Expense Accounts</strong></td>
              <td className="amount-col inflow-text">{expenseCashFlow.totalInflow.toFixed(2)}</td>
              <td className="amount-col outflow-text">{expenseCashFlow.totalOutflow.toFixed(2)}</td>
              <td className={`amount-col ${expenseCashFlow.net >= 0 ? 'balance-positive' : 'balance-negative'}`}>
                {expenseCashFlow.net.toFixed(2)}
              </td>
            </tr>
            <tr>
              <td><strong>Labour & Salary</strong></td>
              <td className="amount-col inflow-text">{labourCashFlow.totalInflow.toFixed(2)}</td>
              <td className="amount-col outflow-text">{labourCashFlow.totalOutflow.toFixed(2)}</td>
              <td className={`amount-col ${labourCashFlow.net >= 0 ? 'balance-positive' : 'balance-negative'}`}>
                {labourCashFlow.net.toFixed(2)}
              </td>
            </tr>
            <tr>
              <td><strong>Party Accounts</strong></td>
              <td className="amount-col inflow-text">{partyCashFlow.totalInflow.toFixed(2)}</td>
              <td className="amount-col outflow-text">{partyCashFlow.totalOutflow.toFixed(2)}</td>
              <td className={`amount-col ${partyCashFlow.net >= 0 ? 'balance-positive' : 'balance-negative'}`}>
                {partyCashFlow.net.toFixed(2)}
              </td>
            </tr>
            <tr className="total-row">
              <td><strong>TOTAL</strong></td>
              <td className="amount-col inflow-text"><strong>{totalCashFlow.totalInflow.toFixed(2)}</strong></td>
              <td className="amount-col outflow-text"><strong>{totalCashFlow.totalOutflow.toFixed(2)}</strong></td>
              <td className={`amount-col ${totalCashFlow.net >= 0 ? 'balance-positive' : 'balance-negative'}`}>
                <strong>{totalCashFlow.net.toFixed(2)}</strong>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Detailed Account Breakdown */}
      <div className="cashflow-table-section">
        <h3>Detailed Account Breakdown</h3>
        <table className="cashflow-table">
          <thead>
            <tr>
              <th>Account Name</th>
              <th className="amount-col">Opening Balance (₹)</th>
              <th className="amount-col">Inflow (₹)</th>
              <th className="amount-col">Outflow (₹)</th>
              <th className="amount-col">Closing Balance (₹)</th>
            </tr>
          </thead>
          <tbody>
            {allAccountTypes.map(accountType => {
              const account = accounts[accountType];
              const filteredEntries = filterEntriesByDate(account.entries);
              const inflow = filteredEntries.reduce((sum, entry) => sum + entry.debit, 0);
              const outflow = filteredEntries.reduce((sum, entry) => sum + entry.credit, 0);
              const closingBalance = getAccountBalance(accountType);

              return (
                <tr key={accountType}>
                  <td><strong>{ACCOUNT_NAMES[accountType]}</strong></td>
                  <td className="amount-col">{account.openingBalance.toFixed(2)}</td>
                  <td className="amount-col inflow-text">{inflow.toFixed(2)}</td>
                  <td className="amount-col outflow-text">{outflow.toFixed(2)}</td>
                  <td className={`amount-col ${closingBalance >= 0 ? 'balance-positive' : 'balance-negative'}`}>
                    {closingBalance.toFixed(2)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Recent Transactions */}
      <div className="cashflow-table-section">
        <h3>All Transactions {startDate || endDate ? '(Filtered)' : ''}</h3>
        <table className="cashflow-table transactions-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Account</th>
              <th>Particulars</th>
              <th>Voucher Type</th>
              <th className="amount-col">Debit (₹)</th>
              <th className="amount-col">Credit (₹)</th>
            </tr>
          </thead>
          <tbody>
            {allTransactions.length === 0 ? (
              <tr>
                <td colSpan={6} className="no-data">No transactions found</td>
              </tr>
            ) : (
              allTransactions.slice(0, 100).map(transaction => (
                <tr key={transaction.id}>
                  <td>{new Date(transaction.date).toLocaleDateString('en-IN')}</td>
                  <td className="account-name">{transaction.accountName}</td>
                  <td>{transaction.particulars}</td>
                  <td>{transaction.voucherType}</td>
                  <td className="amount-col inflow-text">{transaction.debit > 0 ? transaction.debit.toFixed(2) : ''}</td>
                  <td className="amount-col outflow-text">{transaction.credit > 0 ? transaction.credit.toFixed(2) : ''}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        {allTransactions.length > 100 && (
          <p className="transaction-note">Showing first 100 transactions. Use date filter to narrow down results.</p>
        )}
      </div>
    </div>
  );
};


