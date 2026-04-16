const QRCode = require('qrcode');
const fs = require('fs');

// El contenido del QR (esto será el Token del requerimiento RF-12)
const datosAsistencia = {
    clase: "Programación XP",
    fecha: new Date().toISOString(),
    token: "token-seguro-12345"
};

const stringDatos = JSON.stringify(datosAsistencia);

// Generar el QR y guardarlo como imagen
QRCode.toFile('codigo_asistencia.png', stringDatos, {
    color: {
        dark: '#000000',  // Puntos negros
        light: '#FFFFFF' // Fondo blanco
    }
}, function (err) {
    if (err) throw err;
    console.log('✅ ¡Código QR generado con éxito como "codigo_asistencia.png"!');
});