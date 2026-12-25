import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppShell } from '@/shared/ui'
import HomePage from '@/pages/home/HomePage'
import BudgetPage from '@/pages/budget/BudgetPage'
import BudgetSetupPage from '@/pages/budget/BudgetSetupPage'
import TransactionsPage from '@/pages/transactions/TransactionsPage'
import PendingTransactionsPage from '@/pages/transactions/PendingTransactionsPage'
import NewTransactionPage from '@/pages/transactions/NewTransactionPage'
import WeekPage from '@/pages/week/WeekPage'
import DebtsPage from '@/pages/debts/DebtsPage'
import CatalogsPage from '@/pages/catalogs/CatalogsPage'
import IncomesPage from '@/pages/budget/IncomesPage'
import CategoryDetailPage from '@/pages/budget/CategoryDetailPage'
import SnapshotsPage from '@/pages/budget/SnapshotsPage'
import DebtDetailPage from '@/pages/debts/DebtDetailPage'
import GoalDetailPage from '@/pages/goals/GoalDetailPage'
import PurchaseSimulatorPage from '@/pages/simulator/PurchaseSimulatorPage'
import BacklogPage from '@/pages/week/BacklogPage'
import BackupPage from '@/pages/settings/BackupPage'
import CapturePage from '@/pages/settings/CapturePage'
import RemindersPage from '@/pages/settings/RemindersPage'
import SettingsPage from '@/pages/settings/SettingsPage'
import ReceiptsPage from '@/pages/receipts/ReceiptsPage'
import NewReceiptPage from '@/pages/receipts/NewReceiptPage'
import EditTransactionPage from '@/pages/transactions/EditTransactionPage'
import FixedExpensesPage from '@/pages/fixed/FixedExpensesPage'
import LoansPage from '@/pages/loans/LoansPage'
import ManualPage from '@/pages/manual/ManualPage'
import ReportPage from '@/pages/report/ReportPage'
import { SharedReceipts } from '@/features/receipts'
import { isNative } from '@/shared/lib/platform'

export const router = createBrowserRouter([
  {
    element: <><SharedReceipts /><AppShell /></>,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'budget', element: <BudgetPage /> },
      { path: 'budget/setup', element: <BudgetSetupPage /> },
      { path: 'budget/incomes', element: <IncomesPage /> },
      { path: 'budget/categories/:id', element: <CategoryDetailPage /> },
      { path: 'budget/snapshots', element: <SnapshotsPage /> },
      { path: 'transactions', element: <TransactionsPage /> },
      { path: 'transactions/pending', element: <PendingTransactionsPage /> },
      { path: 'transactions/new', element: <NewTransactionPage /> },
      { path: 'transactions/:id/edit', element: <EditTransactionPage /> },
      { path: 'fixed', element: <FixedExpensesPage /> },
      { path: 'loans', element: <LoansPage /> },
      { path: 'report', element: <ReportPage /> },
      { path: 'receipts', element: <ReceiptsPage /> },
      { path: 'receipts/new', element: <NewReceiptPage /> },
      { path: 'week', element: <WeekPage /> },
      { path: 'week/backlog', element: <BacklogPage /> },
      { path: 'debts', element: <DebtsPage /> },
      { path: 'debts/:id', element: <DebtDetailPage /> },
      { path: 'goals/:id', element: <GoalDetailPage /> },
      { path: 'simulator', element: <Navigate to="/simulator/purchase" replace /> },
      { path: 'simulator/purchase', element: <PurchaseSimulatorPage /> },
      { path: 'catalogs', element: <CatalogsPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: 'manual', element: <ManualPage /> },
      ...(isNative ? [{ path: 'settings/capture', element: <CapturePage /> }, { path: 'settings/backup', element: <BackupPage /> }, { path: 'settings/reminders', element: <RemindersPage /> }] : []),
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
])
