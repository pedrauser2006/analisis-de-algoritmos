export async function pintarCaminoJohnsonGrafo({ nodes, edges, camino, labelDeNodo }) {
  if (!nodes || !edges) return;

  nodes.update(
    nodes.get().map((nodo) => ({
      id: nodo.id,
      color: {
        background: "#0b1220",
        border: "#0b1220",
      },
    })),
  );

  edges.update(
    edges.get().map((arista) => ({
      id: arista.id,
      color: { color: "#0b1220" },
      width: 2,
    })),
  );

  for (let i = 0; i < camino.length; i++) {
    const actual = camino[i];

    const nodo = nodes.get().find((n) => n.label === actual);

    if (nodo) {
      nodes.update({
        id: nodo.id,
        color: {
          background: "#f5b400",
          border: "#f5b400",
        },
      });
    }

    if (i < camino.length - 1) {
      const siguiente = camino[i + 1];

      const arista = edges
        .get()
        .find(
          (e) =>
            labelDeNodo(e.from) === actual &&
            labelDeNodo(e.to) === siguiente,
        );

      if (arista) {
        edges.update({
          id: arista.id,
          color: { color: "#f5b400" },
          width: 4,
        });
      }
    }

    await new Promise((resolve) => setTimeout(resolve, 600));
  }
}