const si = require('systeminformation');
const axios = require('axios');

// Dirección de tu Servidor API en Docker (usamos la IP especial de Docker para Windows)
const API_URL = 'http://mi-servidor-api:4000/api/metricas';

const TOKEN_AGENTE = 'TOKEN-HOST-01'; 



async function capturarYEnviarMetricas() {
    try {
        const memoria = await si.mem();
        const cpu = await si.currentLoad();

        const datos = {
            fecha: new Date().toISOString(),
            cpu_uso: cpu.currentLoad.toFixed(2),
            ram_total: (memoria.total / 1024 / 1024 / 1024).toFixed(2),
            ram_usada: (memoria.active / 1024 / 1024 / 1024).toFixed(2),
            token_agente: TOKEN_AGENTE
        };

        // ENVIAR DATOS REALES AL SERVIDOR API
        const respuesta = await axios.post(API_URL, datos);
        console.log(`🚀 Datos enviados con éxito. Respuesta servidor:`, respuesta.data.mensaje);

    } catch (error) {
        console.error("❌ Error en el agente:", error.message);
    }
}

console.log("Agente conectado a la API. Monitoreando cada 5 segundos... (CTRL+C para detener)");
setInterval(capturarYEnviarMetricas, 5000);
