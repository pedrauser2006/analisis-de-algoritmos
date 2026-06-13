<template>
  <div v-if="abierto" class="modal-backdrop" @click.self="$emit('cancelar')">
    <div class="tipo-arista-modal">
      <div class="tipo-arista-head">
        <h2>Tipo de arista</h2>

        <button class="modal-x" @click="$emit('cancelar')" title="Cerrar">
          ×
        </button>
      </div>

      <div class="tipo-arista-body">
        <p class="tipo-arista-texto">
          ¿La conexión entre
          <b>{{ fromLabel }}</b>
          y
          <b>{{ toLabel }}</b>
          será dirigida?
        </p>

        <div class="tipo-arista-preview">
          <span>{{ fromLabel }}</span>
          <strong>→ / —</strong>
          <span>{{ toLabel }}</span>
        </div>
      </div>

      <div class="tipo-arista-actions">
        <button class="btn-sec" @click="$emit('seleccionar', false)">
          No dirigida
        </button>

        <button class="btn" @click="$emit('seleccionar', true)">
          Dirigida
        </button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "GrafoTipoAristaModal",

  props: {
    abierto: {
      type: Boolean,
      required: true,
    },
    fromLabel: {
      type: String,
      default: "",
    },
    toLabel: {
      type: String,
      default: "",
    },
  },

  emits: ["cancelar", "seleccionar"],
};
</script>
