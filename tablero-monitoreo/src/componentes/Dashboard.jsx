import React, { useState } from 'react';
import './Dashboard.css';
import Usuarios from './Usuarios.jsx';
import Monitoreo from './Monitoreo.jsx';

export default function Dashboard({ usuario, onLogout }) {
  const [moduloActivo, setModuloActivo] = useState('dashboards');

  const menuItems = [
    { id: 'dashboards', nombre: 'Dashboards', icono: '📊', roles: ['superadmin', 'admin', 'operador'] },
    { id: 'monitoring', nombre: 'Monitoring', icono: '🖥️', roles: ['superadmin', 'admin', 'operador'] },
    { id: 'triggers', nombre: 'Trigger Actions', icono: '🚨', roles: ['superadmin', 'admin'] },
    { id: 'reports', nombre: 'Reports', icono: '📑', roles: ['superadmin', 'admin', 'operador'] },
    { id: 'accesos', nombre: 'Módulo de Accesos', icono: '🔐', roles: ['superadmin'] },
  ];

  const menuPermitido = menuItems.filter((item) => item.roles.includes(usuario.rol));

  const renderizarContenido = () => {
    if (moduloActivo === 'accesos' && usuario.rol === 'superadmin') {
      return <Usuarios />;
    }
    if (moduloActivo === 'dashboards' || moduloActivo === 'monitoring') {
      return <Monitoreo />;
    }
    return (
      <div className="placeholder-card">
        <h3>Módulo: {moduloActivo.toUpperCase()}</h3>
        <p>En construcción para el siguiente sprint del sistema.</p>
      </div>
    );
  };


  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="brand-icon">⚡</span>
          <span className="brand-text">CoreMonitor</span>
        </div>

        <nav className="sidebar-nav">
          {menuPermitido.map((item) => (
            <button
              key={item.id}
              onClick={() => setModuloActivo(item.id)}
              className={`nav-button ${moduloActivo === item.id ? 'active' : ''}`}
            >
              <span>{item.icono}</span>
              <span>{item.nombre}</span>
            </button>
          ))}
        </nav>

        <div className="user-box">
          <div className="user-info">
            <strong className="user-name">{usuario.nombre}</strong>
            <span className="role-badge">{usuario.rol.toUpperCase()}</span>
          </div>
          <button onClick={onLogout} className="logout-btn">
            Cerrar Sesión
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <h2 className="topbar-title">
            {menuItems.find((m) => m.id === moduloActivo)?.nombre}
          </h2>
          <span className="system-status">● Sistema Operativo</span>
        </header>

         <div className="content-area">
          {moduloActivo === 'accesos' && usuario?.rol === 'superadmin' ? (
            <Usuarios />
          ) : moduloActivo === 'dashboards' || moduloActivo === 'monitoring' ? (
            <Monitoreo />
          ) : (
            <div className="placeholder-card">
              <h3>Vista activa: {moduloActivo.toUpperCase()}</h3>
              <p>
                Sesión iniciada como <strong>{usuario?.email}</strong> con privilegios de <strong>{usuario?.rol}</strong>.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
