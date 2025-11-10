export const ESTADOS = Object.freeze({
  PENDIENTE: 'Pendiente',
  EN_CURSO: 'En Curso',
  TERMINADA: 'Terminada',
  CANCELADA: 'Cancelada',
});

export const DIFICULTADES = Object.freeze({
  FACIL: 'Fácil',
  MEDIO: 'Medio',
  DIFICIL: 'Difícil',
});

/**
 * [FUNCIÓN PURA]
 * No tiene efectos secundarios (no llama a new Date() ni randomUUID()).
 * 
 * @param {object} props - Datos de la tarea (titulo, descripcion, etc.)
 * @param {string} id - Un ID único
 * @param {Date} fechaCreacion - La fecha de creación
 * @returns {object} Una nueva tarea inmutable.
 */
export const crearTarea = (props, id, fechaCreacion) => {
  const {
    titulo,
    descripcion = '',
    estado = ESTADOS.PENDIENTE,
    vencimiento = null,
    dificultad = DIFICULTADES.FACIL,
  } = props;

  if (!id) throw new Error('El ID es obligatorio.');
  if (!(fechaCreacion instanceof Date) || isNaN(fechaCreacion)) {
    throw new Error('La fechaCreacion debe ser una Date válida.');
  }

  if (!titulo || typeof titulo !== 'string' || titulo.trim().length === 0) {
    throw new Error('El "titulo" es obligatorio y debe ser un string no vacío.');
  }
  if (titulo.length > 100) {
    throw new Error('El "titulo" no puede exceder los 100 caracteres.');
  }

  if (typeof descripcion !== 'string') {
    throw new Error('La "descripcion" debe ser un string.');
  }
  if (descripcion.length > 500) {
    throw new Error('La "descripcion" no puede exceder los 500 caracteres.');
  }

  if (!Object.values(ESTADOS).includes(estado)) {
    throw new Error(`Estado no válido: "${estado}".`);
  }
  if (!Object.values(DIFICULTADES).includes(dificultad)) {
    throw new Error(`Dificultad no válida: "${dificultad}".`);
  }

  if (vencimiento !== null) {
    if (!(vencimiento instanceof Date) || isNaN(vencimiento)) {
      throw new Error('El "vencimiento" debe ser una Date válida o nulo.');
    }
    // Comparamos que la fecha de vencimiento no sea en el pasado
    // (comparamos solo la fecha, ignorando la hora)
    const creacionSinHora = new Date(fechaCreacion).setHours(0, 0, 0, 0);
    const vencimientoSinHora = new Date(vencimiento).setHours(0, 0, 0, 0);

    if (vencimientoSinHora < creacionSinHora) {
      throw new Error('La fecha de vencimiento no puede ser anterior a la fecha de creación.');
    }
  }

  const nuevaTarea = {
    id,
    titulo: titulo.trim(),
    descripcion,
    estado,
    creacion: fechaCreacion,
    ultimaEdicion: fechaCreacion,
    vencimiento,
    dificultad,
  };

  return Object.freeze(nuevaTarea);
};

/**
 * [FUNCIÓN PURA]
 * Devuelve una NUEVA tarea con los cambios aplicados.
 *
 * @param {object} tareaAntigua - La tarea original inmutable.
 * @param {object} cambios - { estado: 'Nuevo Estado', ... }
 * @param {Date} fechaActualizacion - La fecha de la modificación (inyectada).
 * @returns {object} Una nueva tarea inmutable.
 */
export const actualizarTarea = (tareaAntigua, cambios, fechaActualizacion) => {
  if (!(fechaActualizacion instanceof Date)) {
    throw new Error('La fecha de actualización debe ser una fecha válida.');
  }

  // Creamos un nuevo objeto mezclando el antiguo con los cambios
  const tareaActualizada = {
    ...tareaAntigua,
    ...cambios,
    ultimaEdicion: fechaActualizacion, // Siempre actualizamos esta fecha
  };
 
  return Object.freeze(tareaActualizada);
};