const COLOR_NODO_NORMAL = {
  background: "#0b1220",
  border: "#0b1220",
};

const COLOR_NODO_ORIGEN = {
  background: "#0b1220",
  border: "#22c55e",
};

const COLOR_NODO_SELECCIONADO = {
  background: "#0b1220",
  border: "#f5b400",
};

const COLOR_ARISTA_NORMAL = "#0b1220";
const COLOR_ARISTA_SELECCIONADA = "#f5b400";

export function obtenerLabelDeNodo(nodes, id) {
  const nodo = nodes ? nodes.get(id) : null;
  return nodo && nodo.label ? nodo.label : `N${id}`;
}

export function contarAristasNodo(edges, nodeId) {
  if (!edges || nodeId == null) return 0;

  const id = String(nodeId);

  return edges.get().reduce((acc, edge) => {
    const from = String(edge.from);
    const to = String(edge.to);

    return from === id || to === id ? acc + 1 : acc;
  }, 0);
}

export function contarSalientes(edges, nodeId) {
  if (!edges || nodeId == null) return 0;

  const id = String(nodeId);

  return edges.get().reduce((acc, edge) => {
    return String(edge.from) === id ? acc + 1 : acc;
  }, 0);
}

export function contarEntrantes(edges, nodeId) {
  if (!edges || nodeId == null) return 0;

  const id = String(nodeId);

  return edges.get().reduce((acc, edge) => {
    return String(edge.to) === id ? acc + 1 : acc;
  }, 0);
}

export function validarNombreNodo(nodes, nombre) {
  const nombreLimpio = String(nombre == null ? "" : nombre).trim();

  if (nombreLimpio.length < 1) return "El nombre no puede estar vacío.";
  if (nombreLimpio.length > 12) return "Máximo 12 caracteres.";

  if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñ0-9 _-]+$/.test(nombreLimpio)) {
    return "Solo letras/números/espacios y _ - (se permiten acentos).";
  }

  const yaExiste = nodes.get().some((nodo) => nodo.label === nombreLimpio);

  if (yaExiste) return "Ya existe un nodo con ese nombre.";

  return "";
}

export function resaltarNodoOrigen(nodes, id) {
  if (!nodes || id == null) return;

  nodes.update({
    id,
    color: COLOR_NODO_ORIGEN,
    borderWidth: 6,
  });
}

export function limpiarResaltadoNodos(nodes) {
  if (!nodes) return;

  const nodos = nodes.get().map((nodo) => ({
    id: nodo.id,
    color: COLOR_NODO_NORMAL,
    borderWidth: 3,
  }));

  nodes.update(nodos);
}

export function resaltarNodoSeleccionado(nodes, id) {
  if (!nodes || id == null) return;

  limpiarResaltadoNodos(nodes);

  nodes.update({
    id,
    color: COLOR_NODO_SELECCIONADO,
    borderWidth: 5,
  });
}

export function limpiarResaltadoAristas(edges) {
  if (!edges) return;

  const aristas = edges.get().map((edge) => ({
    id: edge.id,
    color: COLOR_ARISTA_NORMAL,
    width: 2,
    font: {
      color: "#ffffff",
      strokeWidth: 4,
      strokeColor: "#0f172a",
    },
  }));

  edges.update(aristas);
}

export function resaltarAristaSeleccionada(edges, edgeId) {
  if (!edges || edgeId == null) return;

  limpiarResaltadoAristas(edges);

  edges.update({
    id: edgeId,
    color: COLOR_ARISTA_SELECCIONADA,
    width: 4,
    font: {
      color: "#f5b400",
      strokeWidth: 5,
      strokeColor: "#0f172a",
    },
  });
}

export function limpiarResaltadoVisual(nodes, edges) {
  limpiarResaltadoNodos(nodes);
  limpiarResaltadoAristas(edges);
}