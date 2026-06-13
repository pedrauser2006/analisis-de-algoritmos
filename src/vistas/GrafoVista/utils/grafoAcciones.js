import { crearSeleccionVacia } from "./grafoSeleccion.js";

export function eliminarNodoGrafo({
  nodes,
  edges,
  nodeId,
  origenId,
  seleccion,
}) {
  const conectadas = edges
    .get()
    .filter((edge) => edge.from === nodeId || edge.to === nodeId);

  edges.remove(conectadas.map((edge) => edge.id));
  nodes.remove(nodeId);

  return {
    origenId: origenId === nodeId ? null : origenId,
    seleccion:
      seleccion.tipo === "node" && seleccion.id === nodeId
        ? crearSeleccionVacia()
        : seleccion,
  };
}

export function eliminarAristaGrafo({ edges, edgeId, seleccion }) {
  edges.remove(edgeId);

  return {
    seleccion:
      seleccion.tipo === "edge" && seleccion.id === edgeId
        ? crearSeleccionVacia()
        : seleccion,
  };
}

export function construirTextoMatriz({
  matrizMejorada,
  resumenFilas,
  resumenColumnas,
  resumenNodos,
}) {
  const nodos = matrizMejorada.nodos;

  if (!nodos.length) return "";

  let salida =
    "    " +
    nodos.map((nodo) => nodo.label).join("  ") +
    "  |  SumFila  NumVals  AristasSal\n";

  matrizMejorada.filas.forEach((fila) => {
    salida +=
      fila.label +
      "  " +
      fila.valores.map((celda) => celda.valor).join("  ") +
      "  |  " +
      fila.sumaFila +
      "  " +
      fila.cantValores +
      "  " +
      fila.aristasFila +
      "\n";
  });

  salida +=
    "SumCol " +
    matrizMejorada.sumaColumnas.map((celda) => celda.valor).join("  ") +
    "\n";

  salida +=
    "NumVal " +
    matrizMejorada.cantColumnas.map((celda) => celda.valor).join("  ") +
    "\n";

  salida += "\nResumen por filas\n";

  resumenFilas.forEach((item) => {
    salida += `${item.label} -> Suma: ${item.suma} | Aristas: ${item.aristas}\n`;
  });

  salida += "\nResumen por columnas\n";

  resumenColumnas.forEach((item) => {
    salida += `${item.label} -> Suma: ${item.suma} | Aristas: ${item.aristas}\n`;
  });

  salida += "\nResumen total por nodo\n";

  resumenNodos.forEach((item) => {
    salida += `${item.label} -> Salientes: ${item.salientes} | Entrantes: ${item.entrantes} | Conectadas: ${item.conectadas}\n`;
  });

  return salida;
}

export function copiarTextoAlPortapapeles(texto) {
  if (!texto) return;

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(texto);
  }
}
export function limpiarGrafo(vm) {
  vm.origenId = null;
  vm.contadorNodos = 0;
  vm.contadorAristas = 0;
  vm.pendienteArista = null;
  vm.seleccion = crearSeleccionVacia();

  vm.nodes.clear();
  vm.edges.clear();

  vm.clearHighlight();
  vm.emitSnapshot();
  vm.$nextTick(() => vm.ajustarVistaRed());

  localStorage.removeItem("johnson_resultado");
}
export function eliminarNodoDesdeVista(vm, nodeId) {
  const resultado = eliminarNodoGrafo({
    nodes: vm.nodes,
    edges: vm.edges,
    nodeId,
    origenId: vm.origenId,
    seleccion: vm.seleccion,
  });

  vm.origenId = resultado.origenId;
  vm.seleccion = resultado.seleccion;

  vm.clearHighlight();
  vm.emitSnapshot();
  vm.$nextTick(() => vm.ajustarVistaRed());
}

export function eliminarAristaDesdeVista(vm, edgeId) {
  const resultado = eliminarAristaGrafo({
    edges: vm.edges,
    edgeId,
    seleccion: vm.seleccion,
  });

  vm.seleccion = resultado.seleccion;

  vm.emitSnapshot();
  vm.$nextTick(() => vm.ajustarVistaRed());
}