'use client';

import React, { useRef } from 'react';
import { useLedger } from '@/context/LedgerContext';
import { AccountType, ACCOUNT_NAMES } from '@/types/ledger';
import { PieChart, colorPalettes } from './PieChart';

interface LedgerReportProps {
  accountType: AccountType;
  onClose: () => void;
}

export const LedgerReport: React.FC<LedgerReportProps> = ({ accountType, onClose }) => {
  const { accounts, getAccountBalance } = useLedger();
  const account = accounts[accountType];
  const printRef = useRef<HTMLDivElement>(null);

  const calculateRunningBalance = (index: number): number => {
    let balance = account.openingBalance;
    for (let i = 0; i <= index; i++) {
      balance += account.entries[i].debit - account.entries[i].credit;
    }
    return balance;
  };

  const totalDebit = account.entries.reduce((sum, entry) => sum + entry.debit, 0);
  const totalCredit = account.entries.reduce((sum, entry) => sum + entry.credit, 0);
  const closingBalance = getAccountBalance(accountType);
  const netMovement = totalDebit - totalCredit;

  // Prepare pie chart data - Debit vs Credit
  const debitCreditData = [
    { label: 'Total Debit (Inflow)', value: totalDebit, color: '#10b981' },
    { label: 'Total Credit (Outflow)', value: totalCredit, color: '#ef4444' },
  ];

  // Prepare pie chart data - Transactions by type
  const voucherTypeMap = new Map<string, number>();
  account.entries.forEach(entry => {
    const amount = entry.debit + entry.credit;
    voucherTypeMap.set(
      entry.voucherType, 
      (voucherTypeMap.get(entry.voucherType) || 0) + amount
    );
  });
  
  const voucherTypeData = Array.from(voucherTypeMap.entries()).map(([type, value], index) => ({
    label: type,
    value,
    color: colorPalettes.default[index % colorPalettes.default.length],
  }));

  // Prepare pie chart data - Transactions by contra account
  const contraAccountMap = new Map<string, number>();
  account.entries.forEach(entry => {
    if (entry.contraAccount) {
      const amount = entry.debit + entry.credit;
      const accountName = ACCOUNT_NAMES[entry.contraAccount];
      contraAccountMap.set(
        accountName,
        (contraAccountMap.get(accountName) || 0) + amount
      );
    }
  });

  const contraAccountData = Array.from(contraAccountMap.entries()).map(([name, value], index) => ({
    label: name,
    value,
    color: colorPalettes.professional[index % colorPalettes.professional.length],
  }));

  const handlePrint = () => {
    const printContent = printRef.current;
    if (!printContent) return;

    const originalContents = document.body.innerHTML;
    const printWindow = window.open('', '', 'width=800,height=600');
    
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>${account.name} - Ledger Report</title>
            <style>
              * { margin: 0; padding: 0; box-sizing: border-box; }
              body { 
                font-family: Arial, sans-serif; 
                padding: 20px;
                font-size: 12pt;
              }
              .report-header {
                text-align: center;
                margin-bottom: 30px;
                border-bottom: 3px solid #1e3a8a;
                padding-bottom: 20px;
              }
              .report-title {
                font-size: 24pt;
                font-weight: bold;
                color: #1e3a8a;
                margin-bottom: 10px;
              }
              .report-subtitle {
                font-size: 16pt;
                color: #666;
                margin-bottom: 5px;
              }
              .report-date {
                font-size: 11pt;
                color: #888;
              }
              .summary-boxes {
                display: grid;
                grid-template-columns: repeat(4, 1fr);
                gap: 15px;
                margin-bottom: 30px;
              }
              .summary-box {
                border: 2px solid #e5e7eb;
                padding: 15px;
                border-radius: 8px;
                background: #f9fafb;
              }
              .summary-label {
                font-size: 10pt;
                color: #666;
                text-transform: uppercase;
                margin-bottom: 5px;
              }
              .summary-value {
                font-size: 16pt;
                font-weight: bold;
                color: #1e3a8a;
              }
              .summary-value.credit { color: #dc2626; }
              .summary-value.debit { color: #10b981; }
              table {
                width: 100%;
                border-collapse: collapse;
                margin-bottom: 20px;
              }
              th {
                background: #1e3a8a;
                color: white;
                padding: 12px 8px;
                text-align: left;
                font-size: 11pt;
                border: 1px solid #1e3a8a;
              }
              th.amount-col { text-align: right; }
              td {
                padding: 10px 8px;
                border: 1px solid #ddd;
                font-size: 10pt;
              }
              td.amount-col {
                text-align: right;
                font-family: 'Courier New', monospace;
              }
              tr.opening-row {
                background: #fef3c7;
                font-weight: bold;
              }
              tr.total-row {
                background: #e5e7eb;
                font-weight: bold;
                border-top: 3px solid #1e3a8a;
              }
              tr:nth-child(even) {
                background: #f9fafb;
              }
              .balance-positive { color: #10b981; font-weight: bold; }
              .balance-negative { color: #dc2626; font-weight: bold; }
              .contra-badge {
                background: #3b82f6;
                color: white;
                padding: 3px 8px;
                border-radius: 4px;
                font-size: 9pt;
                display: inline-block;
              }
              .report-footer {
                margin-top: 40px;
                padding-top: 20px;
                border-top: 2px solid #e5e7eb;
                text-align: center;
                color: #666;
                font-size: 10pt;
              }
              .statistics {
                margin-top: 30px;
                padding: 20px;
                background: #f0f9ff;
                border-left: 4px solid #3b82f6;
                border-radius: 4px;
              }
              .statistics h3 {
                color: #1e3a8a;
                margin-bottom: 15px;
                font-size: 14pt;
              }
              .stat-grid {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 15px;
              }
              .stat-item {
                display: flex;
                justify-content: space-between;
                padding: 8px;
                background: white;
                border-radius: 4px;
              }
              .stat-label {
                color: #666;
                font-size: 10pt;
              }
              .stat-value {
                font-weight: bold;
                color: #1e3a8a;
                font-size: 11pt;
              }
              @media print {
                body { padding: 10px; }
                .summary-boxes { page-break-inside: avoid; }
                table { page-break-inside: auto; }
                tr { page-break-inside: avoid; page-break-after: auto; }
                thead { display: table-header-group; }
                tfoot { display: table-footer-group; }
              }
            </style>
          </head>
          <body>
            ${printContent.innerHTML}
          </body>
        </html>
      `);
      printWindow.document.close();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 250);
    }
  };

  const handleExportCSV = () => {
    const csvRows = [];
    
    // Header
    csvRows.push(['Ledger Report']);
    csvRows.push([account.name]);
    csvRows.push([`Generated on: ${new Date().toLocaleDateString('en-IN')}`]);
    csvRows.push([]);
    
    // Summary
    csvRows.push(['Summary']);
    csvRows.push(['Opening Balance', account.openingBalance.toFixed(2)]);
    csvRows.push(['Total Debit', totalDebit.toFixed(2)]);
    csvRows.push(['Total Credit', totalCredit.toFixed(2)]);
    csvRows.push(['Net Movement', netMovement.toFixed(2)]);
    csvRows.push(['Closing Balance', closingBalance.toFixed(2)]);
    csvRows.push([]);
    
    // Table headers
    csvRows.push(['Date', 'Particulars', 'Voucher Type', 'Voucher No.', 'Contra Account', 'Debit (₹)', 'Credit (₹)', 'Balance (₹)']);
    
    // Opening balance row
    csvRows.push(['', 'Opening Balance', '', '', '', '', '', account.openingBalance.toFixed(2)]);
    
    // Entries
    account.entries.forEach((entry, index) => {
      const runningBalance = calculateRunningBalance(index);
      csvRows.push([
        new Date(entry.date).toLocaleDateString('en-IN'),
        entry.particulars,
        entry.voucherType,
        entry.voucherNo || '',
        entry.contraAccount ? ACCOUNT_NAMES[entry.contraAccount] : '',
        entry.debit > 0 ? entry.debit.toFixed(2) : '',
        entry.credit > 0 ? entry.credit.toFixed(2) : '',
        runningBalance.toFixed(2)
      ]);
    });
    
    // Total row
    csvRows.push(['', 'Total', '', '', '', totalDebit.toFixed(2), totalCredit.toFixed(2), closingBalance.toFixed(2)]);
    
    const csvContent = csvRows.map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${account.name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="report-overlay">
      <div className="report-modal">
        <div className="report-actions">
          <h2>Full Ledger Report</h2>
          <div className="action-buttons">
            <button onClick={handlePrint} className="btn-print">
              🖨️ Print Report
            </button>
            <button onClick={handleExportCSV} className="btn-export">
              📊 Export CSV
            </button>
            <button onClick={onClose} className="btn-close-report">
              ✕ Close
            </button>
          </div>
        </div>

        <div ref={printRef} className="report-content">
          <div className="report-header">
            <div className="report-title">{account.name}</div>
            <div className="report-subtitle">Complete Ledger Report</div>
            <div className="report-date">
              Generated on: {new Date().toLocaleDateString('en-IN', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </div>
          </div>

          <div className="summary-boxes">
            <div className="summary-box">
              <div className="summary-label">Opening Balance</div>
              <div className="summary-value">₹ {account.openingBalance.toFixed(2)}</div>
            </div>
            <div className="summary-box">
              <div className="summary-label">Total Debit</div>
              <div className="summary-value debit">₹ {totalDebit.toFixed(2)}</div>
            </div>
            <div className="summary-box">
              <div className="summary-label">Total Credit</div>
              <div className="summary-value credit">₹ {totalCredit.toFixed(2)}</div>
            </div>
            <div className="summary-box">
              <div className="summary-label">Closing Balance</div>
              <div className={`summary-value ${closingBalance >= 0 ? 'debit' : 'credit'}`}>
                ₹ {closingBalance.toFixed(2)}
              </div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th style={{ width: '10%' }}>Date</th>
                <th style={{ width: '25%' }}>Particulars</th>
                <th style={{ width: '12%' }}>Voucher Type</th>
                <th style={{ width: '10%' }}>Voucher No.</th>
                <th style={{ width: '15%' }}>Contra Account</th>
                <th className="amount-col" style={{ width: '10%' }}>Debit (₹)</th>
                <th className="amount-col" style={{ width: '10%' }}>Credit (₹)</th>
                <th className="amount-col" style={{ width: '8%' }}>Balance (₹)</th>
              </tr>
            </thead>
            <tbody>
              <tr className="opening-row">
                <td colSpan={5}><strong>Opening Balance</strong></td>
                <td className="amount-col"></td>
                <td className="amount-col"></td>
                <td className="amount-col balance-positive">
                  <strong>{account.openingBalance.toFixed(2)}</strong>
                </td>
              </tr>
              {account.entries.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '30px', color: '#888' }}>
                    No transactions recorded
                  </td>
                </tr>
              ) : (
                account.entries.map((entry, index) => {
                  const runningBalance = calculateRunningBalance(index);
                  return (
                    <tr key={entry.id}>
                      <td>{new Date(entry.date).toLocaleDateString('en-IN')}</td>
                      <td>{entry.particulars}</td>
                      <td>{entry.voucherType}</td>
                      <td>{entry.voucherNo || '-'}</td>
                      <td>
                        {entry.contraAccount ? (
                          <span className="contra-badge">
                            ↔ {ACCOUNT_NAMES[entry.contraAccount]}
                          </span>
                        ) : '-'}
                      </td>
                      <td className="amount-col">
                        {entry.debit > 0 ? entry.debit.toFixed(2) : ''}
                      </td>
                      <td className="amount-col">
                        {entry.credit > 0 ? entry.credit.toFixed(2) : ''}
                      </td>
                      <td className={`amount-col ${runningBalance >= 0 ? 'balance-positive' : 'balance-negative'}`}>
                        {runningBalance.toFixed(2)}
                      </td>
                    </tr>
                  );
                })
              )}
              <tr className="total-row">
                <td colSpan={5}><strong>TOTAL</strong></td>
                <td className="amount-col"><strong>{totalDebit.toFixed(2)}</strong></td>
                <td className="amount-col"><strong>{totalCredit.toFixed(2)}</strong></td>
                <td className={`amount-col ${closingBalance >= 0 ? 'balance-positive' : 'balance-negative'}`}>
                  <strong>{closingBalance.toFixed(2)}</strong>
                </td>
              </tr>
            </tbody>
          </table>

          {/* Visual Analytics Section */}
          <div className="charts-section">
            <h3 style={{ 
              fontSize: '18pt', 
              color: '#1e3a8a', 
              marginBottom: '20px',
              borderBottom: '2px solid #e5e7eb',
              paddingBottom: '10px'
            }}>
              Visual Analytics
            </h3>
            
            <div className="charts-grid">
              <PieChart 
                data={debitCreditData}
                title="Debit vs Credit Analysis"
                size={280}
                showLegend={true}
                showValues={true}
              />
              
              {voucherTypeData.length > 0 && (
                <PieChart 
                  data={voucherTypeData}
                  title="Transactions by Voucher Type"
                  size={280}
                  showLegend={true}
                  showValues={true}
                />
              )}

              {contraAccountData.length > 0 && (
                <PieChart 
                  data={contraAccountData}
                  title="Transactions by Contra Account"
                  size={280}
                  showLegend={true}
                  showValues={true}
                />
              )}
            </div>
          </div>

          <div className="statistics">
            <h3>Transaction Statistics</h3>
            <div className="stat-grid">
              <div className="stat-item">
                <span className="stat-label">Total Transactions:</span>
                <span className="stat-value">{account.entries.length}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Net Movement:</span>
                <span className={`stat-value ${netMovement >= 0 ? 'balance-positive' : 'balance-negative'}`}>
                  ₹ {netMovement.toFixed(2)}
                </span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Average Debit:</span>
                <span className="stat-value">
                  ₹ {account.entries.length > 0 ? (totalDebit / account.entries.length).toFixed(2) : '0.00'}
                </span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Average Credit:</span>
                <span className="stat-value">
                  ₹ {account.entries.length > 0 ? (totalCredit / account.entries.length).toFixed(2) : '0.00'}
                </span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Period:</span>
                <span className="stat-value">
                  {account.entries.length > 0 
                    ? `${new Date(Math.min(...account.entries.map(e => new Date(e.date).getTime()))).toLocaleDateString('en-IN')} to ${new Date(Math.max(...account.entries.map(e => new Date(e.date).getTime()))).toLocaleDateString('en-IN')}`
                    : 'No data'}
                </span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Linked Entries:</span>
                <span className="stat-value">
                  {account.entries.filter(e => e.linkedEntryId).length}
                </span>
              </div>
            </div>
          </div>

          <div className="report-footer">
            <p><strong>Anaira Enterprises</strong></p>
            <p>Account Ledger System - Professional Edition</p>
            <p>This is a system-generated report | {new Date().toLocaleString('en-IN')}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

