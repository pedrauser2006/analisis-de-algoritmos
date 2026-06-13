<template>
  <div v-if="abierto" class="modal-backdrop" @click.self="$emit('cerrar')">
    <div class="matriz-modal">
      <div class="matriz-modal-head">
        <h2>Matriz de adyacencia</h2>

        <button class="modal-x" @click="$emit('cerrar')" title="Cerrar">
          ×
        </button>
      </div>

      <div class="matriz-modal-body">
        <GrafoMatriz
          :matriz-mejorada="matrizMejorada"
          :resumen-filas="resumenFilas"
          :resumen-columnas="resumenColumnas"
          :resumen-nodos="resumenNodos"
          @copiar-matriz="$emit('copiar-matriz')"
        />
      </div>

      <div class="matriz-modal-actions">
        <button class="btn-sec" @click="$emit('cerrar')">Cerrar</button>
      </div>
    </div>
  </div>
</template>

<script>
import GrafoMatriz from "./GrafoMatriz.vue";

export default {
  name: "GrafoMatrizModal",

  components: {
    GrafoMatriz,
  },

  props: {
    abierto: {
      type: Boolean,
      required: true,
    },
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

  emits: ["cerrar", "copiar-matriz"],
};
</script>
