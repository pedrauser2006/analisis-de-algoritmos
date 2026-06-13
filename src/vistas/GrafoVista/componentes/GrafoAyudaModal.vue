<template>
  <div v-if="abierto" class="modal-backdrop" @click.self="$emit('cerrar')">
    <div class="help-modal">
      <div class="help-modal-head">
        <h2>Ayuda - Grafo</h2>

        <button class="modal-x" @click="$emit('cerrar')" title="Cerrar">
          ×
        </button>
      </div>

      <div class="help-modal-body">
        <section>
          <h3>Cómo usarlo</h3>

          <ul>
            <li><b>Doble click</b> en el lienzo para crear un nodo.</li>
            <li><b>Click</b> en un nodo para marcarlo como origen.</li>
            <li>
              <b>Click</b> en otro nodo para crear una arista y registrar su
              peso.
            </li>
            <li><b>Doble click</b> en un nodo para renombrarlo.</li>
            <li><b>Doble click</b> en una arista para editar su peso.</li>
            <li>Arrastra los nodos para acomodar el grafo visualmente.</li>
          </ul>
        </section>

        <section>
          <h3>Reglas / validaciones</h3>

          <ul>
            <li>El nombre del nodo debe tener entre 1 y 12 caracteres.</li>
            <li>No se permiten nombres duplicados.</li>
            <li>El peso puede ser entero o decimal.</li>
            <li>No se permiten aristas duplicadas.</li>
            <li>
              Una arista no dirigida se refleja en ambos lados de la matriz.
            </li>
          </ul>
        </section>

        <section>
          <h3>Acciones disponibles</h3>

          <ul>
            <li><b>Exportar JSON:</b> guarda el grafo actual.</li>
            <li><b>Importar JSON:</b> carga un grafo guardado previamente.</li>
            <li>
              <b>Limpiar:</b> elimina todos los nodos y aristas del lienzo.
            </li>
            <li>
              <b>Editor:</b> permite modificar nodos y aristas seleccionadas.
            </li>
            <li><b>Matriz:</b> muestra la matriz de adyacencia del grafo.</li>
          </ul>
        </section>
      </div>

      <div class="help-modal-actions">
        <button class="btn-sec" @click="$emit('cerrar')">Cerrar</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "GrafoAyudaModal",

  props: {
    abierto: {
      type: Boolean,
      required: true,
    },
  },

  emits: ["cerrar"],
};
</script>
