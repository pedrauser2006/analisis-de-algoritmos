export function configurarEventosNetwork(vm) {
  vm.network.on("doubleClick", (params) => {
    if (params.edges && params.edges.length > 0) {
      vm.abrirModalEditarPeso(params.edges[0]);
      return;
    }

    if (params.nodes && params.nodes.length > 0) {
      vm.abrirModalRenombrarNodo(params.nodes[0]);
      return;
    }

    const pos =
      params.pointer && params.pointer.canvas ? params.pointer.canvas : null;

    if (pos) vm.abrirModalCrearNodo(pos.x, pos.y);
  });

  vm.network.on("click", (params) => {
    if (params.nodes && params.nodes.length > 0) {
      const nodeId = params.nodes[0];

      vm.clickNodo(nodeId);
      vm.tabPanel = "editor";
      return;
    }

    if (params.edges && params.edges.length > 0) {
      const edgeId = params.edges[0];

      vm.seleccionarArista(edgeId);
      vm.tabPanel = "editor";
      return;
    }
    vm.clearHighlight();
    vm.seleccion = vm.crearSeleccionVaciaLocal();
  });

  vm.network.on("dragEnd", () => {
    vm.emitSnapshot();
  });
}