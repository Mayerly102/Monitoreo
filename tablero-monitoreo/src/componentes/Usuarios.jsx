import React, { useState, useEffect } from 'react';
import './Usuarios.css';

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [roles, setRoles] = useState([]);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [mensaje, setMensaje] = useState('');

  // Estados del formulario nuevo usuario
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [cargo, setCargo] = useState('');
  const [rolId, setRolId] = useState(3); // Por defecto: Usuario

  const cargarDatos = async () => {
    try {
      const [resUsuarios, resRoles] = await Promise.all([
        fetch('http://localhost:4000/api/usuarios'),
        fetch('http://localhost:4000/api/usuarios/roles'),
      ]);
      const dataUsuarios = await resUsuarios.json();
      const dataRoles = await resRoles.json();
      setUsuarios(dataUsuarios);
      setRoles(dataRoles);
    } catch (error) {
      console.error('Error cargando usuarios:', error);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const notificar = (texto) => {
    setMensaje(texto);
    setTimeout(() => setMensaje(''), 3500);
  };

  const handleCrearUsuario = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:4000/api/usuarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, email, password, cargo, rol_id: Number(rolId) }),
      });

      const data = await response.json();
      if (response.ok) {
        notificar('✅ Usuario creado y asignado correctamente.');
        setNombre('');
        setEmail('');
        setPassword('');
        setCargo('');
        setRolId(3);
        setMostrarForm(false);
        cargarDatos();
      } else {
        notificar(`⚠️ ${data.message}`);
      }
    } catch (error) {
      notificar('❌ Error de conexión con el servidor.');
    }
  };

  const handleCambiarRol = async (usuarioId, nuevoRolId) => {
    try {
      const response = await fetch(`http://localhost:4000/api/usuarios/${usuarioId}/rol`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rol_id: Number(nuevoRolId) }),
      });
      if (response.ok) {
        notificar('🛡️ Rol actualizado correctamente.');
        cargarDatos();
      }
    } catch (error) {
      notificar('❌ No se pudo actualizar el rol.');
    }
  };

  const handleToggleEstado = async (usuarioId, estadoActual) => {
    try {
      const response = await fetch(`http://localhost:4000/api/usuarios/${usuarioId}/estado`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ activo: !estadoActual }),
      });
      if (response.ok) {
        notificar(`🔄 Estado del usuario actualizado.`);
        cargarDatos();
      }
    } catch (error) {
      notificar('❌ Error al cambiar el estado.');
    }
  };

  return (
    <div className="usuarios-container">
      {/* Encabezado */}
      <div className="usuarios-header">
        <div>
          <h3 className="usuarios-title">Control de Accesos y Roles</h3>
          <p className="usuarios-subtitle">Administra los perfiles, permisos y estado de conexión del personal TI.</p>
        </div>
        <button className="btn-nuevo" onClick={() => setMostrarForm(!mostrarForm)}>
          {mostrarForm ? '✕ Cerrar Formulario' : '+ Nuevo Usuario'}
        </button>
      </div>

      {mensaje && <div className="alerta-msg">{mensaje}</div>}

      {/* Formulario Desplegable */}
      {mostrarForm && (
        <form className="form-card" onSubmit={handleCrearUsuario}>
          <h4 className="form-card-title">Registrar Nuevo Integrante</h4>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Nombre Completo</label>
              <input
                type="text"
                className="form-input"
                placeholder="Ej. Laura Gómez"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Correo Institucional</label>
              <input
                type="email"
                className="form-input"
                placeholder="laura@empresa.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Contraseña Inicial</label>
              <input
                type="password"
                className="form-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Cargo / Área</label>
              <input
                type="text"
                className="form-input"
                placeholder="Ej. Analista NOC"
                value={cargo}
                onChange={(e) => setCargo(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Rol del Sistema</label>
              <select
                className="form-select"
                value={rolId}
                onChange={(e) => setRolId(e.target.value)}
              >
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.icono} {r.nombre}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn-cancelar" onClick={() => setMostrarForm(false)}>
              Cancelar
            </button>
            <button type="submit" className="btn-guardar">
              Guardar Usuario
            </button>
          </div>
        </form>
      )}

      {/* Tabla de Usuarios */}
      <div className="table-card">
        <table className="usuarios-table">
          <thead>
            <tr>
              <th>Usuario</th>
              <th>Cargo</th>
              <th>Rol Asignado</th>
              <th>Estado</th>
              <th>Último Acceso</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((u) => (
              <tr key={u.id}>
                <td>
                  <span className="user-cell-name">{u.nombre}</span>
                  <span className="user-cell-email">{u.email}</span>
                </td>
                <td>{u.cargo || 'Sin especificar'}</td>
                <td>
                  <select
                    className="rol-select-inline"
                    value={u.rol_id}
                    onChange={(e) => handleCambiarRol(u.id, e.target.value)}
                  >
                    {roles.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.icono} {r.nombre}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <span className={`status-badge ${u.activo ? 'status-activo' : 'status-inactivo'}`}>
                    {u.activo ? '● Activo' : '● Suspendido'}
                  </span>
                </td>
                <td style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                  {u.ultimo_acceso ? new Date(u.ultimo_acceso).toLocaleString() : 'Nunca'}
                </td>
                <td>
                  <button
                    className="btn-toggle-estado"
                    onClick={() => handleToggleEstado(u.id, u.activo)}
                  >
                    {u.activo ? 'Suspender' : 'Reactivar'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
