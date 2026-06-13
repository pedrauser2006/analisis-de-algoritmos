<template>
  <div class="lienzo" ref="networkEl"></div>
</template>

<script>
export default {
  name: "GrafoLienzo",

  emits: ["lienzo-listo"],

  mounted() {
    this.$emit("lienzo-listo", this.$refs.networkEl);
  },
};
</script>
