function buscarAristaEntreNodos(edges, from, to) {
  if (!edges) return null;

  return edges.get().find((edge) => {
    const mismaDireccion = edge.from === from && edge.to === to;
    const direccionInversa = edge.from === to && edge.to === from;

    return mismaDireccion || direccionInversa;
  });
}

export function clickNodoGrafo(vm, destinoId) {
  if (vm.origenId === null) {
    vm.origenId = destinoId;
    vm.highlightOrigen(destinoId);
    vm.seleccionarNodo(destinoId);
    return;
  }

  const from = vm.origenId;
  const to = destinoId;

  vm.origenId = null;
  vm.clearHighlight();

  const aristaExistente = buscarAristaEntreNodos(vm.edges, from, to);

  if (aristaExistente) {
    vm.pendienteArista = null;
    vm.seleccionarArista(aristaExistente.id);
    vm.tabPanel = "editor";
    return;
  }

  vm.abrirModalTipoArista(from, to);
}