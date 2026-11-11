import React, { useState } from 'react';
import './Login.css';

export default function Login({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);

    try {
      const response = await fetch('http://localhost:4000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('usuario', JSON.stringify(data.usuario));
        onLoginSuccess(data.usuario);
      } else {
        setError(data.message || 'Credenciales inválidas. Verifica tus datos.');
      }
    } catch (err) {
      setError('Error de conexión con el servidor central (Puerto 4000).');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">⚡</div>
          <h1 className="login-title">CoreMonitor TI</h1>
          <p className="login-subtitle">Plataforma de Observabilidad e Incidentes</p>
        </div>

        {error && <div className="login-error">{error}</div>}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="login-group">
            <label className="login-label">Correo Institucional</label>
            <input
              type="email"
              placeholder="usuario@empresa.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="login-input"
            />
          </div>

          <div className="login-group">
            <label className="login-label">Contraseña</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="login-input"
            />
          </div>

          <button type="submit" disabled={cargando} className="login-button">
            {cargando ? 'Verificando acceso...' : 'Ingresar al Panel'}
          </button>
        </form>

        <div className="login-footer">
          <span>Acceso restringido por roles • v1.0</span>
        </div>
      </div>
    </div>
  );
}
