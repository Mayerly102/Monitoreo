const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    // 1. Buscar al usuario activo y unirlo con su rol
    const query = `
      SELECT 
        u.id, 
        u.nombre, 
        u.email, 
        u.password, 
        u.cargo,
        r.codigo AS rol, 
        r.nombre AS rol_nombre,
        r.icono AS rol_icono
      FROM usuarios u
      INNER JOIN roles r ON u.rol_id = r.id
      WHERE u.email = $1 AND u.activo = TRUE
    `;

    const resultado = await pool.query(query, [email]);

    // 2. Validar si el correo existe o está inactivo
    if (resultado.rows.length === 0) {
      return res.status(401).json({ 
        message: 'Usuario no encontrado o cuenta desactivada.' 
      });
    }

    const usuario = resultado.rows[0];

    // 3. Validar la contraseña
    if (usuario.password !== password) {
      return res.status(401).json({ 
        message: 'Contraseña incorrecta.' 
      });
    }

    // 4. Registrar la fecha y hora del último acceso
    await pool.query(
      'UPDATE usuarios SET ultimo_acceso = CURRENT_TIMESTAMP WHERE id = $1',
      [usuario.id]
    );

    // 5. Eliminar la contraseña antes de enviar los datos al frontend
    delete usuario.password;

    // 6. Responder al frontend con el token y los datos del rol
    res.json({
      token: `token-sesion-${usuario.id}-${Date.now()}`,
      usuario: usuario
    });

  } catch (error) {
    console.error('❌ Error en el login:', error.message);
    res.status(500).json({ 
      message: 'Error interno al consultar la base de datos.' 
    });
  }
});

module.exports = router;
