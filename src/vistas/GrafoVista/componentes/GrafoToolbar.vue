<template>
  <div class="top-actions">
    <button class="btn-sec" @click="$emit('toggle-panel')">
      {{ panelAbierto ? "Ocultar panel" : "Mostrar panel" }}
    </button>

    <button class="btn-sec" @click="$emit('exportar-json')">
      Exportar JSON
    </button>

    <button class="btn-sec" @click="$emit('trigger-import')">
      Importar JSON
    </button>

    <button class="btn" @click="$emit('limpiar')">Limpiar</button>

    <button class="btn-sec" title="Ver ayuda" @click="$emit('abrir-ayuda')">
      Ayuda
    </button>
  </div>
</template>

<script>
export default {
  name: "GrafoToolbar",

  props: {
    panelAbierto: {
      type: Boolean,
      required: true,
    },
  },

  emits: [
    "toggle-panel",
    "exportar-json",
    "trigger-import",
    "limpiar",
    "abrir-ayuda",
  ],
};
</script>
