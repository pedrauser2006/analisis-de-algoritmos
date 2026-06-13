// grafoModalManager.js
// Utilidades relacionadas a los modales de grafos.
export function crearModalBase({
  tipo,
  titulo,
  label,
  placeholder,
  hint,
  valor = "",
  payload = null,
}) {
  return {
    abierto: true,
    tipo,
    titulo,
    label,
    placeholder,
    hint,
    valor,
    error: "",
    payload,
  };
}

export function crearModalNodo({ x, y }) {
  return crearModalBase({
    tipo: "crearNodo",
    titulo: "Crear nodo",
    label: "Nombre del nodo",
    placeholder: "Ej: A, B, Casa, Nodo1",
    hint: "Reglas: 1–12 caracteres, sin duplicados.",
    valor: "",
    payload: { x, y },
  });
}

export function crearModalRenombrarNodo({ nodeId, labelActual }) {
  return crearModalBase({
    tipo: "renombrarNodo",
    titulo: "Renombrar nodo",
    label: "Nuevo nombre",
    placeholder: "Ej: A, B, Casa, Nodo1",
    hint: "Reglas: 1–12 caracteres, sin duplicados.",
    valor: labelActual || "",
    payload: { nodeId },
  });
}

export function crearModalArista({ from, to, fromLabel, toLabel, dirigida }) {
  const simbolo = dirigida ? "→" : "—";

  return crearModalBase({
    tipo: "crearArista",
    titulo: "Crear arista",
    label: `Peso (${fromLabel} ${simbolo} ${toLabel})`,
    placeholder: "Ej: 1, 2.5, -3",
    hint: "Acepta entero o decimal. Puedes usar coma o punto.",
    valor: "1",
    payload: { from, to },
  });
}

export function crearModalEditarPeso({
  edgeId,
  fromLabel,
  toLabel,
  dirigida,
  pesoActual,
}) {
  const simbolo = dirigida ? "→" : "—";

  return crearModalBase({
    tipo: "editarPeso",
    titulo: "Editar peso",
    label: `Peso (${fromLabel} ${simbolo} ${toLabel})`,
    placeholder: "Ej: 1, 2.5, -3",
    hint: "Acepta entero o decimal. Puedes usar coma o punto.",
    valor: pesoActual != null ? pesoActual : "1",
    payload: { edgeId },
  });
}

export function cerrarModalActual(modal) {
  return {
    ...modal,
    abierto: false,
    error: "",
  };
}

export function actualizarErrorModal(modal, error) {
  return {
    ...modal,
    error,
  };
}
export function abrirModalCrearNodoGrafo(vm, x, y) {
  vm.tabPanel = "editor";
  vm.panelAbierto = true;

  vm.modal = crearModalNodo({ x, y });
}

export function abrirModalRenombrarNodoGrafo(vm, nodeId) {
  const nodo = vm.nodes.get(nodeId);
  if (!nodo) return;

  vm.tabPanel = "editor";
  vm.panelAbierto = true;

  vm.modal = crearModalRenombrarNodo({
    nodeId,
    labelActual: nodo.label,
  });
}

export function abrirModalCrearAristaPesoGrafo(vm, from, to) {
  vm.tabPanel = "editor";
  vm.panelAbierto = true;

  vm.modal = crearModalArista({
    from,
    to,
    fromLabel: vm.labelDeNodo(from),
    toLabel: vm.labelDeNodo(to),
    dirigida: vm.pendienteArista?.directed === true,
  });
}

export function abrirModalEditarPesoGrafo(vm, edgeId) {
  const arista = vm.edges.get(edgeId);
  if (!arista) return;

  vm.tabPanel = "editor";
  vm.panelAbierto = true;

  vm.modal = crearModalEditarPeso({
    edgeId,
    fromLabel: vm.labelDeNodo(arista.from),
    toLabel: vm.labelDeNodo(arista.to),
    dirigida: arista.directed !== false,
    pesoActual: arista.label,
  });
}

export function cerrarModalGrafo(vm) {
  vm.modal = cerrarModalActual(vm.modal);
}