import {
  crearSeleccionVacia,
  crearSeleccionNodo,
  crearSeleccionArista,
} from "./grafoSeleccion.js";

import {
  resaltarNodoSeleccionado,
  resaltarAristaSeleccionada,
  limpiarResaltadoVisual,
} from "./grafoOperaciones.js";

export function seleccionarNodoGrafo(vm, id) {
  const nodo = vm.nodes.get(id);
  if (!nodo) return;

  limpiarResaltadoVisual(vm.nodes, vm.edges);
  resaltarNodoSeleccionado(vm.nodes, id);

  vm.seleccion = crearSeleccionNodo(nodo);
}

export function seleccionarAristaGrafo(vm, edgeId) {
  const arista = vm.edges.get(edgeId);
  if (!arista) return;

  limpiarResaltadoVisual(vm.nodes, vm.edges);
  resaltarAristaSeleccionada(vm.edges, edgeId);

  vm.seleccion = crearSeleccionArista(arista);
}

export function cancelarSeleccionGrafo(vm) {
  vm.origenId = null;
  limpiarResaltadoVisual(vm.nodes, vm.edges);
  vm.seleccion = crearSeleccionVacia();
}

export function crearSeleccionVaciaGrafo() {
  return crearSeleccionVacia();
}