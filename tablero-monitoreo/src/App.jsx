import React, { useState } from 'react';
import Login from './componentes/Login';
import Dashboard from './componentes/Dashboard';

export default function App() {
  const [usuario, setUsuario] = useState(() => {
    const guardado = localStorage.getItem('usuario');
    if (!guardado || guardado === 'undefined') return null;
    try {
      const parsed = JSON.parse(guardado);
      // Si por error se guardó un arreglo, tomamos el primer elemento
      return Array.isArray(parsed) ? parsed[0] : parsed;
    } catch {
      return null;
    }
  });

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setUsuario(null);
  };

  return (
    <div>
      {usuario ? (
        <Dashboard usuario={usuario} onLogout={handleLogout} />
      ) : (
        <Login onLoginSuccess={(datosUsuario) => setUsuario(datosUsuario)} />
      )}
    </div>
  );
}
