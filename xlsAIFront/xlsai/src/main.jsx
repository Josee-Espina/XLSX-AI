import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import "./output.css"

import { AppContainer } from './components/appContainer.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppContainer />
  </StrictMode>,
)
