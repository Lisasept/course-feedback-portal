
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import AdminDashboard from './AdminDashboard.tsx';
import './index.css';

const isAdminPage =
  window.location.pathname.replace(/\/+$/, '') === '/admin';

ReactDOM.createRoot(
  document.getElementById('root')!
).render(
  <React.StrictMode>
    {isAdminPage ? <AdminDashboard /> : <App />}
  </React.StrictMode>
);
