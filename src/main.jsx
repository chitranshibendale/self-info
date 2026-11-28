import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// Earlier versions saved data in the browser. The site now reads only from data.js,
// so clear those old copies.
try {
  localStorage.removeItem('selfinfo:v1')
  localStorage.removeItem('selfinfo:v2')
} catch {
  /* storage blocked */
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
