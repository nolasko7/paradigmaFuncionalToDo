// --- Importaciones IMPURAS ---
import promptSync from 'prompt-sync';
import { randomUUID } from 'crypto'; // Para generar IDs únicos

// --- Importaciones PURAS ---
import { crearTarea, actualizarTarea, ESTADOS, DIFICULTADES } from './Tarea.js';
import { 
  agregarTarea, 
  eliminarTarea, 
  reemplazarTareaEnLista, 
  filtrarPorEstado, 
  buscarPorTitulo 
} from './ServiciosDeTarea.js';

// --- Configuración IMPURA ---
const prompt = promptSync({ sigint: true });

// --- ESTADO DE LA APLICACIÓN ---
// Usamos 'let' porque la vamos a REEMPLAZAR, no a mutar.
let estadoApp = [];

// =================================================================
// SECCIÓN DE FUNCIONES IMPURAS (I/O)
// =================================================================

/**
 * [IMPURA]
 * Función auxiliar para mostrar una tarea en consola.
 */
function mostrarTarea(tarea) {
  console.log('---------------------------');
  console.log(`ID: ${tarea.id}`);
  console.log(`Título: ${tarea.titulo}`);
  console.log(`Descripción: ${tarea.descripcion}`);
  console.log(`Estado: ${tarea.estado}`);
  console.log(`Dificultad: ${tarea.dificultad}`);
  console.log(`Creación: ${tarea.creacion.toLocaleString('es-AR')}`);
  console.log(`Última Edición: ${tarea.ultimaEdicion.toLocaleString('es-AR')}`);
  if (tarea.vencimiento) {
    console.log(`Vencimiento: ${tarea.vencimiento.toLocaleDateString('es-AR')}`);
  }
}

/**
 * [IMPURA]
 * Orquesta la creación de una tarea pidiendo todos los datos.
 * Esta es la versión DETALLADA de la función.
 */
function solicitarCrearTarea() {
  console.clear();
  console.log('--- Nueva Tarea ---');
  
  // La obtenemos ANTES de preguntar, para la validación del vencimiento.
  const fechaCreacion = new Date();
  
  // Recolección de datos (Impuro)
  const props = {
    titulo: _solicitarTitulo(),
    descripcion: _solicitarDescripcion(),
    dificultad: _solicitarDificultad(),
    vencimiento: _solicitarFechaVencimiento(fechaCreacion),
    // El estado se asignará por defecto (PENDIENTE) en la función pura
  };

  // Generación de dependencias impuras (ID)
  const id = randomUUID();

  try {
    // Llamada a la lógica PURA
    // Aquí es donde las precondiciones se evaluan por segunda vez.
    const nuevaTarea = crearTarea(props, id, fechaCreacion);
    
    estadoApp = agregarTarea(estadoApp, nuevaTarea);

    console.log('\n¡Tarea creada exitosamente!');
    mostrarTarea(nuevaTarea);

  } catch (error) {
    // Manejo de errores (Impuro)
    console.error(`Error inesperado al crear la tarea: ${error.message}`);
  }
}
/**
 * [IMPURA]
 * Pide un filtro y muestra las tareas.
 */
function solicitarVerTareas() {
  console.clear();
  console.log('¿Qué tareas desea ver?');
  console.log('1. Todas');
  console.log(`2. ${ESTADOS.PENDIENTE}`);
  console.log(`3. ${ESTADOS.EN_CURSO}`);
  console.log(`4. ${ESTADOS.TERMINADA}`);
  console.log(`5. ${ESTADOS.CANCELADA}`);
  const opcion = prompt('Seleccione una opción [1]: ', '1');
  let estadoFiltro = 'Todas';

  switch (opcion) {
    case '1': estadoFiltro = 'Todas'; break;
    case '2': estadoFiltro = ESTADOS.PENDIENTE; break;
    case '3': estadoFiltro = ESTADOS.EN_CURSO; break;
    case '4': estadoFiltro = ESTADOS.TERMINADA; break;
    case '5': estadoFiltro = ESTADOS.CANCELADA; break;
    default: console.log('Opción no válida.'); return;
  }
  
  // Llamada a la lógica PURA
  const tareasAMostrar = filtrarPorEstado(estadoApp, estadoFiltro);
  
  // Impuro)
  if (tareasAMostrar.length === 0) {
    console.log(`No hay tareas para mostrar en estado "${estadoFiltro}".`);
  } else {
    console.log(`--- Tareas ${estadoFiltro} (${tareasAMostrar.length}) ---`);
    tareasAMostrar.forEach(mostrarTarea);
  }
}

/**
 * [IMPURA]
 * Pide un título al usuario hasta que cumpla las validaciones de I/O.
 */
function _solicitarTitulo() {
  let titulo;
  let esValido = false;
  do {
    titulo = prompt('1. Título (max 100 chars): ');
    if (!titulo || titulo.trim().length === 0) {
      console.log('Error: El título no puede estar vacío.');
    } else if (titulo.length > 100) {
      console.log('Error: El título excede los 100 caracteres.');
    } else {
      esValido = true;
    }
  } while (!esValido);
  return titulo.trim();
}

/**
 * [IMPURA]
 * Pide una descripción al usuario hasta que cumpla las validaciones de I/O.
 */
function _solicitarDescripcion() {
  let descripcion;
  let esValido = false;
  do {
    descripcion = prompt('2. Descripción (opcional, max 500 chars): ');
    if (descripcion.length > 500) {
      console.log('Error: La descripción excede los 500 caracteres.');
    } else {
      esValido = true;
    }
  } while (!esValido);
  return descripcion;
}

/**
 * [IMPURA]
 * Pide una dificultad al usuario hasta que elija una opción válida.
 * Mapea la entrada (1, 2, 3) al string correspondiente del modelo.
 */
function _solicitarDificultad() {
  let dificultadStr;
  let esValido = false;
  do {
    console.log('3. Dificultad:');
    console.log(`[1] ${DIFICULTADES.FACIL} (Default)`);
    console.log(`[2] ${DIFICULTADES.MEDIO}`);
    console.log(`[3] ${DIFICULTADES.DIFICIL}`);
    const input = prompt('Seleccione [1]: ');

    if (input === '' || input === '1') {
      dificultadStr = DIFICULTADES.FACIL;
      esValido = true;
    } else if (input === '2') {
      dificultadStr = DIFICULTADES.MEDIO;
      esValido = true;
    } else if (input === '3') {
      dificultadStr = DIFICULTADES.DIFICIL;
      esValido = true;
    } else {
      console.log('Error: Opción no válida. Intente nuevamente.');
    }
  } while (!esValido); // Repite si la opción fue inválida
  
  console.log(`Dificultad seleccionada: ${dificultadStr}`);
  return dificultadStr;
}

/**
 * [IMPURA]
 * Pide una fecha de vencimiento hasta que sea válida (o nula).
 * @param {Date} fechaCreacion - Se usa para validar que el vencimiento no sea en el pasado.
 */
function _solicitarFechaVencimiento(fechaCreacion) {
  const resp = prompt('4. ¿Desea agregar fecha de vencimiento? (S/N): ', 'N').toUpperCase();
  if (resp !== 'S') {
    return null; // El usuario no quiere fecha
  }
  
  let vencimiento;
  let esValida = false;
  // Usamos la fecha de creación (sin hora) como referencia de "hoy"
  const hoy = new Date(fechaCreacion).setHours(0, 0, 0, 0);

  do {
    try {
      console.log('--- Ingrese la fecha de vencimiento ---');
      const year = prompt('Año (YYYY): ');
      const month = prompt('Mes (1-12): ');
      const day = prompt('Día (1-31): ');
      
      // Validamos que sean números
      if (isNaN(year) || isNaN(month) || isNaN(day) || !year || !month || !day) {
        throw new Error('Fecha inválida. Ingrese solo números para año, mes y día.');
      }

      // Creamos la fecha (mes es 0-indexado)
      vencimiento = new Date(year, month - 1, day);
      
      // Verificamos si la fecha es válida (ej: no es 30 de Feb)
      if (isNaN(vencimiento.getTime())) {
         throw new Error('Fecha inválida. Verifique los datos (ej: mes 13 o día 31 en Feb).');
      }
      
      // Comparamos solo la fecha, ignorando la hora
      const vencimientoSinHora = new Date(vencimiento).setHours(0, 0, 0, 0);

      if (vencimientoSinHora < hoy) {
        throw new Error('La fecha de vencimiento no puede ser anterior al día de hoy.');
      }
      
      esValida = true; // Si llegamos aquí, la fecha es válida

    } catch (error) {
      console.log(`Error: ${error.message}. Intente nuevamente.`);
    }
  } while (!esValida); // Repite si la fecha fue inválida
  
  console.log(`Vencimiento seleccionado: ${vencimiento.toLocaleDateString('es-AR')}`);
  return vencimiento;
}

/**
 * [IMPURA]
 * Pide una nueva descripción (o 'undefined' si no se cambia).
 * @param {string} valorActual - La descripción actual para mostrar.
 * @returns {string | undefined} La nueva descripción o undefined.
 */
function _solicitarNuevaDescripcion(valorActual) {
  let descripcion;
  let esValido = false;
  do {
    console.log(`Descripción actual: "${valorActual || '(Sin descripción)'}"`);
    descripcion = prompt('Nueva descripción (Enter para no cambiar): ');

    if (descripcion === '') {
      return undefined; // No se cambia
    }
    if (descripcion.length > 500) {
      console.log('Error: La descripción excede los 500 caracteres.');
    } else {
      esValido = true;
    }
  } while (!esValido);
  return descripcion;
}

/**
 * [IMPURA]
 * Pide un nuevo estado (o 'undefined' si no se cambia).
 * @param {string} valorActual - El estado actual para mostrar.
 * @returns {string | undefined} El nuevo estado o undefined.
 */
function _solicitarNuevoEstado(valorActual) {
  let nuevoEstado;
  let esValido = false;
  do {
    console.log('--- Nuevo Estado ---');
    console.log(`[1] ${ESTADOS.PENDIENTE}`);
    console.log(`[2] ${ESTADOS.EN_CURSO}`);
    console.log(`[3] ${ESTADOS.TERMINADA}`);
    console.log(`[4] ${ESTADOS.CANCELADA}`);
    console.log(`[ENTER] No cambiar [${valorActual}]`);
    const input = prompt('Seleccione una opción: ');

    switch(input) {
      case '': return undefined; // No se cambia
      case '1': nuevoEstado = ESTADOS.PENDIENTE; esValido = true; break;
      case '2': nuevoEstado = ESTADOS.EN_CURSO; esValido = true; break;
      case '3': nuevoEstado = ESTADOS.TERMINADA; esValido = true; break;
      case '4': nuevoEstado = ESTADOS.CANCELADA; esValido = true; break;
      default: console.log('Error: Opción no válida. Intente nuevamente.');
    }
  } while (!esValido);
  console.log(`Nuevo estado: ${nuevoEstado}`);
  return nuevoEstado;
}

/**
 * [IMPURA]
 * Pide una nueva dificultad (o 'undefined' si no se cambia).
 * @param {string} valorActual - La dificultad actual para mostrar.
 * @returns {string | undefined} La nueva dificultad o undefined.
 */
function _solicitarNuevaDificultad(valorActual) {
  let nuevaDificultad;
  let esValido = false;
  do {
    console.log('--- Nueva Dificultad ---');
    console.log(`[1] ${DIFICULTADES.FACIL}`);
    console.log(`[2] ${DIFICULTADES.MEDIO}`);
    console.log(`[3] ${DIFICULTADES.DIFICIL}`);
    console.log(`[ENTER] No cambiar [${valorActual}]`);
    const input = prompt('Seleccione una opción: ');

    switch(input) {
      case '': return undefined; // No se cambia
      case '1': nuevaDificultad = DIFICULTADES.FACIL; esValido = true; break;
      case '2': nuevaDificultad = DIFICULTADES.MEDIO; esValido = true; break;
      case '3': nuevaDificultad = DIFICULTADES.DIFICIL; esValido = true; break;
      default: console.log('Error: Opción no válida. Intente nuevamente.');
    }
  } while (!esValido);
  console.log(`Nueva dificultad: ${nuevaDificultad}`);
  return nuevaDificultad;
}

/**
 * [IMPURA]
 * Pide un nuevo vencimiento (o 'undefined' si no se cambia, 'null' si se borra).
 * @param {Date | null} valorActual - La fecha actual para mostrar.
 * @param {Date} fechaCreacion - Para validación.
 * @returns {Date | null | undefined} El nuevo valor de vencimiento.
 */
function _solicitarNuevoVencimiento(valorActual, fechaCreacion) {
  const vencimientoActualStr = valorActual 
    ? valorActual.toLocaleDateString('es-AR') 
    : '(Sin fecha)';
  
  console.log(`--- Nuevo Vencimiento [Actual: ${vencimientoActualStr}] ---`);
  console.log('[1] Establecer nueva fecha');
  console.log('[2] Quitar fecha de vencimiento');
  console.log('[ENTER] No cambiar');
  const input = prompt('Seleccione una opción: ');

  switch(input) {
    case '1':
      // Reutilizamos la función de validación de crear tarea
      return _solicitarFechaVencimiento(fechaCreacion);
    case '2':
      console.log('Se quitará la fecha de vencimiento.');
      return null; // 'null' significa explícitamente "sin fecha"
    default:
      return undefined; // 'undefined' significa "no cambiar"
  }
}

/**
 * [IMPURA]
 * Función auxiliar para buscar y seleccionar una tarea.
 * @param {string} accion - El verbo para el prompt (ej: 'modificar', 'eliminar')
 * @returns {object | null} La tarea seleccionada, o null si se cancela.
 */
function buscarYSeleccionarTarea(accion) {
  console.clear();
  const termino = prompt(`Ingrese parte del título de la tarea a ${accion}: `);
  
  // 1. Llamada a la lógica PURA (TaskService.js)
  const encontradas = buscarPorTitulo(estadoApp, termino);

  if (encontradas.length === 0) {
    console.log('No se encontraron tareas con ese término de búsqueda.');
    return null;
  }

  if (encontradas.length === 1) {
    console.log('Tarea encontrada:');
    mostrarTarea(encontradas[0]);
    return encontradas[0];
  }

  // Si hay múltiples, pedimos seleccionar (Impuro)
  console.log(`Se encontraron ${encontradas.length} tareas:`);
  encontradas.forEach((tarea, index) => {
    console.log(`\n--- Opción ${index + 1} ---`);
    mostrarTarea(tarea);
  });

  let eleccion;
  do {
    const input = prompt(`Seleccione la tarea (1-${encontradas.length}), o 0 para cancelar: `);
    eleccion = parseInt(input);

    if (input === null || eleccion === 0) {
        console.log('Acción cancelada.');
        return null;
    }
    if (isNaN(eleccion) || eleccion < 1 || eleccion > encontradas.length) {
        console.log('Opción no válida. Por favor, intente de nuevo.');
    }
  } while (isNaN(eleccion) || eleccion < 1 || eleccion > encontradas.length);
  
  return encontradas[eleccion - 1];
}


/**
 * [IMPURA]
 * Orquesta la modificación de una tarea.
 */
function solicitarModificarTarea() {
  const tareaAModificar = buscarYSeleccionarTarea('modificar');
  if (!tareaAModificar) return; // El usuario canceló la selección
  
  console.log('\n--- Modificando Tarea (deje en blanco para no cambiar) ---');
  
  //    Recolección de datos (Impuro)
  //    'undefined' significa "no cambiar este campo".
  const cambios = {
    descripcion: _solicitarNuevaDescripcion(tareaAModificar.descripcion),
    estado: _solicitarNuevoEstado(tareaAModificar.estado),
    dificultad: _solicitarNuevaDificultad(tareaAModificar.dificultad),
    vencimiento: _solicitarNuevoVencimiento(tareaAModificar.vencimiento, tareaAModificar.creacion),
  };

  //   Filtramos los 'undefined' para saber si hubo cambios reales
  const cambiosReales = Object.entries(cambios)
    .filter(([_key, value]) => value !== undefined);

  if (cambiosReales.length === 0) {
    console.log('\nNo se realizó ningún cambio.');
    return;
  }

  // 3. Convertimos el array de [key, value] de nuevo a un objeto
  const propsDeCambios = Object.fromEntries(cambiosReales);

  // 4. Dependencia impura (Fecha de actualización)
  const fechaActualizacion = new Date();

  try {
    // 5. Llamada a la lógica PURA (Modelo)
    const tareaActualizada = actualizarTarea(
      tareaAModificar, 
      propsDeCambios, 
      fechaActualizacion
    );

    // 6. Llamada a la lógica PURA (Servicio)
    estadoApp = reemplazarTareaEnLista(
      estadoApp, 
      tareaAModificar.id, 
      tareaActualizada
    );
    
    // 7. Feedback (Impuro)
    console.log('\n¡Tarea actualizada exitosamente!');
    mostrarTarea(tareaActualizada);

  } catch (error) {
    // 8. Manejo de errores
    console.error(`Error al actualizar la tarea: ${error.message}`);
  }
}



/**
 * [IMPURA]
 * Orquesta la eliminación de una tarea.
 */
function solicitarEliminarTarea() {
  const tareaAEliminar = buscarYSeleccionarTarea('eliminar');
  if (!tareaAEliminar) return;

  const confirmacion = prompt(`¿Seguro que desea eliminar "${tareaAEliminar.titulo}"? (S/N): `).toUpperCase();
  
  if (confirmacion === 'S') {
    // 1. Llamada a la lógica PURA
    estadoApp = eliminarTarea(estadoApp, tareaAEliminar.id);
    
    // 2. Feedback (Impuro)
    console.log('Tarea eliminada.');
  } else {
    console.log('Eliminación cancelada.');
  }
}


/**
 * [IMPURA]
 * Muestra el menú principal.
 */
function mostrarMenu() {
  console.clear();
  console.log('===== Menú de Tareas (Funcional) =====');
  console.log('1. Crear tarea');
  console.log('2. Ver mis tareas');
  console.log('3. Modificar tarea');
  console.log('4. Eliminar tarea');
  console.log('0. Salir');
  console.log('======================================');
}

/**
 * [IMPURA]
 * Bucle principal de la aplicación.
 */
function iniciar() {
  let continuar = true;
  while (continuar) {
    mostrarMenu();
    const opcion = prompt('Seleccione una opción (0-4): ');
    
    switch (opcion) {
      case '1': solicitarCrearTarea(); break;
      case '2': solicitarVerTareas(); break;
      case '3': solicitarModificarTarea(); break;
      case '4': solicitarEliminarTarea(); break;
      case '0': continuar = false; break;
      default: console.log('Opción no válida.'); break;
    }
    
    if (continuar) {
      prompt('Presione ENTER para continuar...');
    }
  }
  console.log('Saliendo del programa...');
}

// --- Iniciar la aplicación ---
iniciar();