const express = require('express');
const pool = require('./config/db'); // Usamos la conexión independiente

const app = express();
const PORT = 4000;

app.use(express.json());

// Configuración de CORS para permitir que React (puerto 5173) realice GET, POST, PUT y DELETE
app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "http://localhost:5173");
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});

// Inicializar la tabla de métricas al arrancar
pool.query(`
    CREATE TABLE IF NOT EXISTS metricas_sistema (
        id SERIAL PRIMARY KEY,
        fecha TIMESTAMP NOT NULL,
        cpu_uso NUMERIC(5,2) NOT NULL,
        ram_total NUMERIC(5,2) NOT NULL,
        ram_usada NUMERIC(5,2) NOT NULL
    );
`)
.then(() => console.log("📊 Tabla 'metricas_sistema' verificada/creada con éxito."))
.catch(err => console.error("❌ Error verificando tabla de métricas:", err.message));

// ==========================================
// 1. RUTAS DE AUTENTICACIÓN Y USUARIOS
// ==========================================
app.use('/api/auth', require('./routes/auth'));
app.use('/api/usuarios', require('./routes/usuarios'));
app.use('/api/hosts', require('./routes/hosts'));   

// ==========================================
// 2. RUTAS DE MÉTRICAS (AGENTE Y DASHBOARD)
// ==========================================
app.post('/api/metricas', async (req, res) => {
    const { fecha, cpu_uso, ram_total, ram_usada, token_agente } = req.body;

    try {
        let hostId = 1; 

        if (token_agente) {
            const hostRes = await pool.query(
                'SELECT id FROM hosts WHERE token_agente = $1 AND activo = TRUE',
                [token_agente]
            );
            if (hostRes.rows.length > 0) {
                hostId = hostRes.rows[0].id;
            }
        }

        const queryInsertar = `
            INSERT INTO metricas_sistema (fecha, cpu_uso, ram_total, ram_usada, host_id)
            VALUES ($1, $2, $3, $4, $5);
        `;
        await pool.query(queryInsertar, [fecha, cpu_uso, ram_total, ram_usada, hostId]);
        console.log(`📥 Métrica guardada [Host #${hostId}] (CPU: ${cpu_uso}%)`);
        
        res.status(201).json({ mensaje: "Métrica guardada con éxito" });
    } catch (error) {
        console.error("❌ Error al insertar en la BD:", error.message);
        res.status(500).json({ error: "Error interno al guardar en la base de datos" });
    }
});

app.get('/api/metricas', async (req, res) => {
    const hostId = req.query.host_id || 1;
    try {
        const resultado = await pool.query(
            "SELECT * FROM metricas_sistema WHERE host_id = $1 ORDER BY fecha DESC LIMIT 50;",
             [hostId]
            );
        res.json(resultado.rows);
    } catch (error) {
        console.error("❌ Error al consultar la BD:", error.message);
        res.status(500).json({ error: "Error al consultar la base de datos" });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Servidor API escuchando en el puerto ${PORT}`);
});
