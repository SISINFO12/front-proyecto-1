const { testConnection, query } = require('./config/db');

async function test() {
    console.log('🔍 Probando conexión a MySQL...');
    const conectado = await testConnection();
    
    if (!conectado) {
        console.log('❌ No se pudo conectar. Revisa tus credenciales.');
        return;
    }
    
    try {
        // Intentar listar las tablas
        const tablas = await query('SHOW TABLES');
        console.log('📊 Tablas encontradas:', tablas.length);
        console.log(tablas);
    } catch (error) {
        console.log('⚠️ La base de datos existe pero no hay tablas aún.');
        console.log('   Debes ejecutar primero el script SQL para crear las tablas.');
    }
}

test();