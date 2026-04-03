const { query } = require('../config/db');
const bcrypt = require('bcryptjs');

// Crear un nuevo usuario
async function crearUsuario(nombre, email, password, rol) {
    const hashedPassword = await bcrypt.hash(password, 10);
    const sql = 'INSERT INTO usuarios (nombre, email, password, rol) VALUES (?, ?, ?, ?)';
    const result = await query(sql, [nombre, email, hashedPassword, rol]);
    return result.insertId;
}

// Buscar usuario por email
async function buscarPorEmail(email) {
    const sql = 'SELECT * FROM usuarios WHERE email = ?';
    const rows = await query(sql, [email]);
    return rows[0];
}

// Buscar usuario por ID
async function buscarPorId(id) {
    const sql = 'SELECT id, nombre, email, rol, activo FROM usuarios WHERE id = ?';
    const rows = await query(sql, [id]);
    return rows[0];
}

// Verificar contraseña
async function verificarPassword(password, hashedPassword) {
    return await bcrypt.compare(password, hashedPassword);
}

module.exports = {
    crearUsuario,
    buscarPorEmail,
    buscarPorId,
    verificarPassword
};