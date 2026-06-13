<template>
  <div class="barra">
    <span>
      Nodos: <b>{{ nodeCount }}</b>
    </span>

    <span>
      Aristas: <b>{{ edgeCount }}</b>
    </span>

    <span v-if="origenId !== null" class="chip">
      Origen seleccionado:
      <b>{{ labelDeNodo(origenId) }}</b>

      <button
        class="chip-x"
        @click="$emit('cancelar-seleccion')"
        title="Cancelar"
      >
        ×
      </button>
    </span>

    <span v-if="origenId !== null">
      Aristas en origen:
      <b>{{ contarAristasNodo(origenId) }}</b>
    </span>
  </div>
</template>

<script>
export default {
  name: "GrafoBarraEstado",

  props: {
    nodeCount: {
      type: Number,
      required: true,
    },

    edgeCount: {
      type: Number,
      required: true,
    },

    origenId: {
      required: false,
      default: null,
    },

    labelDeNodo: {
      type: Function,
      required: true,
    },

    contarAristasNodo: {
      type: Function,
      required: true,
    },
  },

  emits: ["cancelar-seleccion"],
};
</script>
