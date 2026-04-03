// Cargar datos del usuario
const usuario = JSON.parse(localStorage.getItem('usuario'));
if (!usuario) {
    window.location.href = '../index.html';
}

document.getElementById('nombre-usuario').textContent = `👨‍🎓 ${usuario.nombre}`;

// Función para cerrar sesión
function cerrarSesion() {
    eliminarToken();
    window.location.href = '../index.html';
}

// Cargar tareas
async function cargarTareas() {
    try {
        const tareas = await obtenerTareas();
        const lista = document.getElementById('tareas-lista');
        
        if (tareas.length === 0) {
            lista.innerHTML = '<p>No hay tareas pendientes</p>';
            return;
        }
        
        lista.innerHTML = tareas.map(tarea => `
            <div class="tarea-card">
                <div class="tarea-titulo">📝 ${tarea.titulo}</div>
                <div class="tarea-descripcion">${tarea.descripcion || 'Sin descripción'}</div>
                <div class="tarea-fecha">📅 Fecha límite: ${new Date(tarea.fecha_limite).toLocaleString()}</div>
                <div id="entrega-info-${tarea.id}"></div>
                <input type="file" id="archivo-${tarea.id}" accept=".pdf,.docx,.jpg,.png" style="margin-top: 10px;">
                <button class="btn-subir" onclick="subirArchivo(${tarea.id})" id="btn-${tarea.id}">Subir tarea</button>
                <div id="progress-${tarea.id}" class="progress-bar" style="display: none;">
                    <div id="progress-fill-${tarea.id}" class="progress-fill"></div>
                </div>
            </div>
        `).join('');
        
        // Verificar entregas existentes
        await verificarEntregas();
        
    } catch (error) {
        console.error('Error al cargar tareas:', error);
    }
}

// Verificar si ya hay entregas
async function verificarEntregas() {
    try {
        const entregas = await obtenerMisEntregas();
        
        entregas.forEach(entrega => {
            const btn = document.getElementById(`btn-${entrega.tarea_id}`);
            const infoDiv = document.getElementById(`entrega-info-${entrega.tarea_id}`);
            
            if (btn) {
                btn.textContent = 'Reemplazar tarea';
                infoDiv.innerHTML = `<div style="color: green; font-size: 12px;">✅ Última entrega: ${new Date(entrega.fecha_entrega).toLocaleString()}</div>`;
            }
        });
    } catch (error) {
        console.error('Error al verificar entregas:', error);
    }
}

// Subir archivo
async function subirArchivo(tareaId) {
    const fileInput = document.getElementById(`archivo-${tareaId}`);
    const archivo = fileInput.files[0];
    
    if (!archivo) {
        alert('Por favor selecciona un archivo');
        return;
    }
    
    // Validar tamaño (20 MB)
    if (archivo.size > 20 * 1024 * 1024) {
        alert('El archivo no puede superar los 20 MB');
        return;
    }
    
    // Validar formato
    const formatosPermitidos = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/jpeg', 'image/png'];
    if (!formatosPermitidos.includes(archivo.type)) {
        alert('Formato no permitido. Use PDF, DOCX, JPG o PNG');
        return;
    }
    
    const progressBar = document.getElementById(`progress-${tareaId}`);
    const progressFill = document.getElementById(`progress-fill-${tareaId}`);
    const btn = document.getElementById(`btn-${tareaId}`);
    
    progressBar.style.display = 'block';
    btn.disabled = true;
    
    // Simular progreso (el backend real lo manejaría con multer)
    let progreso = 0;
    const interval = setInterval(() => {
        progreso += 10;
        progressFill.style.width = `${progreso}%`;
        if (progreso >= 100) clearInterval(interval);
    }, 200);
    
    try {
        const respuesta = await subirEntrega(tareaId, archivo);
        clearInterval(interval);
        progressFill.style.width = '100%';
        
        alert('✅ Tarea subida exitosamente. Revisa tu correo de confirmación.');
        
        setTimeout(() => {
            progressBar.style.display = 'none';
            btn.disabled = false;
            cargarTareas(); // Recargar
        }, 1000);
        
    } catch (error) {
        clearInterval(interval);
        progressBar.style.display = 'none';
        btn.disabled = false;
        alert('Error al subir: ' + error.message);
    }
}

// Inicializar
cargarTareas();