// Mostrar tabs de login/registro
function mostrarTab(tab) {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const tabs = document.querySelectorAll('.tab-btn');
    
    if (tab === 'login') {
        loginForm.classList.add('active');
        registerForm.classList.remove('active');
        tabs[0].classList.add('active');
        tabs[1].classList.remove('active');
    } else {
        loginForm.classList.remove('active');
        registerForm.classList.add('active');
        tabs[0].classList.remove('active');
        tabs[1].classList.add('active');
    }
}

// Mostrar mensaje
function mostrarMensaje(mensaje, tipo) {
    const msgDiv = document.getElementById('mensaje');
    msgDiv.textContent = mensaje;
    msgDiv.className = `mensaje ${tipo}`;
    msgDiv.style.display = 'block';
    
    setTimeout(() => {
        msgDiv.style.display = 'none';
        msgDiv.className = 'mensaje';
    }, 3000);
}

// Registrar usuario
document.getElementById('register')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const nombre = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const rol = document.getElementById('register-rol').value;
    
    if (password.length < 6) {
        mostrarMensaje('La contraseña debe tener al menos 6 caracteres', 'error');
        return;
    }
    
    try {
        mostrarMensaje('Registrando usuario...', 'success');
        const respuesta = await registrarUsuario(nombre, email, password, rol);
        console.log('Respuesta registro:', respuesta);
        
        mostrarMensaje('✅ Registro exitoso. Ahora puedes iniciar sesión', 'success');
        
        // Limpiar formulario
        document.getElementById('register').reset();
        
        // Cambiar a login después de 2 segundos
        setTimeout(() => mostrarTab('login'), 2000);
        
    } catch (error) {
        console.error('Error en registro:', error);
        mostrarMensaje('❌ ' + error.message, 'error');
    }
});

// Iniciar sesión
document.getElementById('login')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    if (!email || !password) {
        mostrarMensaje('Por favor ingresa email y contraseña', 'error');
        return;
    }
    
    try {
        mostrarMensaje('Iniciando sesión...', 'success');
        
        const respuesta = await loginUsuario(email, password);
        console.log('Respuesta login:', respuesta);
        
        if (respuesta.token && respuesta.usuario) {
            guardarToken(respuesta.token);
            localStorage.setItem('usuario', JSON.stringify(respuesta.usuario));
            
            mostrarMensaje(`✅ Bienvenido ${respuesta.usuario.nombre}`, 'success');
            
            // Redirigir según el rol
            setTimeout(() => {
                if (respuesta.usuario.rol === 'profesor') {
                    console.log('Redirigiendo a panel de profesor');
                    window.location.href = 'pages/profesor.html';
                } else {
                    console.log('Redirigiendo a panel de estudiante');
                    window.location.href = 'pages/estudiante.html';
                }
            }, 1000);
        } else {
            mostrarMensaje('❌ Respuesta inválida del servidor', 'error');
        }
        
    } catch (error) {
        console.error('Error en login:', error);
        mostrarMensaje('❌ ' + error.message, 'error');
    }
});

// Verificar si ya está logueado al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    const usuario = localStorage.getItem('usuario');
    const token = obtenerToken();
    
    console.log('Verificando sesión:', { usuario: !!usuario, token: !!token });
    
    if (usuario && token) {
        const user = JSON.parse(usuario);
        console.log('Usuario logueado:', user);
        
        // Redirigir según el rol si estamos en index.html
        if (window.location.pathname.includes('index.html') || window.location.pathname === '/' || window.location.pathname.endsWith('/frontend/')) {
            if (user.rol === 'profesor') {
                window.location.href = 'pages/profesor.html';
            } else {
                window.location.href = 'pages/estudiante.html';
            }
        }
    }
});

// Función para cerrar sesión (para usar en las otras páginas)
function cerrarSesion() {
    eliminarToken();
    window.location.href = '../index.html';
}