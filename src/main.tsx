import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { AutoStudioProvider } from './context/AutoStudioContext'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AutoStudioProvider>
      <App />
    </AutoStudioProvider>
  </StrictMode>
)
