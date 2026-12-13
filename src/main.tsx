import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { installStorageGuard } from './lib/storageConsent'

// Gate localStorage on first-visit consent before any app code touches it.
installStorageGuard()

const root = createRoot(document.getElementById('root')!)
root.render(
  <StrictMode>
    <App />
  </StrictMode>,
)
