import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import ProveedorNotificaciones from './components/ProveedorNotificaciones.tsx'
import '@fontsource-variable/playfair-display'
import '@fontsource-variable/inter'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <ProveedorNotificaciones>
        <App />
      </ProveedorNotificaciones>
    </BrowserRouter>
  </StrictMode>,
)