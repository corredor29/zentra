import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppShell } from '@/shared/ui'
import { RedirectIfAuthenticated, RequireAuth } from './RequireAuth'
import HomePage from '@/pages/home/HomePage'
import LoginPage from '@/pages/auth/LoginPage'
import RegisterPage from '@/pages/auth/RegisterPage'
import DevicesPage from '@/pages/auth/DevicesPage'
import BudgetPage from '@/pages/budget/BudgetPage'
import BudgetSetupPage from '@/pages/budget/BudgetSetupPage'
import TransactionsPage from '@/pages/transactions/TransactionsPage'
import PendingTransactionsPage from '@/pages/transactions/PendingTransactionsPage'
import NewTransactionPage from '@/pages/transactions/NewTransactionPage'
import WeekPage from '@/pages/week/WeekPage'
import DebtsPage from '@/pages/debts/DebtsPage'
import SimulatorPage from '@/pages/simulator/SimulatorPage'
import CatalogsPage from '@/pages/catalogs/CatalogsPage'
import IncomesPage from '@/pages/budget/IncomesPage'
import CategoryDetailPage from '@/pages/budget/CategoryDetailPage'
import SnapshotsPage from '@/pages/budget/SnapshotsPage'
import DebtDetailPage from '@/pages/debts/DebtDetailPage'
import GoalDetailPage from '@/pages/goals/GoalDetailPage'
import PurchaseSimulatorPage from '@/pages/simulator/PurchaseSimulatorPage'
import BacklogPage from '@/pages/week/BacklogPage'
import CapturePage from '@/pages/settings/CapturePage'
import SettingsPage from '@/pages/settings/SettingsPage'
import { isNative } from '@/shared/lib/platform'

export const router = createBrowserRouter([
  { path: '/login', element: <RedirectIfAuthenticated><LoginPage /></RedirectIfAuthenticated> },
  { path: '/register', element: <RedirectIfAuthenticated><RegisterPage /></RedirectIfAuthenticated> },
  {
    element: <RequireAuth><AppShell /></RequireAuth>,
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
      { path: 'week', element: <WeekPage /> },
      { path: 'week/backlog', element: <BacklogPage /> },
      { path: 'debts', element: <DebtsPage /> },
      { path: 'debts/:id', element: <DebtDetailPage /> },
      { path: 'goals/:id', element: <GoalDetailPage /> },
      { path: 'simulator', element: <SimulatorPage /> },
      { path: 'simulator/purchase', element: <PurchaseSimulatorPage /> },
      { path: 'catalogs', element: <CatalogsPage /> },
      { path: 'settings', element: <SettingsPage /> },
      ...(isNative ? [{ path: 'settings/capture', element: <CapturePage /> }] : []),
      { path: 'auth/devices', element: <DevicesPage /> },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
])
