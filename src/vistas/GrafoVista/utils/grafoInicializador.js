import { Network } from "vis-network/standalone";
import { DataSet } from "vis-data/standalone";

function normalizarAristaInicial(arista) {
  const dirigida = arista.directed !== false;
  const esLazo = arista.from === arista.to;

  return {
    ...arista,
    directed: dirigida,
    arrows: dirigida
      ? arista.arrows ?? { to: { enabled: true, scaleFactor: 0.55 } }
      : { to: { enabled: false } },
    smooth: esLazo
      ? { enabled: true, type: "self", roundness: 1.4 }
      : false,
  };
}

export function inicializarDatasets(vm) {
  vm.nodes = new DataSet([]);
  vm.edges = new DataSet([]);

  if (vm.initialNodes.length) {
    vm.nodes.add(
      vm.initialNodes.map((nodo) => ({
        ...nodo,
        fixed: false,
      })),
    );

    vm.contadorNodos = Math.max(...vm.initialNodes.map((nodo) => nodo.id));
    vm.emitSnapshot();
  }

  if (vm.initialEdges.length) {
    vm.edges.add(vm.initialEdges.map(normalizarAristaInicial));

    vm.contadorAristas = Math.max(...vm.initialEdges.map((arista) => arista.id));
    vm.emitSnapshot();
  }
}

export function crearNetwork(vm, opciones) {
  if (!vm.networkEl) return;

  vm.network = new Network(
    vm.networkEl,
    { nodes: vm.nodes, edges: vm.edges },
    opciones,
  );

  vm.networkEl.addEventListener("wheel", (evento) => evento.preventDefault(), {
    passive: false,
  });

  vm.configurarEventosRed();
  vm.ajustarVistaRed();
}

export function destruirNetwork(vm) {
  window.removeEventListener("resize", vm.ajustarVistaRed);

  if (vm.network) {
    vm.network.destroy();
  }
}