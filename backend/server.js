const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');
const { testConnection } = require('./config/db');

// Importar rutas
const authRoutes = require('./routes/auth.routes');

dotenv.config();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

const PORT = process.env.PORT || 3000;

async function iniciarServidor() {
    console.log('🔍 Verificando conexión a la base de datos...');
    const dbConnected = await testConnection();
    
    if (!dbConnected) {
        console.error('❌ No se pudo conectar a la base de datos.');
        process.exit(1);
    }
    
    // Rutas de la API
    app.use('/api/auth', authRoutes);
    
    // Ruta de prueba
    app.get('/api/health', (req, res) => {
        res.json({ 
            status: 'OK', 
            message: 'Servidor funcionando correctamente',
            timestamp: new Date()
        });
    });
    
    // Ruta raíz
    app.get('/', (req, res) => {
        res.json({ 
            message: 'API de Plataforma Educativa',
            endpoints: {
                registro: 'POST /api/auth/register',
                login: 'POST /api/auth/login',
                health: 'GET /api/health'
            }
        });
    });
    
    app.listen(PORT, () => {
        console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
        console.log(`📝 API disponible en: http://localhost:${PORT}/api`);
        console.log(`🔐 Registro: POST http://localhost:${PORT}/api/auth/register`);
        console.log(`🔑 Login: POST http://localhost:${PORT}/api/auth/login`);
    });
}

// Manejar errores no capturados
process.on('unhandledRejection', (error) => {
    console.error('Error no manejado:', error);
});

iniciarServidor();