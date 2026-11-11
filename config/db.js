const { Pool } = require('pg');

const pool = new Pool({
  user: 'Monitor',
  host: 'monitoreo-postgres',
  database: 'Monitoreo',
  password: 'C@r34dm1n!*2026',
  port: 5432,
});

pool.connect((err, client, release) => {
  if (err) {
    console.error('❌ Error conectando a PostgreSQL:', err.message);
  } else {
    console.log('✅ Conexión exitosa a la base de datos Monitoreo');
    release();
  }
});

module.exports = pool;
