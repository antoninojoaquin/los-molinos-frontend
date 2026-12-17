import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { guardarOrigen } from './utils/origen'

// Antes de renderizar: guarda de dónde vino la visita (?ref=ig, ?ref=vidriera) y limpia la URL
guardarOrigen()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
