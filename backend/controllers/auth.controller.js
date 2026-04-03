const usuarioModel = require('../models/usuario.model');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Registrar nuevo usuario
async function registrar(req, res) {
    try {
        const { nombre, email, password, rol } = req.body;
        
        console.log('📝 Intentando registrar:', { nombre, email, rol });
        
        // Validar campos requeridos
        if (!nombre || !email || !password || !rol) {
            return res.status(400).json({ mensaje: 'Todos los campos son requeridos' });
        }
        
        // Validar rol
        if (!['estudiante', 'profesor'].includes(rol)) {
            return res.status(400).json({ mensaje: 'Rol inválido' });
        }
        
        // Validar longitud de contraseña
        if (password.length < 6) {
            return res.status(400).json({ mensaje: 'La contraseña debe tener al menos 6 caracteres' });
        }
        
        // Verificar si el email ya existe
        const usuarioExistente = await usuarioModel.buscarPorEmail(email);
        if (usuarioExistente) {
            return res.status(400).json({ mensaje: 'El correo electrónico ya está registrado' });
        }
        
        // Crear usuario
        const usuarioId = await usuarioModel.crearUsuario(nombre, email, password, rol);
        
        console.log('✅ Usuario registrado con ID:', usuarioId);
        
        res.status(201).json({
            mensaje: 'Usuario registrado exitosamente',
            usuario: {
                id: usuarioId,
                nombre,
                email,
                rol
            }
        });
        
    } catch (error) {
        console.error('❌ Error en registro:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor: ' + error.message });
    }
}

// Iniciar sesión
async function login(req, res) {
    try {
        const { email, password } = req.body;
        
        console.log('🔑 Intentando login:', { email });
        
        // Validar campos
        if (!email || !password) {
            return res.status(400).json({ mensaje: 'Correo y contraseña son requeridos' });
        }
        
        // Buscar usuario
        const usuario = await usuarioModel.buscarPorEmail(email);
        if (!usuario) {
            return res.status(401).json({ mensaje: 'Credenciales inválidas' });
        }
        
        // Verificar si está activo
        if (!usuario.activo) {
            return res.status(401).json({ mensaje: 'Usuario deshabilitado. Contacte al administrador' });
        }
        
        // Verificar contraseña
        const passwordValido = await usuarioModel.verificarPassword(password, usuario.password);
        if (!passwordValido) {
            return res.status(401).json({ mensaje: 'Credenciales inválidas' });
        }
        
        // Generar token JWT
        const token = jwt.sign(
            { id: usuario.id, email: usuario.email, rol: usuario.rol },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );
        
        console.log('✅ Login exitoso para:', email);
        
        res.json({
            mensaje: 'Inicio de sesión exitoso',
            token,
            usuario: {
                id: usuario.id,
                nombre: usuario.nombre,
                email: usuario.email,
                rol: usuario.rol
            }
        });
        
    } catch (error) {
        console.error('❌ Error en login:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor: ' + error.message });
    }
}

// Obtener perfil del usuario autenticado
async function perfil(req, res) {
    try {
        const usuario = await usuarioModel.buscarPorId(req.usuario.id);
        if (!usuario) {
            return res.status(404).json({ mensaje: 'Usuario no encontrado' });
        }
        res.json(usuario);
    } catch (error) {
        console.error('Error en perfil:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor' });
    }
}

module.exports = {
    registrar,
    login,
    perfil
};