export function abrirModalTipoAristaGrafo(vm, from, to) {
  vm.tipoAristaPendiente = { from, to };
  vm.modalTipoAristaAbierto = true;
  vm.tabPanel = "editor";
  vm.panelAbierto = true;
}

export function cancelarModalTipoAristaGrafo(vm) {
  vm.modalTipoAristaAbierto = false;
  vm.tipoAristaPendiente = null;
  vm.pendienteArista = null;
}

export function seleccionarTipoAristaGrafo(vm, dirigida) {
  if (!vm.tipoAristaPendiente) return;

  const { from, to } = vm.tipoAristaPendiente;

  vm.pendienteArista = {
    from,
    to,
    directed: dirigida,
  };

  vm.modalTipoAristaAbierto = false;
  vm.tipoAristaPendiente = null;

  vm.abrirModalCrearAristaPeso(from, to);
}