# Account Ledger System

A professional accounting ledger application built with Next.js, inspired by Tally. This application allows you to manage multiple ledger accounts with debit and credit entries, and provides a comprehensive summary view.

## Features

### 📊 Account Types

The application includes 14 different ledger accounts:

#### Bank Accounts
- **Current Account** - For current banking transactions
- **Savings Account** - For savings account management

#### Expense Accounts
- **Miscellaneous Expenses** - General miscellaneous expenses
- **Fuel Expenses** - Fuel and vehicle-related expenses
- **Withdrawal Expenses** - Cash withdrawal tracking
- **Renting Material** - Material rental expenses

#### Labour & Salary Accounts
- **Carpenter Ledger** - Carpenter labour payments
- **Carpenter Plybmaking Ledger** - Specialized plybmaking carpenter payments
- **Fitter Ledger** - Fitter labour payments
- **Bharai Ledger** - Bharai (loading) labour payments
- **Supervisor Salary Ledger** - Supervisor salary tracking
- **Khila Ledger** - Khila labour payments

#### Party Accounts
- **Customer Ledger** - Customer transactions
- **Creditors Ledger** - Creditor transactions

### ✨ Key Features

1. **Automatic Double Entry Bookkeeping**
   - ✅ **One-click double entry**: Enter once in Current/Savings account, automatically posts to expense account
   - Select contra account from dropdown
   - Linked entries shown with badges
   - Delete both entries with one click
   - Can toggle between single and double entry mode
   - Add debit and credit entries for each account
   - Automatic running balance calculation
   - Opening balance configuration

2. **Transaction Management**
   - Date-based entry tracking
   - Voucher type categorization (Receipt, Payment, Journal, Contra, Sales, Purchase)
   - Voucher number tracking
   - Detailed particulars/descriptions
   - Visual indicators for linked transactions
   - Contra account display in ledger view

3. **Cash Flow Statement**
   - Complete cash flow analysis
   - Date range filtering
   - Cash and bank account summary
   - Category-wise breakdown (Bank, Expenses, Labour, Parties)
   - Detailed account-level analysis
   - All transactions view with filtering
   - Opening and closing balances
   - Inflow vs Outflow tracking

4. **Summary Dashboard**
   - View all accounts at a glance
   - Total debit and credit calculations
   - Opening and closing balance for each account
   - Grand total calculations
   - Transaction count per account

5. **Professional UI**
   - Tally-inspired design
   - Organized sidebar navigation with icons
   - Color-coded balances (positive in green, negative in red)
   - Responsive design for mobile and desktop
   - Print-friendly layout

6. **Data Persistence**
   - All data stored in browser's localStorage
   - Data persists across browser sessions
   - No backend required

## Getting Started

### Prerequisites

- Node.js 18.x or higher
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

### Build for Production

```bash
npm run build
npm start
```

## How to Use

### Adding Entries (Double-Entry Mode)

**This is the recommended way for most transactions:**

1. **Select Bank Account**: Click on Current Account or Savings Account from the sidebar
2. **Enable Double Entry**: Make sure "Double Entry Mode" checkbox is checked (enabled by default)
3. **Select Contra Account**: Choose the expense/income account from the dropdown (e.g., Fuel Expenses, Carpenter Ledger)
4. **Fill the Entry Form**:
   - **Date**: Transaction date (defaults to today)
   - **Voucher Type**: Select from Receipt, Payment, Journal, Contra, Sales, or Purchase
   - **Voucher No.**: Optional reference number
   - **Particulars**: Description (e.g., "Fuel for truck")
   - **Debit Amount**: Money coming into this account
   - **Credit Amount**: Money going out of this account
5. **Click "Add Entry"**: 
   - Entry will be added to your bank account
   - **Automatically** creates corresponding entry in the selected expense account
   - Both entries are linked (shown with ↔ badge)

**Example:** 
- You're in "Current Account"
- You spent ₹5,000 on fuel
- Select "Fuel Expenses" as contra account
- Enter ₹5,000 in Credit (money going out)
- Result: Current Account shows ₹5,000 credit, Fuel Expenses automatically shows ₹5,000 debit

### Adding Entries (Single-Entry Mode)

1. **Uncheck "Double Entry Mode"** if you want manual control
2. Fill the form and add entry (won't create linked entry)

### Deleting Entries

- For linked entries: Click "Delete Both" to remove from both accounts
- For single entries: Click "Delete" to remove

### Setting Opening Balance

1. Navigate to any account
2. Click the "Edit" button next to Opening Balance
3. Enter the opening balance amount
4. Click "Save"

### Viewing Summary

Click on "Summary" in the sidebar to view:
- All accounts with their balances
- Total debits and credits across all accounts
- Number of transactions per account
- Grand totals

### Viewing Cash Flow

Click on "Cash Flow" in the sidebar to view:
- Complete cash flow statement
- Filter by date range
- Bank account summary (opening/closing balances, inflows/outflows)
- Category-wise analysis
- Detailed account breakdown
- All transactions across accounts

## Understanding the Ledger

### Debit vs Credit

- **Debit**: Increases the account balance (money coming in or expenses paid)
- **Credit**: Decreases the account balance (money going out or income received)

### Balance Calculation

```
Closing Balance = Opening Balance + Total Debits - Total Credits
```

### Color Coding

- **Green Numbers**: Positive balance (asset/debit balance)
- **Red Numbers**: Negative balance (liability/credit balance)

## Project Structure

```
src/
├── app/
│   ├── globals.css          # Global styles
│   ├── layout.tsx            # Root layout with provider
│   └── page.tsx              # Main application page
├── components/
│   ├── LedgerView.tsx        # Individual ledger component
│   └── SummaryView.tsx       # Summary dashboard component
├── context/
│   └── LedgerContext.tsx     # State management context
└── types/
    └── ledger.ts             # TypeScript type definitions
```

## Technologies Used

- **Next.js 15** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first CSS (v4)
- **React Context API** - State management
- **localStorage** - Data persistence

## Features in Detail

### Double-Entry Bookkeeping System

This application implements proper double-entry accounting:
- **Every transaction affects two accounts**
- When enabled, entries automatically post to both accounts
- Linked entries are highlighted and can be deleted together
- Maintains accounting equation: Assets = Liabilities + Equity

**Best Practice Workflow:**
1. Always use Current/Savings account as your primary entry point
2. Select the appropriate expense/income account as contra
3. The system automatically maintains balanced books

### Voucher Types

- **Receipt**: Cash/bank receipts
- **Payment**: Cash/bank payments
- **Journal**: Journal entries for adjustments
- **Contra**: Bank-to-cash or cash-to-bank transfers
- **Sales**: Sales transactions
- **Purchase**: Purchase transactions

### Cash Flow Features

The cash flow statement helps you:
- Track actual money movements
- Identify spending patterns
- Monitor bank account health
- Analyze expenses by category
- View historical trends with date filters

### Responsive Design

The application is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile phones

### Print Support

The application includes print-optimized styles. Use your browser's print function (Ctrl+P) to print ledgers or the summary.

## Data Storage

All data is stored locally in your browser using localStorage. This means:
- ✅ No internet connection required after initial load
- ✅ Data persists across browser sessions
- ✅ Fast and private
- ⚠️ Data is specific to your browser and device
- ⚠️ Clearing browser data will delete all entries

To backup your data, you can:
1. Export localStorage data from browser console
2. Copy the data for safekeeping
3. Restore by importing back into localStorage

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## Future Enhancements

Potential features for future versions:
- Export to PDF/Excel
- Import/Export data as JSON/CSV
- Advanced search and filtering
- Budget vs Actual comparison
- Multi-user support with authentication
- Cloud sync and backup
- Profit & Loss statement
- Balance Sheet
- Tax calculations and reports
- Recurring transactions
- Bank reconciliation
- Invoice generation

## License

This project is open source and available for personal and commercial use.

## Support

For issues or questions, please refer to the documentation or create an issue in the repository.

---

Built with ❤️ using Next.js and TypeScript
