// ============================================
// 🏗️ APP DE CHECKLIST CONSTRUCTIVO
// ============================================

// Array donde guardamos todas las tareas
let tareas = [];

// ============================================
// 📌 FUNCIÓN: Agregar una nueva tarea
// ============================================
function agregarTarea() {
    const nombre = document.getElementById('nombre-tarea').value.trim();
    const categoria = document.getElementById('categoria-tarea').value;

    // Validación
    if (!nombre) {
        alert('⚠️ Por favor escribe el nombre de la tarea');
        return;
    }

    // Crear objeto de tarea
    const nuevaTarea = {
        id: Date.now(),          // ID único basado en tiempo
        nombre: nombre,
        categoria: categoria,
        completada: false,
        fotos: [],               // Array de fotos en base64
        fecha: new Date().toLocaleDateString('es-MX')
    };

    // Agregar al array
    tareas.push(nuevaTarea);

    // Limpiar input
    document.getElementById('nombre-tarea').value = '';

    // Guardar y renderizar
    guardarEnStorage();
    renderizarTareas();
    actualizarProgreso();
}

// ============================================
// 🎨 FUNCIÓN: Renderizar todas las tareas en pantalla
// ============================================
function renderizarTareas() {
    const contenedor = document.getElementById('contenedor-tareas');

    if (tareas.length === 0) {
        contenedor.innerHTML = '<p style="color:#999; text-align:center; padding:20px;">📭 No hay tareas aún. ¡Agrega la primera!</p>';
        return;
    }

    contenedor.innerHTML = tareas.map(tarea => `
        <div class="tarea-card ${tarea.completada ? 'completada' : 'pendiente'}" id="card-${tarea.id}">
            
            <!-- Encabezado de la tarea -->
            <div class="tarea-header">
                <div>
                    <span class="tarea-titulo">
                        ${tarea.completada ? '✅' : '⏳'} ${tarea.nombre}
                    </span>
                    <br>
                    <small style="color:#777">📅 ${tarea.fecha}</small>
                </div>
                <span class="tarea-categoria">${obtenerEtiqueta(tarea.categoria)}</span>
            </div>

            <!-- Botones de acción -->
            <div class="tarea-acciones">
                <button 
                    class="btn-completar ${tarea.completada ? 'si-completada' : 'no-completada'}"
                    onclick="toggleCompletar(${tarea.id})">
                    ${tarea.completada ? '✅ Completada' : '❌ Pendiente'}
                </button>

                <button class="btn-foto" onclick="abrirSelectorFoto(${tarea.id})">
                    📸 Subir Foto (${tarea.fotos.length})
                </button>

                <button class="btn-eliminar" onclick="eliminarTarea(${tarea.id})">
                    🗑️ Eliminar
                </button>
            </div>

            <!-- Input oculto para subir foto -->
            <input 
                type="file" 
                id="foto-input-${tarea.id}"
                class="input-foto"
                accept="image/*"
                multiple
                onchange="subirFoto(event, ${tarea.id})">

            <!-- Galería de fotos -->
            ${tarea.fotos.length > 0 ? `
                <div class="galeria-fotos">
                    ${tarea.fotos.map((foto, index) => `
                        <img 
                            src="${foto}" 
                            alt="Evidencia ${index + 1}"
                            onclick="verFoto('${foto}')"
                            title="Foto ${index + 1} - Click para ampliar">
                    `).join('')}
                </div>
            ` : ''}

        </div>
    `).join('');
}

// ============================================
// ✅ FUNCIÓN: Marcar/desmarcar tarea como completada
// ============================================
function toggleCompletar(id) {
    const tarea = tareas.find(t => t.id === id);
    if (tarea) {
        tarea.completada = !tarea.completada;
        guardarEnStorage();
        renderizarTareas();
        actualizarProgreso();
    }
}

// ============================================
// 📸 FUNCIÓN: Abrir selector de archivo
// ============================================
function abrirSelectorFoto(id) {
    document.getElementById(`foto-input-${id}`).click();
}

// ============================================
// 📸 FUNCIÓN: Procesar y guardar fotos subidas
// ============================================
function subirFoto(event, id) {
    const archivos = event.target.files;
    const tarea = tareas.find(t => t.id === id);

    if (!tarea || archivos.length === 0) return;

    // Procesar cada archivo seleccionado
    Array.from(archivos).forEach(archivo => {
        // Validar que sea imagen
        if (!archivo.type.startsWith('image/')) {
            alert('⚠️ Solo se permiten archivos de imagen');
            return;
        }

        // Validar tamaño (máximo 5MB)
        if (archivo.size > 5 * 1024 * 1024) {
            alert('⚠️ La imagen no debe superar 5MB');
            return;
        }

        // Convertir a base64 para guardar
        const reader = new FileReader();
        reader.onload = function(e) {
            tarea.fotos.push(e.target.result);
            guardarEnStorage();
            renderizarTareas();
        };
        reader.readAsDataURL(archivo);
    });
}

// ============================================
// 🔍 FUNCIÓN: Ver foto ampliada en modal
// ============================================
function verFoto(src) {
    document.getElementById('foto-ampliada').src = src;
    document.getElementById('modal-foto').classList.remove('oculto');
}

// ============================================
// ✖️ FUNCIÓN: Cerrar modal de foto
// ============================================
function cerrarModal() {
    document.getElementById('modal-foto').classList.add('oculto');
}

// ============================================
// 🗑️ FUNCIÓN: Eliminar una tarea
// ============================================
function eliminarTarea(id) {
    if (confirm('¿Estás seguro de eliminar esta tarea?')) {
        tareas = tareas.filter(t => t.id !== id);
        guardarEnStorage();
        renderizarTareas();
        actualizarProgreso();
    }
}

// ============================================
// 📊 FUNCIÓN: Actualizar barra de progreso
// ============================================
function actualizarProgreso() {
    const total = tareas.length;
    const completadas = tareas.filter(t => t.completada).length;
    const porcentaje = total === 0 ? 0 : Math.round((completadas / total) * 100);

    document.getElementById('barra-relleno').style.width = porcentaje + '%';
    document.getElementById('texto-progreso').textContent = 
        `Progreso: ${porcentaje}% (${completadas}/${total} tareas completadas)`;
}

// ============================================
// 💾 FUNCIÓN: Guardar en LocalStorage
// ============================================
function guardarEnStorage() {
    localStorage.setItem('checklist-constructivo', JSON.stringify(tareas));
}

// ============================================
// 📂 FUNCIÓN: Cargar desde LocalStorage
// ============================================
function cargarDesdeStorage() {
    const datos = localStorage.getItem('checklist-constructivo');
    if (datos) {
        tareas = JSON.parse(datos);
    }
    renderizarTareas();
    actualizarProgreso();
}

// ============================================
// 🏷️ FUNCIÓN: Obtener etiqueta de categoría
// ============================================
function obtenerEtiqueta(categoria) {
    const etiquetas = {
        'cimentacion': '🏚️ Cimentación',
        'estructura': '🏛️ Estructura',
        'mamposteria': '🧱 Mampostería',
        'instalaciones': '⚡ Instalaciones',
        'acabados': '🎨 Acabados',
        'otros': '📦 Otros'
    };
    return etiquetas[categoria] || categoria;
}

// ============================================
// 🚀 INICIAR LA APP AL CARGAR LA PÁGINA
// ============================================
window.onload = function() {
    cargarDesdeStorage();
};

// Cerrar modal al hacer click fuera
document.addEventListener('click', function(e) {
    if (e.target.id === 'modal-foto') {
        cerrarModal();
    }
});