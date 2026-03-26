import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { LangProvider } from './LangContext'
import { Analytics } from '@vercel/analytics/react'
import App from './App.jsx'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <LangProvider>
        <App />
        <Analytics />
      </LangProvider>
    </BrowserRouter>
  </StrictMode>,
)
