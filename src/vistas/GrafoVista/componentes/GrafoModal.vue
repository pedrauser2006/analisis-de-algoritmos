<template>
  <div
    v-if="modal.abierto"
    class="modal-backdrop"
    @click.self="$emit('cerrar-modal')"
  >
    <div class="modal">
      <div class="modal-head">
        <h3 class="modal-title">{{ modal.titulo }}</h3>

        <button class="modal-x" @click="$emit('cerrar-modal')" title="Cerrar">
          ×
        </button>
      </div>

      <div class="modal-body">
        <label class="modal-label">{{ modal.label }}</label>

        <input
          ref="modalInput"
          class="modal-input"
          :value="modal.valor"
          :placeholder="modal.placeholder"
          @input="$emit('actualizar-valor', $event.target.value)"
          @keydown.enter.prevent="$emit('confirmar-modal')"
          @keydown.esc.prevent="$emit('cerrar-modal')"
        />

        <p v-if="modal.hint" class="modal-hint">
          {{ modal.hint }}
        </p>

        <div v-if="modal.error" class="modal-error">
          {{ modal.error }}
        </div>
      </div>

      <div class="modal-actions">
        <button class="btn-sec" @click="$emit('cerrar-modal')">Cancelar</button>
        <button class="btn" @click="$emit('confirmar-modal')">Guardar</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "GrafoModal",

  props: {
    modal: {
      type: Object,
      required: true,
    },
  },

  emits: ["cerrar-modal", "confirmar-modal", "actualizar-valor"],

  watch: {
    "modal.abierto"(abierto) {
      if (abierto) {
        this.enfocarInput();
      }
    },
  },

  mounted() {
    if (this.modal.abierto) {
      this.enfocarInput();
    }
  },

  methods: {
    enfocarInput() {
      this.$nextTick(() => {
        const input = this.$refs.modalInput;

        if (!input) return;

        input.focus();
        input.select();
      });
    },
  },
};
</script>
