import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import './components/liquid-glass.css'
import { getLocalAuthUrl } from './utils/authOrigin'

const localUrl = getLocalAuthUrl(window.location.href)
if (localUrl) {
  window.location.replace(localUrl)
} else {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  )
}
