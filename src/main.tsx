import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { ThemeProvider } from './context/ThemeProvider.tsx'
import { TransactionsProvider } from './context/TransactionsProvider.tsx'
import { BudgetsProvider } from './context/BudgetsProvider.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <TransactionsProvider>
        <BudgetsProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </BudgetsProvider>
      </TransactionsProvider>
    </ThemeProvider>
  </StrictMode>,
)
