<template>
  <div class="panel-body">
    <h3 class="panel-title">Matriz de adyacencia</h3>

    <p class="mini">
      Orden de nodos: según creación (id). Valores: peso si existe arista, 0 si
      no existe.
    </p>

    <p class="mini mini-leyenda">
      Abreviaturas: Sum. filas = Sumatoria de filas, Sum. cols. = Sumatoria de
      columnas, N° vals. = Número de valores.
    </p>

    <div v-if="matrizMejorada.nodos.length === 0" class="empty">
      <p>No hay nodos todavía.</p>
    </div>

    <div v-else class="tabla-wrap">
      <table class="tabla">
        <thead>
          <tr>
            <th></th>
            <th v-for="n in matrizMejorada.nodos" :key="'col-' + n.id">
              {{ n.label }}
            </th>
            <th>Sum. filas</th>
            <th>N° vals.</th>
            <th>Salientes</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="fila in matrizMejorada.filas" :key="'row-' + fila.id">
            <th>{{ fila.label }}</th>

            <td v-for="c in fila.valores" :key="fila.id + '-' + c.key">
              {{ c.valor }}
            </td>

            <td>
              <b>{{ fila.sumaFila }}</b>
            </td>
            <td>{{ fila.cantValores }}</td>
            <td>
              <b>{{ fila.aristasFila }}</b>
            </td>
          </tr>

          <tr class="tabla-footer">
            <th>Sum. cols.</th>
            <td
              v-for="c in matrizMejorada.sumaColumnas"
              :key="'sumcol-' + c.key"
            >
              <b>{{ c.valor }}</b>
            </td>
            <td></td>
            <td></td>
            <td></td>
          </tr>

          <tr class="tabla-footer">
            <th>N° vals.</th>
            <td
              v-for="c in matrizMejorada.cantColumnas"
              :key="'cntcol-' + c.key"
            >
              {{ c.valor }}
            </td>
            <td></td>
            <td></td>
            <td></td>
          </tr>
        </tbody>
      </table>

      <div class="resumen-matriz">
        <div class="resumen-card">
          <h4>Resumen por filas</h4>
          <p v-for="item in resumenFilas" :key="'fila-res-' + item.id">
            <b>{{ item.label }}</b> → Suma: {{ item.suma }} | Aristas:
            {{ item.aristas }}
          </p>
        </div>

        <div class="resumen-card">
          <h4>Resumen por columnas</h4>
          <p v-for="item in resumenColumnas" :key="'col-res-' + item.id">
            <b>{{ item.label }}</b> → Suma: {{ item.suma }} | Aristas:
            {{ item.aristas }}
          </p>
        </div>

        <div class="resumen-card">
          <h4>Resumen total por nodo</h4>
          <p v-for="item in resumenNodos" :key="'nodo-res-' + item.id">
            <b>{{ item.label }}</b> → Salientes: {{ item.salientes }} |
            Entrantes: {{ item.entrantes }} | Conectadas:
            {{ item.conectadas }}
          </p>
        </div>
      </div>
    </div>

    <button class="btn-block" @click="$emit('copiar-matriz')">
      Copiar matriz (texto)
    </button>
  </div>
</template>

<script>
export default {
  name: "GrafoMatriz",

  props: {
    matrizMejorada: {
      type: Object,
      required: true,
    },
    resumenFilas: {
      type: Array,
      required: true,
    },
    resumenColumnas: {
      type: Array,
      required: true,
    },
    resumenNodos: {
      type: Array,
      required: true,
    },
  },

  emits: ["copiar-matriz"],
};
</script>
