import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/outfit'
import '@fontsource-variable/inter'
import './styles/tokens.css'
import './styles/base.css'
import './styles/animations.css'
import './styles/components.css'
import { SettingsProvider } from './context/SettingsContext.jsx'
import { ToastProvider } from './context/ToastContext.jsx'
import { ProfileProvider } from './context/ProfileContext.jsx'
import { migrate } from './utils/storage.js'
import { installGuards } from './utils/guards.js'
import './hooks/useInstallPrompt.js'
import App from './App.jsx'

migrate()
installGuards()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SettingsProvider>
      <ToastProvider>
        <ProfileProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </ProfileProvider>
      </ToastProvider>
    </SettingsProvider>
  </StrictMode>
)
