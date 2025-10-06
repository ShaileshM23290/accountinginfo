'use client';

import React from 'react';
import { useLedger } from '@/context/LedgerContext';
import { AccountType, ACCOUNT_NAMES } from '@/types/ledger';
import { PieChart, colorPalettes } from './PieChart';

export const SummaryView: React.FC = () => {
  const { accounts } = useLedger();

  const [startDate, setStartDate] = React.useState('');
  const [endDate, setEndDate] = React.useState('');
  const [showDateFilter, setShowDateFilter] = React.useState(false);

  const accountTypes = Object.keys(ACCOUNT_NAMES) as AccountType[];

  // Filter entries by date
  const filterEntriesByDate = (entries: Array<{ date: string; debit: number; credit: number }>) => {
    if (!startDate && !endDate) return entries;
    return entries.filter((entry) => {
      const entryDate = new Date(entry.date);
      const start = startDate ? new Date(startDate) : new Date('1970-01-01');
      const end = endDate ? new Date(endDate) : new Date('2099-12-31');
      return entryDate >= start && entryDate <= end;
    });
  };

  // Quick date filter functions
  const setCurrentMonth = () => {
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    setStartDate(firstDay.toISOString().split('T')[0]);
    setEndDate(lastDay.toISOString().split('T')[0]);
  };

  const setLastMonth = () => {
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastDay = new Date(now.getFullYear(), now.getMonth(), 0);
    setStartDate(firstDay.toISOString().split('T')[0]);
    setEndDate(lastDay.toISOString().split('T')[0]);
  };

  const setCurrentYear = () => {
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), 0, 1);
    const lastDay = new Date(now.getFullYear(), 11, 31);
    setStartDate(firstDay.toISOString().split('T')[0]);
    setEndDate(lastDay.toISOString().split('T')[0]);
  };

  const clearDateFilter = () => {
    setStartDate('');
    setEndDate('');
  };

  const summaryData = accountTypes.map((accountType) => {
    const account = accounts[accountType];
    const filteredEntries = filterEntriesByDate(account.entries);
    const totalDebit = filteredEntries.reduce((sum, entry) => sum + entry.debit, 0);
    const totalCredit = filteredEntries.reduce((sum, entry) => sum + entry.credit, 0);
    const closingBalance = account.openingBalance + totalDebit - totalCredit;

    return {
      accountType,
      name: account.name,
      openingBalance: account.openingBalance,
      totalDebit,
      totalCredit,
      closingBalance,
      transactionCount: filteredEntries.length,
      allTransactionCount: account.entries.length,
    };
  });

  const grandTotalDebit = summaryData.reduce((sum, acc) => sum + acc.totalDebit, 0);
  const grandTotalCredit = summaryData.reduce((sum, acc) => sum + acc.totalCredit, 0);
  const grandTotalOpening = summaryData.reduce((sum, acc) => sum + acc.openingBalance, 0);
  const grandTotalClosing = summaryData.reduce((sum, acc) => sum + acc.closingBalance, 0);

  // Prepare pie chart data for accounts with positive balances
  const accountBalanceData = summaryData
    .filter(acc => acc.closingBalance > 0)
    .map((acc, index) => ({
      label: acc.name,
      value: acc.closingBalance,
      color: colorPalettes.professional[index % colorPalettes.professional.length],
    }));

  // Prepare pie chart for total debits by account
  const accountDebitData = summaryData
    .filter(acc => acc.totalDebit > 0)
    .map((acc, index) => ({
      label: acc.name,
      value: acc.totalDebit,
      color: colorPalettes.income[index % colorPalettes.income.length],
    }));

  // Prepare pie chart for total credits by account
  const accountCreditData = summaryData
    .filter(acc => acc.totalCredit > 0)
    .map((acc, index) => ({
      label: acc.name,
      value: acc.totalCredit,
      color: colorPalettes.expenses[index % colorPalettes.expenses.length],
    }));

  return (
    <div className="summary-container">
      <div className="summary-header">
        <div className="summary-title-row">
          <h2>Account Summary</h2>
          <button onClick={() => setShowDateFilter(!showDateFilter)} className="btn-date-filter">
            📅 {showDateFilter ? 'Hide Filter' : 'Date Filter'}
          </button>
        </div>

        {showDateFilter && (
          <div className="date-filter-panel">
            <div className="date-filter-inputs">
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
              <button onClick={clearDateFilter} className="btn-clear-filter">
                Clear
              </button>
            </div>
            <div className="quick-filters">
              <span className="quick-filter-label">Quick Select:</span>
              <button onClick={setCurrentMonth} className="btn-quick-filter">
                This Month
              </button>
              <button onClick={setLastMonth} className="btn-quick-filter">
                Last Month
              </button>
              <button onClick={setCurrentYear} className="btn-quick-filter">
                This Year
              </button>
            </div>
          </div>
        )}

        {(startDate || endDate) && (
          <div className="active-filter-banner">
            <span>📅 Showing data for: {startDate || 'Beginning'} to {endDate || 'Today'}</span>
          </div>
        )}
        <div className="summary-stats">
          <div className="stat-card">
            <div className="stat-label">Total Opening Balance</div>
            <div className="stat-value">₹ {grandTotalOpening.toFixed(2)}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Debits</div>
            <div className="stat-value debit">₹ {grandTotalDebit.toFixed(2)}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Credits</div>
            <div className="stat-value credit">₹ {grandTotalCredit.toFixed(2)}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Closing Balance</div>
            <div className="stat-value">₹ {grandTotalClosing.toFixed(2)}</div>
          </div>
        </div>
      </div>

      <div className="summary-table-container">
        <table className="summary-table">
          <thead>
            <tr>
              <th>Account Name</th>
              <th className="amount-col">Opening Balance (₹)</th>
              <th className="amount-col">Total Debit (₹)</th>
              <th className="amount-col">Total Credit (₹)</th>
              <th className="amount-col">Closing Balance (₹)</th>
              <th>Transactions</th>
            </tr>
          </thead>
          <tbody>
            {summaryData.map((acc) => (
              <tr key={acc.accountType}>
                <td><strong>{acc.name}</strong></td>
                <td className="amount-col">{acc.openingBalance.toFixed(2)}</td>
                <td className="amount-col debit-text">{acc.totalDebit.toFixed(2)}</td>
                <td className="amount-col credit-text">{acc.totalCredit.toFixed(2)}</td>
                <td className={`amount-col ${acc.closingBalance >= 0 ? 'balance-positive' : 'balance-negative'}`}>
                  {acc.closingBalance.toFixed(2)}
                </td>
                <td className="center">{acc.transactionCount}</td>
              </tr>
            ))}
            <tr className="grand-total-row">
              <td><strong>GRAND TOTAL</strong></td>
              <td className="amount-col"><strong>{grandTotalOpening.toFixed(2)}</strong></td>
              <td className="amount-col debit-text"><strong>{grandTotalDebit.toFixed(2)}</strong></td>
              <td className="amount-col credit-text"><strong>{grandTotalCredit.toFixed(2)}</strong></td>
              <td className={`amount-col ${grandTotalClosing >= 0 ? 'balance-positive' : 'balance-negative'}`}>
                <strong>{grandTotalClosing.toFixed(2)}</strong>
              </td>
              <td className="center"><strong>{summaryData.reduce((sum, acc) => sum + acc.transactionCount, 0)}</strong></td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Visual Analytics */}
      <div className="summary-charts-section">
        <h3>Visual Account Analysis</h3>
        <div className="charts-grid">
          {accountBalanceData.length > 0 && (
            <PieChart 
              data={accountBalanceData}
              title="Account Balances Distribution"
              size={300}
              showLegend={true}
              showValues={true}
            />
          )}
          {accountDebitData.length > 0 && (
            <PieChart 
              data={accountDebitData}
              title="Total Debits by Account"
              size={300}
              showLegend={true}
              showValues={true}
            />
          )}
          {accountCreditData.length > 0 && (
            <PieChart 
              data={accountCreditData}
              title="Total Credits by Account"
              size={300}
              showLegend={true}
              showValues={true}
            />
          )}
        </div>
      </div>
    </div>
  );
};

