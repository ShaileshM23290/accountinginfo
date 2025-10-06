'use client';

import React, { useState } from 'react';
import { LedgerView } from '@/components/LedgerView';
import { SummaryView } from '@/components/SummaryView';
import { CashFlowView } from '@/components/CashFlowView';
import { AccountType, ACCOUNT_NAMES } from '@/types/ledger';

export default function Home() {
  const [activeView, setActiveView] = useState<'summary' | 'cashflow' | AccountType>('summary');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const accountTypes = Object.keys(ACCOUNT_NAMES) as AccountType[];

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-content">
          <h1>Account Ledger System</h1>
          <div className="header-subtitle">Professional Accounting Solution</div>
        </div>
      </header>

      <div className="main-layout">
        <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
          <button 
            className="sidebar-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? '◀' : '▶'}
          </button>
          
          {sidebarOpen && (
            <nav className="sidebar-nav">
              <div className="nav-section">
                <h3>Overview</h3>
                <button
                  className={`nav-item ${activeView === 'summary' ? 'active' : ''}`}
                  onClick={() => setActiveView('summary')}
                >
                  <span className="nav-icon">📊</span>
                  <span>Summary</span>
                </button>
                <button
                  className={`nav-item ${activeView === 'cashflow' ? 'active' : ''}`}
                  onClick={() => setActiveView('cashflow')}
                >
                  <span className="nav-icon">💹</span>
                  <span>Cash Flow</span>
                </button>
              </div>

              <div className="nav-section">
                <h3>Bank Accounts</h3>
                <button
                  className={`nav-item ${activeView === 'current' ? 'active' : ''}`}
                  onClick={() => setActiveView('current')}
                >
                  <span className="nav-icon">🏦</span>
                  <span>Current Account</span>
                </button>
                <button
                  className={`nav-item ${activeView === 'savings' ? 'active' : ''}`}
                  onClick={() => setActiveView('savings')}
                >
                  <span className="nav-icon">💰</span>
                  <span>Savings Account</span>
                </button>
              </div>

              <div className="nav-section">
                <h3>Expense Accounts</h3>
                <button
                  className={`nav-item ${activeView === 'miscellaneous-expenses' ? 'active' : ''}`}
                  onClick={() => setActiveView('miscellaneous-expenses')}
                >
                  <span className="nav-icon">📝</span>
                  <span>Miscellaneous Expenses</span>
                </button>
                <button
                  className={`nav-item ${activeView === 'fuel-expenses' ? 'active' : ''}`}
                  onClick={() => setActiveView('fuel-expenses')}
                >
                  <span className="nav-icon">⛽</span>
                  <span>Fuel Expenses</span>
                </button>
                <button
                  className={`nav-item ${activeView === 'withdrawal-expenses' ? 'active' : ''}`}
                  onClick={() => setActiveView('withdrawal-expenses')}
                >
                  <span className="nav-icon">💸</span>
                  <span>Withdrawal Expenses</span>
                </button>
                <button
                  className={`nav-item ${activeView === 'renting-material' ? 'active' : ''}`}
                  onClick={() => setActiveView('renting-material')}
                >
                  <span className="nav-icon">🏗️</span>
                  <span>Renting Material</span>
                </button>
              </div>

              <div className="nav-section">
                <h3>Labour & Salary</h3>
                <button
                  className={`nav-item ${activeView === 'carpenter' ? 'active' : ''}`}
                  onClick={() => setActiveView('carpenter')}
                >
                  <span className="nav-icon">🔨</span>
                  <span>Carpenter</span>
                </button>
                <button
                  className={`nav-item ${activeView === 'carpenter-plybmaking' ? 'active' : ''}`}
                  onClick={() => setActiveView('carpenter-plybmaking')}
                >
                  <span className="nav-icon">🪵</span>
                  <span>Carpenter Plybmaking</span>
                </button>
                <button
                  className={`nav-item ${activeView === 'fitter' ? 'active' : ''}`}
                  onClick={() => setActiveView('fitter')}
                >
                  <span className="nav-icon">🔧</span>
                  <span>Fitter</span>
                </button>
                <button
                  className={`nav-item ${activeView === 'bharai' ? 'active' : ''}`}
                  onClick={() => setActiveView('bharai')}
                >
                  <span className="nav-icon">🚚</span>
                  <span>Bharai</span>
                </button>
                <button
                  className={`nav-item ${activeView === 'supervisor-salary' ? 'active' : ''}`}
                  onClick={() => setActiveView('supervisor-salary')}
                >
                  <span className="nav-icon">👔</span>
                  <span>Supervisor Salary</span>
                </button>
                <button
                  className={`nav-item ${activeView === 'khila' ? 'active' : ''}`}
                  onClick={() => setActiveView('khila')}
                >
                  <span className="nav-icon">👷</span>
                  <span>Khila</span>
                </button>
              </div>

              <div className="nav-section">
                <h3>Parties</h3>
                <button
                  className={`nav-item ${activeView === 'customer' ? 'active' : ''}`}
                  onClick={() => setActiveView('customer')}
                >
                  <span className="nav-icon">👤</span>
                  <span>Customer</span>
                </button>
                <button
                  className={`nav-item ${activeView === 'creditors' ? 'active' : ''}`}
                  onClick={() => setActiveView('creditors')}
                >
                  <span className="nav-icon">📋</span>
                  <span>Creditors</span>
                </button>
              </div>
            </nav>
          )}
        </aside>

        <main className="main-content">
          {activeView === 'summary' ? (
            <SummaryView />
          ) : activeView === 'cashflow' ? (
            <CashFlowView />
          ) : (
            <LedgerView 
              accountType={activeView} 
              accountName={ACCOUNT_NAMES[activeView]} 
            />
          )}
        </main>
      </div>
    </div>
  );
}
