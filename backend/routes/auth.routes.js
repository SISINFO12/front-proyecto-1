const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { verificarToken } = require('../middleware/auth');

// Ruta pública de registro
router.post('/register', authController.registrar);

// Ruta pública de login
router.post('/login', authController.login);

// Ruta protegida para obtener perfil
router.get('/perfil', verificarToken, authController.perfil);

module.exports = router;