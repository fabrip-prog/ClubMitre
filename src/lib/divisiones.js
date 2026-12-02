// Reglas de pertenencia de un jugador a divisiones, compartidas por el formulario
// (cliente), la capa de datos de administración y el Route Handler (servidor).
// Una selección es un array de { division_id, nombre, es_principal }.
// Regla: mínimo una división y exactamente una principal.

// Agrega o quita una división. Devuelve { seleccion } o { error } si quedaría vacía.
export function alternarDivision(seleccion, division) {
  const existe = seleccion.some((d) => d.division_id === division.id);

  if (!existe) {
    // La primera que se agrega pasa a ser la principal
    return {
      seleccion: [
        ...seleccion,
        { division_id: division.id, nombre: division.nombre, es_principal: seleccion.length === 0 },
      ],
    };
  }

  if (seleccion.length === 1) {
    return { error: 'El jugador debe pertenecer al menos a una división.' };
  }

  const restantes = seleccion.filter((d) => d.division_id !== division.id);
  // Si se sacó la principal, la primera que queda toma su lugar
  if (!restantes.some((d) => d.es_principal)) {
    return { seleccion: restantes.map((d, i) => ({ ...d, es_principal: i === 0 })) };
  }
  return { seleccion: restantes };
}

export function marcarPrincipal(seleccion, divisionId) {
  return seleccion.map((d) => ({ ...d, es_principal: d.division_id === divisionId }));
}

// Devuelve un mensaje de error o null si la selección es válida.
export function validarDivisiones(seleccion) {
  if (!Array.isArray(seleccion) || seleccion.length === 0) {
    return 'Seleccioná al menos una división para el jugador.';
  }
  const ids = seleccion.map((d) => d?.division_id);
  if (ids.some((id) => !id)) return 'Hay una división sin identificar.';
  if (new Set(ids).size !== ids.length) return 'Hay divisiones repetidas.';
  const principales = seleccion.filter((d) => d.es_principal).length;
  if (principales !== 1) return 'Marcá exactamente una división como principal.';
  return null;
}

export function divisionPrincipal(seleccion = []) {
  return seleccion.find((d) => d.es_principal) || seleccion[0] || null;
}
