export function confirmarModalCrearNodo(vm) {
  const nombre = String(vm.modal.valor == null ? "" : vm.modal.valor).trim();
  const error = vm.validarNombreNodo(nombre);

  if (error) {
    vm.modal.error = error;
    return;
  }

  const posicion = vm.modal.payload || { x: 0, y: 0 };

  vm.contadorNodos += 1;

  const id = vm.contadorNodos;

  vm.nodes.add({
    id,
    label: nombre,
    x: posicion.x,
    y: posicion.y,
    fixed: false,
  });

  vm.emitSnapshot();
  vm.$nextTick(() => vm.ajustarVistaRed());
  vm.cerrarModal();
}

export function confirmarModalRenombrarNodo(vm) {
  const nodeId = vm.modal.payload ? vm.modal.payload.nodeId : null;
  const actual = nodeId != null ? vm.nodes.get(nodeId) : null;

  if (!actual) {
    vm.cerrarModal();
    return;
  }

  const nuevo = String(vm.modal.valor == null ? "" : vm.modal.valor).trim();

  if (nuevo === actual.label) {
    vm.cerrarModal();
    return;
  }

  const error = vm.validarNombreNodo(nuevo);

  if (error) {
    vm.modal.error = error;
    return;
  }

  vm.nodes.update({
    id: nodeId,
    label: nuevo,
  });

  if (vm.seleccion.tipo === "node" && vm.seleccion.id === nodeId) {
    vm.seleccion.label = nuevo;
  }

  vm.emitSnapshot();
  vm.cerrarModal();
}

export function confirmarModalCrearArista(vm) {
  const from = vm.modal.payload ? vm.modal.payload.from : null;
  const to = vm.modal.payload ? vm.modal.payload.to : null;

  if (from == null || to == null) {
    vm.cerrarModal();
    return;
  }

  const cfg = vm.pendienteArista;

  if (!cfg || cfg.from !== from || cfg.to !== to) {
    vm.modal.error = "Se perdió la selección de arista. Intenta de nuevo.";
    return;
  }

  const val = vm.normalizarNumero(vm.modal.valor);

  if (!vm.esNumeroValido(val)) {
    vm.modal.error = "Peso inválido. Usa entero o decimal (ej: 3, 2.5, -1).";
    return;
  }

  const peso = String(Number(val));
  const esDirigida = cfg.directed === true;

  const existeAB = vm.edges
    .get()
    .some((edge) => edge.from === from && edge.to === to);

  const existeBA = vm.edges
    .get()
    .some((edge) => edge.from === to && edge.to === from);

  if (esDirigida && existeAB) {
  vm.pendienteArista = null;
  vm.clearHighlight();
  vm.modal.error = `Ya existe la arista ${vm.labelDeNodo(from)} → ${vm.labelDeNodo(to)}.`;
  return;
  }

 if (!esDirigida && (existeAB || existeBA)) {
  vm.pendienteArista = null;
  vm.clearHighlight();
  vm.modal.error = `Ya existe la conexión ${vm.labelDeNodo(from)} — ${vm.labelDeNodo(to)}.`;
  return;
  }

  vm.contadorAristas += 1;

  const edgeId = vm.contadorAristas;
  const esLazo = from === to;

  const smoothCfg = esLazo
    ? {
        enabled: true,
        type: "self",
        roundness: 1.4,
      }
    : false;

  vm.edges.add({
    id: edgeId,
    from,
    to,
    label: peso,
    smooth: smoothCfg,
    directed: esDirigida,
    arrows: esDirigida
      ? { to: { enabled: true, scaleFactor: 0.55 } }
      : { to: { enabled: false } },
  });

  vm.pendienteArista = null;
  vm.emitSnapshot();
  vm.seleccionarArista(edgeId);
  vm.tabPanel = "editor";
  vm.$nextTick(() => vm.ajustarVistaRed());
  vm.cerrarModal();
}

export function confirmarModalEditarPeso(vm) {
  const edgeId = vm.modal.payload ? vm.modal.payload.edgeId : null;
  const edge = edgeId != null ? vm.edges.get(edgeId) : null;

  if (!edge) {
    vm.cerrarModal();
    return;
  }

  const val = vm.normalizarNumero(vm.modal.valor);

  if (!vm.esNumeroValido(val)) {
    vm.modal.error = "Peso inválido. Usa entero o decimal (ej: 3, 2.5, -1).";
    return;
  }

  const peso = String(Number(val));

  vm.edges.update({
    id: edgeId,
    label: peso,
  });

  if (vm.seleccion.tipo === "edge" && vm.seleccion.id === edgeId) {
    vm.seleccion.label = peso;
  }

  vm.emitSnapshot();
  vm.cerrarModal();
}