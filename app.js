const express = require('express');
const QRCode = require('qrcode');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const pool = require('./db');
const path = require('path');

const app = express();

// --- CONFIGURACIÓN ---
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use(session({
    secret: 'mi_secreto_super_seguro',
    resave: false,
    saveUninitialized: false
}));

// --- RUTA DE LOGIN (RF-01) ---
app.post('/login', async (req, res) => {
    const { correo, password } = req.body;
    try {
        const resultado = await pool.query('SELECT * FROM usuarios WHERE correo = $1', [correo]);

        if (resultado.rows.length > 0) {
            const usuario = resultado.rows[0];
            const esValida = await bcrypt.compare(password, usuario.password);

            if (esValida) {
                req.session.usuarioId = usuario.id;
                req.session.rol = usuario.rol;
                return res.json({ mensaje: 'success', rol: usuario.rol });
            }
        }
        res.status(401).json({ mensaje: 'Correo o contraseña incorrectos' });
    } catch (err) {
        console.error(err);
        res.status(500).send('Error en el servidor');
    }
});

// --- RUTA PARA GENERAR EL QR (RF-09) ---
app.get('/ver-qr', async (req, res) => {
    try {
        // IP de tu computadora (según tu imagen es la .73)
        const miIP = '192.168.1.73'; 
        const urlAsistencia = 'http://' + miIP + ':3000/registrar-asistencia';
        
        const qrImagen = await QRCode.toDataURL(urlAsistencia);
        const img = Buffer.from(qrImagen.split(',')[1], 'base64');
        
        res.writeHead(200, { 'Content-Type': 'image/png' });
        res.end(img);
    } catch (err) {
        console.error(err);
        res.status(500).send('Error al generar el QR');
    }
});

// --- RUTA PARA REGISTRAR ASISTENCIA (RF-12) ---
// Esta es la ruta que el celular abrirá al escanear
app.get('/registrar-asistencia', async (req, res) => {
    try {
        // 1. Verificamos la consulta con el esquema 'public'
        // Usamos IDs que seguramente ya existan (1 y 1)
        const consulta = 'INSERT INTO public.asistencias (estudiante_id, sesion_id, fecha_registro) VALUES ($1, $2, NOW())';
        
        await pool.query(consulta, [1, 1]);

        res.send(`
            <div style="text-align:center; font-family:sans-serif; margin-top:50px;">
                <h1 style="color:#27ae60;">✅ ¡ASISTENCIA GRABADA!</h1>
                <p>El dato ya está en tu base de datos de PostgreSQL.</p>
                <a href="/ver-qr" style="color:#2980b9;">Volver a generar QR</a>
            </div>
        `);
    } catch (err) {
        // Esto imprimirá el error real en tu terminal de VS Code para que lo leas
        console.error("--- ERROR EN POSTGRESQL ---");
        console.error(err.message);
        res.status(500).send('Error en el servidor. Mira la terminal de VS Code.');
    }
});
// --- INICIO DEL SERVIDOR ---
app.listen(3000, () => {
    console.log('🚀 Servidor corriendo en http://localhost:3000');
    console.log('📱 QR disponible para la red local en la IP: 192.168.1.73');
});