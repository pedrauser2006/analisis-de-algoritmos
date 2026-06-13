<template>
  <div class="tabs">
    <button
      type="button"
      class="tab"
      :class="{ active: tabPanel === 'editor' }"
      @click="$emit('cambiar-tab', 'editor')"
    >
      Editor
    </button>

    <button type="button" class="tab" @click="$emit('abrir-matriz')">
      Matriz
    </button>
  </div>
</template>

<script>
export default {
  name: "GrafoTabs",

  props: {
    tabPanel: {
      type: String,
      required: true,
    },
  },

  emits: ["cambiar-tab", "abrir-matriz"],
};
</script>
