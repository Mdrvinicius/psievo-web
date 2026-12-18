import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App.tsx'
import { MenuMobileProvider } from '@/lib/menu-mobile' // <-- NOVO

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <MenuMobileProvider> {/* <-- NOVO */}
        <App />
      </MenuMobileProvider> {/* <-- NOVO */}
    </BrowserRouter>
  </StrictMode>,
)