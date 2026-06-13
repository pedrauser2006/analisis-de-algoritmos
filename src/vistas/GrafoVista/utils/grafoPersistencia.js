export function construirPayloadGrafo({
  contadorNodos,
  contadorAristas,
  nodes,
  edges,
  network = null,
}) {
  const nodos = nodes ? nodes.get() : [];
  const aristas = edges ? edges.get() : [];

  let posiciones = {};
  let vista = null;

  if (network && nodos.length) {
    posiciones = network.getPositions(nodos.map((nodo) => nodo.id));

    vista = {
      position: network.getViewPosition(),
      scale: network.getScale(),
    };
  }

  const nodosConPosicion = nodos.map((nodo) => {
    const pos = posiciones[nodo.id];

    if (!pos) return nodo;

    return {
      ...nodo,
      x: pos.x,
      y: pos.y,
      fixed: false,
    };
  });

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    state: {
      contadorNodos,
      contadorAristas,
      nodes: nodosConPosicion,
      edges: aristas,
      view: vista,
    },
  };
}

export function descargarJSON(payload, nombreArchivo = "mi_grafo") {
  const jsonStr = JSON.stringify(payload, null, 2);
  const blob = new Blob([jsonStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `${nombreArchivo}.json`;

  document.body.appendChild(a);
  a.click();
  a.remove();

  URL.revokeObjectURL(url);
}

export function normalizarEstadoImportado(data) {
  const state = data?.state;

  if (!state || !Array.isArray(state.nodes) || !Array.isArray(state.edges)) {
    throw new Error("JSON inválido: falta state.nodes o state.edges.");
  }

  const nodes = state.nodes.map((n) => ({
    ...n,
    id: Number(n.id),
    x: typeof n.x === "number" ? n.x : undefined,
    y: typeof n.y === "number" ? n.y : undefined,
    fixed: false,
  }));

  const edges = state.edges.map((e) => {
    const directed = e.directed !== false;

    return {
      ...e,
      id: Number(e.id),
      from: Number(e.from),
      to: Number(e.to),
      directed,
      arrows: directed
        ? e.arrows ?? { to: { enabled: true, scaleFactor: 0.55 } }
        : { to: { enabled: false } },
      smooth: false,
    };
  });

  const maxNodeId = nodes.length
    ? Math.max(...nodes.map((n) => Number(n.id)))
    : 0;

  const maxEdgeId = edges.length
    ? Math.max(...edges.map((e) => Number(e.id)))
    : 0;

  return {
    nodes,
    edges,
    view: state.view || null,
    contadorNodos: Math.max(Number(state.contadorNodos) || 0, maxNodeId),
    contadorAristas: Math.max(Number(state.contadorAristas) || 0, maxEdgeId),
  };
}

export async function leerJSONDesdeArchivo(file) {
  const text = await file.text();
  return JSON.parse(text);
}