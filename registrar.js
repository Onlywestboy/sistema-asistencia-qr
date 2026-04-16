const pool = require('./db'); // Importa la conexión que ya probaste
const bcrypt = require('bcryptjs');

async function crearUsuario() {
    const nombre = 'Valentin Admin';
    const correo = 'profesor@correo.com';
    const passwordClaro = '123456'; // Contraseña de prueba
    const rol = 'Administrador';

    // Encriptamos la contraseña antes de guardarla (Requerimiento RNF-08)
    const salt = await bcrypt.genSalt(10);
    const passwordEncriptada = await bcrypt.hash(passwordClaro, salt);

    try {
        const query = 'INSERT INTO usuarios (nombre, correo, password, rol) VALUES ($1, $2, $3, $4)';
        await pool.query(query, [nombre, correo, passwordEncriptada, rol]);
        console.log('✅ Usuario Administrador creado con éxito y contraseña encriptada.');
    } catch (err) {
        console.error('❌ Error al crear usuario:', err.message);
    } finally {
        await pool.end(); 
        // Cierra la conexión después de la operación
        process.exit();
    }
}

crearUsuario();