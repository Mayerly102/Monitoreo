const express = require('express');
const { Client } = require('pg'); // Importamos la librería de PostgreSQL

const app = express();
const PORT = 4000;

app.use(express.json());

// Configuración de CORS manual para permitir que tu React (puerto 5173) lea los datos
app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "http://localhost:5173");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
    next();
});


// Configuración de los datos de conexión a PostgreSQL
const client = new Client({
    host: 'monitoreo-postgres', // Nombre del contenedor de la BD en la red de Docker
    port: 5432,
    user: 'Monitor',
    password: 'C@r34dm1n!*2026',
    database: 'Monitoreo',
});

// Conectar a la Base de Datos e inicializar la tabla
client.connect()
    .then(async () => {
        console.log("💾 Conectado exitosamente a PostgreSQL");
        
        // Crear la tabla para el histórico de métricas si no existe
        const queryTabla = `
            CREATE TABLE IF NOT EXISTS metricas_sistema (
                id SERIAL PRIMARY KEY,
                fecha TIMESTAMP NOT NULL,
                cpu_uso NUMERIC(5,2) NOT NULL,
                ram_total NUMERIC(5,2) NOT NULL,
                ram_usada NUMERIC(5,2) NOT NULL
            );
        `;
        // tabla de usuarios dentro de la variable crearTablas
        const crearTablas = `
            -- (Tablas anteriores de servidores, metricas y alertas...)

            -- 4. Nueva Tabla para el Módulo de Accesos
            CREATE TABLE IF NOT EXISTS usuarios_sistema (
                id SERIAL PRIMARY KEY,
                nombre VARCHAR(100) NOT NULL,
                correo VARCHAR(100) UNIQUE NOT NULL,
                contrasena VARCHAR(255) NOT NULL,
                rol VARCHAR(20) NOT NULL DEFAULT 'Usuario' -- 'SuperAdmin', 'Admin', 'Usuario'
            );
        `;

        await client.query(queryTabla);
        console.log("📊 Tabla 'metricas_sistema' verificada/creada con éxito.");
    })
    .catch(err => console.error("❌ Error de conexión a PostgreSQL:", err.stack));

// 1. RUTA MODIFICADA: Ahora guarda directamente en la Base de Datos
app.post('/api/metricas', async (req, res) => {
    const { fecha, cpu_uso, ram_total, ram_usada } = req.body;

    try {
        const queryInsertar = `
            INSERT INTO metricas_sistema (fecha, cpu_uso, ram_total, ram_usada)
            VALUES ($1, $2, $3, $4);
        `;
        await client.query(queryInsertar, [fecha, cpu_uso, ram_total, ram_usada]);
        console.log(`📥 Métrica guardada en la BD con éxito (CPU: ${cpu_uso}%)`);
        
        res.status(201).json({ mensaje: "Métrica guardada en PostgreSQL con éxito" });
    } catch (error) {
        console.error("❌ Error al insertar en la BD:", error.message);
        res.status(500).json({ error: "Error interno al guardar en la base de datos" });
    }
});

// 2. RUTA MODIFICADA: Ahora consulta los datos reales de la BD
app.get('/api/metricas', async (req, res) => {
    try {
        const resultado = await client.query("SELECT * FROM metricas_sistema ORDER BY fecha DESC LIMIT 50;");
        res.json(resultado.rows);
    } catch (error) {
        console.error("❌ Error al consultar la BD:", error.message);
        res.status(500).json({ error: "Error al consultar la base de datos" });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Servidor API escuchando en el puerto ${PORT}`);
});
