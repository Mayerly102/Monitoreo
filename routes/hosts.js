const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// GET /api/hosts -> Listar todos los servidores registrados
router.get('/', async (req, res) => {
  try {
    const resultado = await pool.query('SELECT * FROM hosts ORDER BY id ASC');
    res.json(resultado.rows);
  } catch (error) {
    res.status(500).json({ message: 'Error al consultar los servidores.' });
  }
});

// POST /api/hosts -> Registrar un nuevo servidor y generar su token de agente
router.post('/', async (req, res) => {
  const { nombre, ip, sistema_operativo } = req.body;
  // Generamos un token único sencillo para identificar el agente
  const token_agente = `TOKEN-${Date.now().toString(36).toUpperCase()}`;

  try {
    const query = `
      INSERT INTO hosts (nombre, ip, sistema_operativo, token_agente, activo)
      VALUES ($1, $2, $3, $4, TRUE)
      RETURNING *
    `;
    const resultado = await pool.query(query, [nombre, ip, sistema_operativo, token_agente]);
    res.status(201).json(resultado.rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Error al registrar el servidor.' });
  }
});

module.exports = router;
