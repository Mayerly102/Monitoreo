const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// 1. GET /api/usuarios -> Listar todos los usuarios con su rol
router.get('/', async (req, res) => {
  try {
    const query = `
      SELECT 
        u.id, 
        u.nombre, 
        u.email, 
        u.cargo, 
        u.activo, 
        u.ultimo_acceso,
        u.rol_id,
        r.codigo AS rol_codigo,
        r.nombre AS rol_nombre,
        r.icono AS rol_icono
      FROM usuarios u
      INNER JOIN roles r ON u.rol_id = r.id
      ORDER BY u.id ASC
    `;
    const resultado = await pool.query(query);
    res.json(resultado.rows);
  } catch (error) {
    console.error('❌ Error al listar usuarios:', error.message);
    res.status(500).json({ message: 'Error al obtener la lista de usuarios.' });
  }
});

// 2. GET /api/usuarios/roles -> Obtener los 3 roles disponibles para el formulario
router.get('/roles', async (req, res) => {
  try {
    const resultado = await pool.query('SELECT id, codigo, nombre, icono FROM roles ORDER BY id ASC');
    res.json(resultado.rows);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener los roles.' });
  }
});


// 3. POST /api/usuarios -> Crear un nuevo usuario
router.post('/', async (req, res) => {
  const { nombre, email, password, cargo, rol_id } = req.body;

  try {
    const query = `
      INSERT INTO usuarios (nombre, email, password, cargo, rol_id, activo)
      VALUES ($1, $2, $3, $4, $5, TRUE)
      RETURNING id, nombre, email, cargo, rol_id, activo
    `;
    const resultado = await pool.query(query, [nombre, email, password, cargo, rol_id]);
    res.status(201).json(resultado.rows[0]);
  } catch (error) {
    if (error.code === '23505') {
      return res.status(400).json({ message: 'Ese correo electrónico ya está registrado.' });
    }
    console.error('❌ Error al crear usuario:', error.message);
    res.status(500).json({ message: 'Error interno al crear el usuario.' });
  }
});

// 4. PUT /api/usuarios/:id/rol -> Cambiar el rol de un usuario
router.put('/:id/rol', async (req, res) => {
  const { id } = req.params;
  const { rol_id } = req.body;

  try {
    await pool.query('UPDATE usuarios SET rol_id = $1 WHERE id = $2', [rol_id, id]);
    res.json({ message: 'Rol actualizado correctamente.' });
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar el rol.' });
  }
});

// 5. PUT /api/usuarios/:id/estado -> Activar o suspender usuario (sin borrar historial)
router.put('/:id/estado', async (req, res) => {
  const { id } = req.params;
  const { activo } = req.body;

  try {
    await pool.query('UPDATE usuarios SET activo = $1 WHERE id = $2', [activo, id]);
    res.json({ message: `Usuario ${activo ? 'activado' : 'suspendido'} correctamente.` });
  } catch (error) {
    res.status(500).json({ message: 'Error al cambiar el estado del usuario.' });
  }
});

module.exports = router;
