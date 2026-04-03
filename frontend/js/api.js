// Configuración de la API
const API_URL = 'http://localhost:3000/api';

// Guardar token en localStorage
function guardarToken(token) {
    localStorage.setItem('token', token);
}

// Obtener token
function obtenerToken() {
    return localStorage.getItem('token');
}

// Eliminar token (logout)
function eliminarToken() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
}

// Función genérica para peticiones fetch
async function peticionAPI(endpoint, metodo = 'GET', datos = null, necesitaAuth = true) {
    const headers = {
        'Content-Type': 'application/json'
    };
    
    if (necesitaAuth) {
        const token = obtenerToken();
        if (!token) {
            throw new Error('No autenticado');
        }
        headers['Authorization'] = `Bearer ${token}`;
    }
    
    const config = {
        method: metodo,
        headers: headers
    };
    
    if (datos && (metodo === 'POST' || metodo === 'PUT')) {
        config.body = JSON.stringify(datos);
    }
    
    try {
        const response = await fetch(`${API_URL}${endpoint}`, config);
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.mensaje || 'Error en la petición');
        }
        
        return await response.json();
    } catch (error) {
        console.error('Error en petición API:', error);
        throw error;
    }
}

// Funciones de autenticación
async function registrarUsuario(nombre, email, password, rol) {
    return peticionAPI('/auth/register', 'POST', {
        nombre,
        email,
        password,
        rol
    }, false);
}

async function loginUsuario(email, password) {
    return peticionAPI('/auth/login', 'POST', {
        email,
        password
    }, false);
}

// Funciones para tareas (profesor)
async function crearTarea(tarea) {
    return peticionAPI('/tareas', 'POST', tarea);
}

async function obtenerTareas(cursoId = null) {
    const endpoint = cursoId ? `/tareas?cursoId=${cursoId}` : '/tareas';
    return peticionAPI(endpoint);
}

// Funciones para entregas (estudiante)
async function subirEntrega(tareaId, archivo) {
    const formData = new FormData();
    formData.append('archivo', archivo);
    formData.append('tareaId', tareaId);
    
    const token = obtenerToken();
    const response = await fetch(`${API_URL}/entregas`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`
        },
        body: formData
    });
    
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.mensaje || 'Error al subir archivo');
    }
    
    return await response.json();
}

async function obtenerMisEntregas() {
    return peticionAPI('/entregas/mis-entregas');
}