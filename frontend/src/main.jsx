import React from 'react'
import ReactDOM from 'react-dom/client'
import { Toaster } from 'react-hot-toast'
import App from './App.jsx'
import './styles/globals.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          background: '#1a1a1a',
          color: '#f5f5f5',
          border: '1px solid #2a2a2a',
          fontFamily: 'DM Sans, sans-serif',
        },
        success: {
          iconTheme: { primary: '#39ff14', secondary: '#0a0a0a' },
        },
        error: {
          iconTheme: { primary: '#ff2d78', secondary: '#0a0a0a' },
        },
      }}
    />
  </React.StrictMode>
)
