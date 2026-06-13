export function togglePanelGrafo(vm) {
  vm.panelAbierto = !vm.panelAbierto;

  vm.$nextTick(() => {
    vm.ajustarVistaRed();
  });
}

export function abrirModalAyudaGrafo(vm) {
  vm.modalAyudaAbierto = true;
}

export function cerrarModalAyudaGrafo(vm) {
  vm.modalAyudaAbierto = false;
}