/**
 * [FUNCIÓN PURA]
 * Devuelve una NUEVA lista con la tarea agregada.
 */
export const agregarTarea = (lista, tarea) => {
  // Usamos el "spread syntax" para crear un nuevo array
  return [...lista, tarea];
};

/**
 * [FUNCIÓN PURA]
 * Devuelve una NUEVA lista sin la tarea con el ID especificado.
 * (Usamos ID en lugar de título para ser más precisos).
 */
export const eliminarTarea = (lista, idAEliminar) => {
  // filter() es una HOF y devuelve un nuevo array
  return lista.filter(tarea => tarea.id !== idAEliminar);
};

/**
 * [FUNCIÓN PURA]
 * Devuelve una NUEVA lista donde la tarea con el ID especificado
 * ha sido reemplazada por la 'nuevaTarea'.
 */
export const reemplazarTareaEnLista = (lista, idAActualizar, nuevaTarea) => {
  // map() es una HOF y devuelve un nuevo array
  return lista.map(tareaAntigua => {
    return tareaAntigua.id === idAActualizar ? nuevaTarea : tareaAntigua;
  });
};

/**
 * [FUNCIÓN PURA]
 * Devuelve una NUEVA lista filtrada por estado.
 */
export const filtrarPorEstado = (lista, estado) => {
  if (estado === 'Todas') {
    return [...lista]; // Devuelve una copia de la lista
  }
  return lista.filter(tarea => tarea.estado === estado);
};

/**
 * [FUNCIÓN PURA]
 * Devuelve una NUEVA lista de tareas cuyo título incluye el término de búsqueda.
 */
export const buscarPorTitulo = (lista, terminoBusqueda) => {
  if (!terminoBusqueda) {
    return [];
  }
  const termino = terminoBusqueda.toLowerCase();
  return lista.filter(tarea => tarea.titulo.toLowerCase().includes(termino));
};