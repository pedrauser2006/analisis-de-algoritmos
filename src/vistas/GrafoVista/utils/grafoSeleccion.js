// grafoSeleccion.js
// Manejo de selección de nodos y aristas.
export function crearSeleccionVacia() {
  return {
    tipo: "none",
    id: null,
    label: "",
    from: null,
    to: null,
    directed: true,
  };
}

export function crearSeleccionNodo(nodo) {
  return {
    tipo: "node",
    id: nodo.id,
    label: nodo.label,
    from: null,
    to: null,
    directed: true,
  };
}

export function crearSeleccionArista(arista) {
  return {
    tipo: "edge",
    id: arista.id,
    label: arista.label != null ? arista.label : "1",
    from: arista.from,
    to: arista.to,
    directed: arista.directed !== false,
  };
}