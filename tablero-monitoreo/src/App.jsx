import React, { useState } from 'react';
import Login from './componentes/Login';
import Dashboard from './componentes/Dashboard';

export default function App() {
  const [autenticado, setAutenticado] = useState(!!localStorage.getItem('token'));

  const handleLogout = () => {
    localStorage.removeItem('token');
    setAutenticado(false);
  };

  return (
    <div>
      {autenticado ? (
        <Dashboard onLogout={handleLogout} />
      ) : (
        <Login onLoginSuccess={() => setAutenticado(true)} />
      )}
    </div>
  );
}
