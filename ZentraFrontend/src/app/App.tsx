import { RouterProvider } from 'react-router-dom'
import { AppProviders } from '@/app/providers/AppProviders'
import { LockGate } from '@/app/LockGate'
import { router } from '@/app/router/routes'

export default function App() {
  return (
    <AppProviders>
      <LockGate><RouterProvider router={router} /></LockGate>
    </AppProviders>
  )
}
