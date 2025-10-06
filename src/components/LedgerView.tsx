'use client';

import React, { useState } from 'react';
import { useLedger } from '@/context/LedgerContext';
import { AccountType, LedgerEntry, ACCOUNT_NAMES } from '@/types/ledger';
import { LedgerReport } from './LedgerReport';

interface LedgerViewProps {
  accountType: AccountType;
  accountName: string;
}

export const LedgerView: React.FC<LedgerViewProps> = ({ accountType, accountName }) => {
  const { accounts, addEntry, addDoubleEntry, deleteEntry, getAccountBalance, setOpeningBalance } = useLedger();
  const account = accounts[accountType];

  const [useDoubleEntry, setUseDoubleEntry] = useState(true);
  const [contraAccountType, setContraAccountType] = useState<AccountType>('miscellaneous-expenses');
  
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    particulars: '',
    voucherType: 'Receipt',
    voucherNo: '',
    debit: 0,
    credit: 0,
  });

  const [showOpeningBalanceEdit, setShowOpeningBalanceEdit] = useState(false);
  const [openingBalanceInput, setOpeningBalanceInput] = useState(account.openingBalance.toString());
  const [showReport, setShowReport] = useState(false);
  
  // Date filter states
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [showDateFilter, setShowDateFilter] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.particulars && (formData.debit > 0 || formData.credit > 0)) {
      if (useDoubleEntry && contraAccountType !== accountType) {
        // Double entry mode
        addDoubleEntry(accountType, contraAccountType, formData);
      } else {
        // Single entry mode
        addEntry(accountType, formData);
      }
      setFormData({
        date: new Date().toISOString().split('T')[0],
        particulars: '',
        voucherType: 'Receipt',
        voucherNo: '',
        debit: 0,
        credit: 0,
      });
    }
  };

  const handleDelete = (entryId: string) => {
    if (confirm('Are you sure you want to delete this entry?')) {
      deleteEntry(accountType, entryId);
    }
  };

  // Filter entries by date
  const filterEntriesByDate = (entries: LedgerEntry[]) => {
    if (!startDate && !endDate) return entries;
    return entries.filter(entry => {
      const entryDate = new Date(entry.date);
      const start = startDate ? new Date(startDate) : new Date('1970-01-01');
      const end = endDate ? new Date(endDate) : new Date('2099-12-31');
      return entryDate >= start && entryDate <= end;
    });
  };

  const filteredEntries = filterEntriesByDate(account.entries);

  const calculateRunningBalance = (index: number, entries: LedgerEntry[]): number => {
    let balance = account.openingBalance;
    for (let i = 0; i <= index; i++) {
      balance += entries[i].debit - entries[i].credit;
    }
    return balance;
  };

  const totalDebit = filteredEntries.reduce((sum, entry) => sum + entry.debit, 0);
  const totalCredit = filteredEntries.reduce((sum, entry) => sum + entry.credit, 0);
  const closingBalance = account.openingBalance + totalDebit - totalCredit;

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

  const handleSaveOpeningBalance = () => {
    const balance = parseFloat(openingBalanceInput) || 0;
    setOpeningBalance(accountType, balance);
    setShowOpeningBalanceEdit(false);
  };

  return (
    <div className="ledger-container">
      <div className="ledger-header">
        <div className="ledger-title-row">
          <h2>{accountName}</h2>
          <div className="header-actions">
            <button onClick={() => setShowDateFilter(!showDateFilter)} className="btn-date-filter">
              📅 {showDateFilter ? 'Hide Filter' : 'Date Filter'}
            </button>
            <button onClick={() => setShowReport(true)} className="btn-view-report">
              📊 View Full Report
            </button>
          </div>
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
            <span>📅 Filtered: {startDate || 'Beginning'} to {endDate || 'Today'}</span>
            <span className="filter-count">({filteredEntries.length} of {account.entries.length} entries)</span>
          </div>
        )}

        <div className="balance-info">
          <div className="opening-balance">
            <strong>Opening Balance:</strong> 
            {showOpeningBalanceEdit ? (
              <span className="opening-balance-edit">
                <input
                  type="number"
                  value={openingBalanceInput}
                  onChange={(e) => setOpeningBalanceInput(e.target.value)}
                  className="opening-balance-input"
                />
                <button onClick={handleSaveOpeningBalance} className="btn-save">Save</button>
                <button onClick={() => {
                  setShowOpeningBalanceEdit(false);
                  setOpeningBalanceInput(account.openingBalance.toString());
                }} className="btn-cancel">Cancel</button>
              </span>
            ) : (
              <span>
                ₹ {account.openingBalance.toFixed(2)}
                <button 
                  onClick={() => setShowOpeningBalanceEdit(true)} 
                  className="btn-edit-small"
                >
                  Edit
                </button>
              </span>
            )}
          </div>
          <div className="closing-balance">
            <strong>Closing Balance:</strong> ₹ {closingBalance.toFixed(2)}
          </div>
        </div>
      </div>

      <div className="entry-form">
        <h3>Add New Entry</h3>
        
        <div className="double-entry-toggle">
          <label className="toggle-label">
            <input
              type="checkbox"
              checked={useDoubleEntry}
              onChange={(e) => setUseDoubleEntry(e.target.checked)}
            />
            <span>Double Entry Mode (Auto-post to contra account)</span>
          </label>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Date</label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Voucher Type</label>
              <select
                value={formData.voucherType}
                onChange={(e) => setFormData({ ...formData, voucherType: e.target.value })}
              >
                <option value="Receipt">Receipt</option>
                <option value="Payment">Payment</option>
                <option value="Journal">Journal</option>
                <option value="Contra">Contra</option>
                <option value="Sales">Sales</option>
                <option value="Purchase">Purchase</option>
              </select>
            </div>
            <div className="form-group">
              <label>Voucher No.</label>
              <input
                type="text"
                value={formData.voucherNo}
                onChange={(e) => setFormData({ ...formData, voucherNo: e.target.value })}
                placeholder="Optional"
              />
            </div>
            {useDoubleEntry && (
              <div className="form-group">
                <label>Contra Account (Auto-post to)</label>
                <select
                  value={contraAccountType}
                  onChange={(e) => setContraAccountType(e.target.value as AccountType)}
                >
                  {Object.entries(ACCOUNT_NAMES).map(([key, name]) => (
                    key !== accountType && (
                      <option key={key} value={key}>
                        {name}
                      </option>
                    )
                  ))}
                </select>
              </div>
            )}
          </div>
          <div className="form-group full-width">
            <label>Particulars</label>
            <input
              type="text"
              value={formData.particulars}
              onChange={(e) => setFormData({ ...formData, particulars: e.target.value })}
              placeholder="Description of transaction"
              required
            />
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label>Debit Amount (₹)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.debit || ''}
                onChange={(e) => setFormData({ ...formData, debit: parseFloat(e.target.value) || 0 })}
              />
            </div>
            <div className="form-group">
              <label>Credit Amount (₹)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.credit || ''}
                onChange={(e) => setFormData({ ...formData, credit: parseFloat(e.target.value) || 0 })}
              />
            </div>
          </div>
          <button type="submit" className="btn-submit">Add Entry</button>
        </form>
      </div>

      <div className="ledger-table-container">
        <table className="ledger-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Particulars</th>
              <th>Voucher Type</th>
              <th>Voucher No.</th>
              <th>Contra Account</th>
              <th className="amount-col">Debit (₹)</th>
              <th className="amount-col">Credit (₹)</th>
              <th className="amount-col">Balance (₹)</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            <tr className="opening-row">
              <td colSpan={5}><strong>Opening Balance</strong></td>
              <td className="amount-col"></td>
              <td className="amount-col"></td>
              <td className="amount-col balance-positive"><strong>{account.openingBalance.toFixed(2)}</strong></td>
              <td></td>
            </tr>
            {filteredEntries.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ textAlign: 'center', padding: '2rem', color: '#888' }}>
                  {startDate || endDate ? 'No transactions found for selected period' : 'No transactions recorded'}
                </td>
              </tr>
            ) : (
              filteredEntries.map((entry, index) => {
                const runningBalance = calculateRunningBalance(index, filteredEntries);
                return (
                  <tr key={entry.id} className={entry.linkedEntryId ? 'linked-entry' : ''}>
                  <td>{new Date(entry.date).toLocaleDateString('en-IN')}</td>
                  <td>{entry.particulars}</td>
                  <td>{entry.voucherType}</td>
                  <td>{entry.voucherNo || '-'}</td>
                  <td className="contra-account">
                    {entry.contraAccount ? (
                      <span className="contra-badge">↔ {ACCOUNT_NAMES[entry.contraAccount]}</span>
                    ) : '-'}
                  </td>
                  <td className="amount-col">{entry.debit > 0 ? entry.debit.toFixed(2) : ''}</td>
                  <td className="amount-col">{entry.credit > 0 ? entry.credit.toFixed(2) : ''}</td>
                  <td className={`amount-col ${runningBalance >= 0 ? 'balance-positive' : 'balance-negative'}`}>
                    {runningBalance.toFixed(2)}
                  </td>
                  <td>
                    <button onClick={() => handleDelete(entry.id)} className="btn-delete">
                      {entry.linkedEntryId ? 'Delete Both' : 'Delete'}
                    </button>
                  </td>
                </tr>
              );
            }))}
            <tr className="total-row">
              <td colSpan={5}><strong>Total</strong></td>
              <td className="amount-col"><strong>{totalDebit.toFixed(2)}</strong></td>
              <td className="amount-col"><strong>{totalCredit.toFixed(2)}</strong></td>
              <td className={`amount-col ${closingBalance >= 0 ? 'balance-positive' : 'balance-negative'}`}>
                <strong>{closingBalance.toFixed(2)}</strong>
              </td>
              <td></td>
            </tr>
          </tbody>
        </table>
      </div>

      {showReport && (
        <LedgerReport 
          accountType={accountType}
          onClose={() => setShowReport(false)}
        />
      )}
    </div>
  );
};

