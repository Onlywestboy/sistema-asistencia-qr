const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'asistencia_db',
  password: 'Pepino12', // <-- IMPORTANTE: Pon la que usaste en la instalación
  port: 5432,
});

// Prueba rápida de conexión
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('❌ Error de conexión:', err.stack);
  } else {
    console.log('✅ ¡Conexión exitosa! Base de datos conectada correctamente.');
  }
});

module.exports = pool;