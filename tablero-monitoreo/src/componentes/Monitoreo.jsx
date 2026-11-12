import React, { useState, useEffect } from 'react';
import './Monitoreo.css';

export default function Monitoreo() {
  const [metricas, setMetricas] = useState([]);
  const [cargando, setCargando] = useState(true);

  const obtenerMetricas = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/metricas');
      if (response.ok) {
        const data = await response.json();
        setMetricas(data);
      }
    } catch (error) {
      console.error('Error consultando métricas:', error);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    obtenerMetricas();
    // Actualización automática cada 5 segundos
    const intervalo = setInterval(obtenerMetricas, 5000);
    return () => clearInterval(intervalo);
  }, []);

  // Última lectura recibida (el primer registro porque el backend ordena DESC)
  const ultima = metricas[0] || null;
  const cpuActual = ultima ? Number(ultima.cpu_uso) : 0;
  const ramUsada = ultima ? Number(ultima.ram_usada) : 0;
  const ramTotal = ultima ? Number(ultima.ram_total) : 0;
  const ramPorcentaje = ramTotal > 0 ? Math.round((ramUsada / ramTotal) * 100) : 0;

  // Color dinámico según umbral de carga
  const obtenerColorEstado = (valor) => {
    if (valor >= 85) return '#ef4444'; // Rojo crítico
    if (valor >= 65) return '#f59e0b'; // Amarillo advertencia
    return '#10b981'; // Verde normal
  };

  // Últimas 20 lecturas ordenadas cronológicamente para la gráfica de barras
  const ultimasVeinte = [...metricas].slice(0, 20).reverse();

  return (
    <div className="monitoreo-container">
      {/* Encabezado */}
      <div className="monitoreo-header">
        <div>
          <h3 className="monitoreo-title">Telemetría de Infraestructura en Tiempo Real</h3>
          <p className="monitoreo-subtitle">
            Métricas recolectadas desde el agente local y almacenadas en PostgreSQL.
          </p>
        </div>
        <span className="live-badge">● Polling cada 5s</span>
      </div>

      {cargando ? (
        <div className="kpi-card empty-state">Cargando lecturas del servidor...</div>
      ) : !ultima ? (
        <div className="kpi-card empty-state">
          <h3>Sin lecturas registradas aún</h3>
          <p style={{ marginTop: '0.5rem' }}>
            Enciende tu archivo <strong>agente.js</strong> para comenzar a recibir métricas de CPU y RAM.
          </p>
        </div>
      ) : (
        <>
          {/* Tarjetas KPI Principales */}
          <div className="kpi-grid">
            {/* Tarjeta CPU */}
            <div className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">Carga de Procesador (CPU)</span>
                <span className="kpi-icon">⚙️</span>
              </div>
              <div className="kpi-value" style={{ color: obtenerColorEstado(cpuActual) }}>
                {cpuActual.toFixed(1)}%
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{
                    width: `${Math.min(cpuActual, 100)}%`,
                    backgroundColor: obtenerColorEstado(cpuActual),
                  }}
                />
              </div>
              <span className="kpi-detail">
                {cpuActual >= 85 ? '⚠️ Umbral crítico superado' : 'Operación dentro de parámetros normales'}
              </span>
            </div>

            {/* Tarjeta RAM */}
            <div className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">Memoria RAM Utilizada</span>
                <span className="kpi-icon">🧠</span>
              </div>
              <div className="kpi-value" style={{ color: obtenerColorEstado(ramPorcentaje) }}>
                {ramPorcentaje}%
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{
                    width: `${Math.min(ramPorcentaje, 100)}%`,
                    backgroundColor: obtenerColorEstado(ramPorcentaje),
                  }}
                />
              </div>
              <span className="kpi-detail">
                {ramUsada.toFixed(2)} GB usados de {ramTotal.toFixed(2)} GB totales
              </span>
            </div>

            {/* Tarjeta Estado del Nodo */}
            <div className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">Último Reporte del Agente</span>
                <span className="kpi-icon">📡</span>
              </div>
              <div className="kpi-value" style={{ fontSize: '1.35rem', marginTop: '0.35rem' }}>
                {new Date(ultima.fecha).toLocaleTimeString()}
              </div>
              <span className="kpi-detail">
                Fecha: {new Date(ultima.fecha).toLocaleDateString()}
              </span>
              <span className="kpi-detail" style={{ color: '#38bdf8' }}>
                Muestras en histórico: {metricas.length} registros
              </span>
            </div>
          </div>

          {/* Gráfica de Tendencia CPU */}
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

          {/* Tabla de Historial */}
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
