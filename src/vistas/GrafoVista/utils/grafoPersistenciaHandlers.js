import {
  construirPayloadGrafo,
  descargarJSON,
  leerJSONDesdeArchivo,
  normalizarEstadoImportado,
} from "./grafoPersistencia.js";

import { crearSeleccionVacia } from "./grafoSeleccion.js";

export function triggerImportGrafo(vm) {
  const el = vm.$refs.fileInput;

  if (!el) {
    window.alert("No se encontró el input file (ref='fileInput').");
    return;
  }

  el.value = "";
  el.click();
}

export function exportarJSONGrafo(vm) {
  try {
    let nombre = window.prompt("Nombre del archivo (sin .json):", "mi_grafo");

    if (nombre === null) return;

    nombre = String(nombre).trim();

    if (!nombre) nombre = "mi_grafo";

    const payload = construirPayloadGrafo({
      contadorNodos: vm.contadorNodos,
      contadorAristas: vm.contadorAristas,
      nodes: vm.nodes,
      edges: vm.edges,
      network: vm.network,
    });

    descargarJSON(payload, nombre);
  } catch (e) {
    console.error(e);
    window.alert("Falló Exportar JSON. Revisa consola.");
  }
}

function prepararNodosImportados(nodes) {
  const total = nodes.length;
  const radio = Math.max(130, total * 35);

  return nodes.map((nodo, index) => {
    const tieneX = typeof nodo.x === "number";
    const tieneY = typeof nodo.y === "number";

    if (tieneX && tieneY) {
      return {
        ...nodo,
        fixed: false,
      };
    }

    const angulo = (2 * Math.PI * index) / Math.max(total, 1) - Math.PI / 2;

    return {
      ...nodo,
      x: radio * Math.cos(angulo),
      y: radio * Math.sin(angulo),
      fixed: false,
    };
  });
}

function prepararAristasImportadas(edges) {
  return edges.map((edge) => {
    const dirigida = edge.directed !== false;

    return {
      ...edge,
      directed: dirigida,
      arrows: dirigida
        ? { to: { enabled: true, scaleFactor: 0.55 } }
        : { to: { enabled: false } },
      smooth: false,
    };
  });
}

function restaurarVistaImportada(vm, view) {
  if (!vm.network) return;

  vm.$nextTick(() => {
    vm.network.setOptions({
      physics: false,
    });

    vm.network.redraw();

    setTimeout(() => {
      if (
        view &&
        view.position &&
        typeof view.position.x === "number" &&
        typeof view.position.y === "number" &&
        typeof view.scale === "number"
      ) {
        vm.network.moveTo({
          position: view.position,
          scale: view.scale,
          animation: {
            duration: 250,
            easingFunction: "easeInOutQuad",
          },
        });
        return;
      }

      vm.network.fit({
        animation: {
          duration: 250,
          easingFunction: "easeInOutQuad",
        },
      });
    }, 100);
  });
}

export async function importarJSONGrafo(vm, evt) {
  try {
    const file = evt?.target?.files?.[0];

    if (!file) return;

    const data = await leerJSONDesdeArchivo(file);
    const estado = normalizarEstadoImportado(data);

    vm.nodes.clear();
    vm.edges.clear();

    vm.nodes.add(prepararNodosImportados(estado.nodes));
    vm.edges.add(prepararAristasImportadas(estado.edges));

    vm.contadorNodos = estado.contadorNodos;
    vm.contadorAristas = estado.contadorAristas;

    vm.origenId = null;
    vm.pendienteArista = null;
    vm.clearHighlight();
    vm.seleccion = crearSeleccionVacia();

    restaurarVistaImportada(vm, estado.view);

    vm.emitSnapshot();
  } catch (e) {
    console.error(e);
    window.alert(
      e.message || "No se pudo importar el JSON. Revisa que sea válido.",
    );
  } finally {
    if (evt?.target) evt.target.value = "";
  }
}