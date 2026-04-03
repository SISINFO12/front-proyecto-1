const jwt = require('jsonwebtoken');
const { query } = require('../config/db');

// Middleware para verificar token
const verificarToken = async (req, res, next) => {
    const token = req.headers['authorization']?.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ mensaje: 'Acceso denegado. Token requerido.' });
    }
    
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const usuario = await query('SELECT id, nombre, email, rol FROM usuarios WHERE id = ? AND activo = true', [decoded.id]);
        
        if (usuario.length === 0) {
            return res.status(401).json({ mensaje: 'Usuario no encontrado o inactivo.' });
        }
        
        req.usuario = usuario[0];
        next();
    } catch (error) {
        return res.status(401).json({ mensaje: 'Token inválido o expirado.' });
    }
};

// Middleware para verificar rol de profesor
const esProfesor = (req, res, next) => {
    if (req.usuario.rol !== 'profesor' && req.usuario.rol !== 'administrador') {
        return res.status(403).json({ mensaje: 'Acceso denegado. Se requiere rol de profesor.' });
    }
    next();
};

// Middleware para verificar rol de estudiante
const esEstudiante = (req, res, next) => {
    if (req.usuario.rol !== 'estudiante') {
        return res.status(403).json({ mensaje: 'Acceso denegado. Se requiere rol de estudiante.' });
    }
    next();
};

module.exports = { verificarToken, esProfesor, esEstudiante };