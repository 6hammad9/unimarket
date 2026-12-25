import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { IconContext } from 'react-icons'
import { AuthProvider } from './context/AuthContext'
import '@fontsource-variable/dm-sans/opsz.css'
import './index.css'
import App from './App.jsx'

// For all icons. Screen readers skip them, because the meaning is always there as text too.
const iconDefaults = { size: 20, attr: { 'aria-hidden': true } }

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AuthProvider>
      <IconContext.Provider value={iconDefaults}>
        <App />
      </IconContext.Provider>
    </AuthProvider>
  </BrowserRouter>
)
