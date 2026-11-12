import React, { useState, useEffect } from 'react';
import './Monitoreo.css';

export default function Monitoreo() {
  const [hosts, setHosts] = useState([]);
  const [hostSeleccionado, setHostSeleccionado] = useState(1);
  const [metricas, setMetricas] = useState([]);
  const [cargando, setCargando] = useState(true);

  const [mostrarFormHost, setMostrarFormHost] = useState(false);
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [nuevaIp, setNuevaIp] = useState('');
  const [nuevoSo, setNuevoSo] = useState('Linux Ubuntu');
  const [tokenCreado, setTokenCreado] = useState('');

  const cargarHosts = async () => {
    try {
      const res = await fetch('http://localhost:4000/api/hosts');
      if (res.ok) {
        const data = await res.json();
        setHosts(data);
        if (data.length > 0 && !hostSeleccionado) {
          setHostSeleccionado(data[0].id);
        }
      }
    } catch (error) {
      console.error('Error cargando hosts:', error);
    }
  };

  const obtenerMetricas = async (idHost) => {
    try {
      const response = await fetch(`http://localhost:4000/api/metricas?host_id=${idHost}`);
      if (response.ok) {
        setMetricas(await response.json());
      }
    } catch (error) {
      console.error('Error consultando métricas:', error);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarHosts();
  }, []);

  useEffect(() => {
    setCargando(true);
    obtenerMetricas(hostSeleccionado);
    const intervalo = setInterval(() => obtenerMetricas(hostSeleccionado), 5000);
    return () => clearInterval(intervalo);
  }, [hostSeleccionado]);

  const handleRegistrarHost = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:4000/api/hosts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre: nuevoNombre, ip: nuevaIp, sistema_operativo: nuevoSo }),
      });
      if (res.ok) {
        const hostNuevo = await res.json();
        setTokenCreado(hostNuevo.token_agente);
        setNuevoNombre('');
        setNuevaIp('');
        cargarHosts();
        setHostSeleccionado(hostNuevo.id);
      }
    } catch (error) {
      console.error('Error registrando host:', error);
    }
  };

  const ultima = metricas[0] || null;
  const cpuActual = ultima ? Number(ultima.cpu_uso) : 0;
  const ramUsada = ultima ? Number(ultima.ram_usada) : 0;
  const ramTotal = ultima ? Number(ultima.ram_total) : 0;
  const ramPorcentaje = ramTotal > 0 ? Math.round((ramUsada / ramTotal) * 100) : 0;

  const obtenerColorEstado = (valor) => {
    if (valor >= 85) return '#ef4444';
    if (valor >= 65) return '#f59e0b';
    return '#10b981';
  };

  const ultimasVeinte = [...metricas].slice(0, 20).reverse();
  const infoHostActual = hosts.find((h) => h.id === Number(hostSeleccionado));

  return (
    <div className="monitoreo-container">
      <div className="monitoreo-header" style={{ flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h3 className="monitoreo-title">Telemetría por Servidor (Hosts)</h3>
          <p className="monitoreo-subtitle">
            {infoHostActual ? `IP: ${infoHostActual.ip} • SO: ${infoHostActual.sistema_operativo} • Token: ${infoHostActual.token_agente}` : 'Selecciona un equipo'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <select
            value={hostSeleccionado}
            onChange={(e) => setHostSeleccionado(Number(e.target.value))}
            style={{ backgroundColor: '#1e293b', color: '#f8fafc', border: '1px solid #475569', padding: '0.5rem 1rem', borderRadius: '6px', fontSize: '0.9rem' }}
          >
            {hosts.map((h) => (
              <option key={h.id} value={h.id}>
                🖥️ {h.nombre} ({h.ip})
              </option>
            ))}
          </select>

          <button
            onClick={() => { setMostrarFormHost(!mostrarFormHost); setTokenCreado(''); }}
            style={{ backgroundColor: '#2563eb', color: 'white', border: 'none', padding: '0.55rem 1rem', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', fontSize: '0.85rem' }}
          >
            {mostrarFormHost ? '✕ Cerrar' : '+ Agregar Servidor'}
          </button>

          <span className="live-badge">● 5s</span>
        </div>
      </div>

      {mostrarFormHost && (
        <div className="kpi-card" style={{ borderColor: '#3b82f6' }}>
          <h4 style={{ color: '#f8fafc', margin: 0 }}>Registrar Nuevo Servidor (Host)</h4>
          <form onSubmit={handleRegistrarHost} style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-end', marginTop: '0.5rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', flex: 1 }}>
              <label style={{ color: '#cbd5e1', fontSize: '0.8rem' }}>Nombre del Servidor</label>
              <input type="text" placeholder="Ej. Servidor Base de Datos" value={nuevoNombre} onChange={(e) => setNuevoNombre(e.target.value)} required style={{ backgroundColor: '#0f172a', border: '1px solid #475569', color: 'white', padding: '0.55rem', borderRadius: '6px' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
              <label style={{ color: '#cbd5e1', fontSize: '0.8rem' }}>Dirección IP</label>
              <input type="text" placeholder="Ej. 192.168.1.50" value={nuevaIp} onChange={(e) => setNuevaIp(e.target.value)} required style={{ backgroundColor: '#0f172a', border: '1px solid #475569', color: 'white', padding: '0.55rem', borderRadius: '6px' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
              <label style={{ color: '#cbd5e1', fontSize: '0.8rem' }}>Sistema Operativo</label>
              <select value={nuevoSo} onChange={(e) => setNuevoSo(e.target.value)} style={{ backgroundColor: '#0f172a', border: '1px solid #475569', color: 'white', padding: '0.55rem', borderRadius: '6px' }}>
                <option value="Linux Ubuntu">Linux Ubuntu</option>
                <option value="Windows Server">Windows Server</option>
                <option value="Debian / Docker">Debian / Docker</option>
              </select>
            </div>
            <button type="submit" style={{ backgroundColor: '#10b981', color: 'white', border: 'none', padding: '0.6rem 1.2rem', borderRadius: '6px', fontWeight: '600', cursor: 'pointer' }}>
              Generar Token y Guardar
            </button>
          </form>

          {tokenCreado && (
            <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.15)', border: '1px solid #10b981', padding: '0.75rem', borderRadius: '6px', color: '#34d399', fontSize: '0.85rem', marginTop: '0.5rem' }}>
              ✅ Servidor registrado. Copia este token en el <strong>agente.js</strong> del nuevo servidor: <strong>{tokenCreado}</strong>
            </div>
          )}
        </div>
      )}

      {cargando ? (
        <div className="kpi-card empty-state">Cargando lecturas del servidor...</div>
      ) : !ultima ? (
        <div className="kpi-card empty-state">
          <h3>Sin lecturas para este servidor</h3>
          <p style={{ marginTop: '0.5rem' }}>
            Configura el token <strong>{infoHostActual?.token_agente}</strong> en el archivo <strong>agente.js</strong> del equipo remoto y ejecútalo para empezar a recibir métricas.
          </p>
        </div>
      ) : (
        <>
          <div className="kpi-grid">
            <div className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">Carga de Procesador (CPU)</span>
                <span className="kpi-icon">⚙️</span>
              </div>
              <div className="kpi-value" style={{ color: obtenerColorEstado(cpuActual) }}>{cpuActual.toFixed(1)}%</div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${Math.min(cpuActual, 100)}%`, backgroundColor: obtenerColorEstado(cpuActual) }} />
              </div>
              <span className="kpi-detail">{cpuActual >= 85 ? '⚠️ Umbral crítico superado' : 'Operación dentro de parámetros normales'}</span>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">Memoria RAM Utilizada</span>
                <span className="kpi-icon">🧠</span>
              </div>
              <div className="kpi-value" style={{ color: obtenerColorEstado(ramPorcentaje) }}>{ramPorcentaje}%</div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${Math.min(ramPorcentaje, 100)}%`, backgroundColor: obtenerColorEstado(ramPorcentaje) }} />
              </div>
              <span className="kpi-detail">{ramUsada.toFixed(2)} GB usados de {ramTotal.toFixed(2)} GB totales</span>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">Último Reporte del Agente</span>
                <span className="kpi-icon">📡</span>
              </div>
              <div className="kpi-value" style={{ fontSize: '1.35rem', marginTop: '0.35rem' }}>{new Date(ultima.fecha).toLocaleTimeString()}</div>
              <span className="kpi-detail">Fecha: {new Date(ultima.fecha).toLocaleDateString()}</span>
              <span className="kpi-detail" style={{ color: '#38bdf8' }}>Muestras en histórico: {metricas.length} registros</span>
            </div>
          </div>
                    <div className="chart-card">
            <div className="chart-header">
              <h4 className="chart-title">Tendencia Reciente de Uso de CPU (Últimas 20 muestras)</h4>
              <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>Escala 0% - 100%</span>
            </div>
            <div className="bars-container">
              {ultimasVeinte.map((item) => {
                const valor = Number(item.cpu_uso);
                return (
                  <div
                    key={item.id}
                    className="bar-wrapper"
                    title={`${new Date(item.fecha).toLocaleTimeString()} — CPU: ${valor}%`}
                  >
                    <div
                      className="bar-item"
                      style={{
                        height: `${Math.max(valor, 4)}%`,
                        backgroundColor: obtenerColorEstado(valor),
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="history-card">
            <table className="history-table">
              <thead>
                <tr>
                  <th>ID Muestra</th>
                  <th>Fecha y Hora</th>
                  <th>CPU (%)</th>
                  <th>RAM Usada</th>
                  <th>RAM Total</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {metricas.slice(0, 10).map((m) => {
                  const cpu = Number(m.cpu_uso);
                  return (
                    <tr key={m.id}>
                      <td>#{m.id}</td>
                      <td>{new Date(m.fecha).toLocaleString()}</td>
                      <td style={{ fontWeight: '600', color: obtenerColorEstado(cpu) }}>
                        {cpu.toFixed(2)}%
                      </td>
                      <td>{Number(m.ram_usada).toFixed(2)} GB</td>
                      <td>{Number(m.ram_total).toFixed(2)} GB</td>
                      <td>
                        <span
                          style={{
                            color: obtenerColorEstado(cpu),
                            fontWeight: '600',
                            fontSize: '0.8rem',
                          }}
                        >
                          {cpu >= 85 ? 'CRÍTICO' : cpu >= 65 ? 'ADVERTENCIA' : 'NORMAL'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

          