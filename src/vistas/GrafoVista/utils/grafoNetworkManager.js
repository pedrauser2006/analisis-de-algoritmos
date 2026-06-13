import { Network } from "vis-network/standalone";
import { obtenerOpcionesGrafo } from "./grafoNetworkOptions.js";

export function crearNetworkGrafo({ networkEl, nodes, edges }) {
  if (!networkEl) return null;

  return new Network(networkEl, { nodes, edges }, obtenerOpcionesGrafo());
}

export function bloquearZoomConRueda(networkEl) {
  if (!networkEl) return;

  networkEl.addEventListener("wheel", (e) => e.preventDefault(), {
    passive: false,
  });
}

export function destruirNetworkGrafo(network) {
  if (network) {
    network.destroy();
  }
}

export function redibujarNetwork(network) {
  if (!network) return;
  network.redraw();
}

export function obtenerPosicionCanvas(params) {
  return params.pointer && params.pointer.canvas ? params.pointer.canvas : null;
}

export function esClickSobreNodo(params) {
  return params.nodes && params.nodes.length > 0;
}

export function esClickSobreArista(params) {
  return params.edges && params.edges.length > 0;
}

export function obtenerPrimerNodo(params) {
  return esClickSobreNodo(params) ? params.nodes[0] : null;
}

export function obtenerPrimeraArista(params) {
  return esClickSobreArista(params) ? params.edges[0] : null;
}