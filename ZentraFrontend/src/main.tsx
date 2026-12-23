import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import '@/index.css'
import App from '@/app/App'
import { setupNativeShell } from '@/app/native'
import { loadNativeSession } from '@/shared/api/tokenStore'

await loadNativeSession()
setupNativeShell()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
