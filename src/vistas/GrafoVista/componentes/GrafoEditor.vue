<template>
  <div class="panel-body">
    <h3 class="panel-title">Editor</h3>

    <div v-if="seleccion.tipo === 'none'" class="empty">
      <p><b>Tip:</b> Selecciona un nodo o una arista para editar.</p>
      <p>O crea un nodo con doble click en el lienzo.</p>
    </div>

    <div v-else-if="seleccion.tipo === 'node'" class="card editor-card">
      <div class="editor-row">
        <span class="editor-label">Nodo</span>
        <span class="editor-value">{{ seleccion.label }}</span>
      </div>

      <div class="editor-row">
        <span class="editor-label">Aristas conectadas</span>
        <span class="editor-value">{{ contarAristasNodo(seleccion.id) }}</span>
      </div>

      <div class="editor-row">
        <span class="editor-label">Salientes</span>
        <span class="editor-value">{{ contarSalientes(seleccion.id) }}</span>
      </div>

      <div class="editor-row">
        <span class="editor-label">Entrantes</span>
        <span class="editor-value">{{ contarEntrantes(seleccion.id) }}</span>
      </div>

      <button class="btn-block" @click="$emit('renombrar-nodo', seleccion.id)">
        Renombrar nodo
      </button>

      <button class="btn-danger" @click="$emit('eliminar-nodo', seleccion.id)">
        Eliminar nodo
      </button>

      <p class="mini">
        * Al eliminar el nodo, también se eliminan sus aristas conectadas.
      </p>
    </div>

    <div v-else-if="seleccion.tipo === 'edge'" class="card editor-card">
      <div class="editor-row">
        <span class="editor-label">Arista</span>
        <span class="editor-value">
          {{ labelDeNodo(seleccion.from) }}
          <span v-if="seleccion.directed">→</span>
          <span v-else>—</span>
          {{ labelDeNodo(seleccion.to) }}
        </span>
      </div>

      <div class="editor-row">
        <span class="editor-label">Tipo</span>
        <span class="editor-value">
          {{ seleccion.directed ? "Dirigida" : "No dirigida" }}
        </span>
      </div>

      <div class="editor-row">
        <span class="editor-label">Peso</span>
        <span class="editor-value">{{ seleccion.label }}</span>
      </div>

      <button class="btn-block" @click="$emit('editar-peso', seleccion.id)">
        Editar peso
      </button>

      <button
        class="btn-danger"
        @click="$emit('eliminar-arista', seleccion.id)"
      >
        Eliminar arista
      </button>
    </div>
  </div>
</template>

<script>
export default {
  name: "GrafoEditor",

  props: {
    seleccion: {
      type: Object,
      required: true,
    },
    labelDeNodo: {
      type: Function,
      required: true,
    },
    contarAristasNodo: {
      type: Function,
      required: true,
    },
    contarSalientes: {
      type: Function,
      required: true,
    },
    contarEntrantes: {
      type: Function,
      required: true,
    },
  },

  emits: ["renombrar-nodo", "eliminar-nodo", "editar-peso", "eliminar-arista"],
};
</script>
