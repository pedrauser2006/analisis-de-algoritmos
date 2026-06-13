export function construirMatrizMejorada(nodes, edges) {
  if (!nodes) {
    return {
      nodos: [],
      filas: [],
      sumaColumnas: [],
      cantColumnas: [],
    };
  }

  const nodos = nodes.get().sort((a, b) => a.id - b.id);
  const n = nodos.length;
  const map = new Map();

  if (edges) {
    edges.get().forEach((e) => {
      const peso = e.label != null ? e.label : "1";
      const dirigida = e.directed !== false;

      map.set(`${e.from}->${e.to}`, peso);

      if (!dirigida) {
        map.set(`${e.to}->${e.from}`, peso);
      }
    });
  }

  const filas = nodos.map((rowNode) => {
    const valores = nodos.map((colNode) => {
      const key = `${rowNode.id}->${colNode.id}`;
      const valor = map.get(key) != null ? map.get(key) : "0";
      return { key, valor };
    });

    const sumaFila = valores.reduce(
      (acc, c) => acc + Number(c.valor || 0),
      0,
    );

    const aristasFila = valores.reduce(
      (acc, c) => acc + (Number(c.valor) !== 0 ? 1 : 0),
      0,
    );

    return {
      id: rowNode.id,
      label: rowNode.label,
      valores,
      sumaFila: String(sumaFila),
      cantValores: n,
      aristasFila,
    };
  });

  const sumaColumnas = nodos.map((colNode) => {
    const suma = nodos.reduce((acc, rowNode) => {
      const key = `${rowNode.id}->${colNode.id}`;
      const valor = map.get(key) != null ? map.get(key) : "0";
      return acc + Number(valor || 0);
    }, 0);

    return { key: colNode.id, valor: String(suma) };
  });

  const cantColumnas = nodos.map((colNode) => ({
    key: colNode.id,
    valor: n,
  }));

  return { nodos, filas, sumaColumnas, cantColumnas };
}

export function construirResumenFilas(matrizMejorada) {
  return matrizMejorada.filas.map((fila) => ({
    id: fila.id,
    label: fila.label,
    suma: fila.sumaFila,
    aristas: fila.aristasFila,
  }));
}

export function construirResumenColumnas(matrizMejorada) {
  const nodos = matrizMejorada.nodos;
  const filas = matrizMejorada.filas;

  return nodos.map((nodo, colIndex) => {
    let suma = 0;
    let aristas = 0;

    filas.forEach((fila) => {
      const valor = Number(fila.valores[colIndex]?.valor || 0);
      suma += valor;
      if (valor !== 0) aristas += 1;
    });

    return {
      id: nodo.id,
      label: nodo.label,
      suma: String(suma),
      aristas,
    };
  });
}

export function construirResumenNodos(
  matrizMejorada,
  resumenFilas,
  resumenColumnas,
  contarAristasNodo,
) {
  return matrizMejorada.nodos.map((nodo, i) => {
    const salientes = resumenFilas[i]?.aristas || 0;
    const entrantes = resumenColumnas[i]?.aristas || 0;
    const conectadas = contarAristasNodo(nodo.id);

    return {
      id: nodo.id,
      label: nodo.label,
      salientes,
      entrantes,
      conectadas,
    };
  });
}