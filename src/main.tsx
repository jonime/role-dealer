import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { trackPageView } from './analytics'
import './styles.css'

trackPageView('/play/')

createRoot(document.getElementById('root')!).render(
  <StrictMode><App /></StrictMode>,
)
