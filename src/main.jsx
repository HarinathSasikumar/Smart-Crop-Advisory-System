import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: '#0f2415',
            color: '#e8f5eb',
            border: '1px solid rgba(0,200,83,0.2)',
            borderRadius: '12px',
            fontFamily: "'Inter', sans-serif",
            fontSize: '0.875rem',
          },
          success: { iconTheme: { primary: '#00c853', secondary: '#0f2415' } },
          error:   { iconTheme: { primary: '#ff5252', secondary: '#0f2415' } },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
)
