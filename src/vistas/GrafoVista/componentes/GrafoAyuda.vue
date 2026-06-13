<template>
  <div class="panel-body">
    <h3 class="panel-title">Cómo usar</h3>

    <ul class="help">
      <li><b>Doble click</b> en el lienzo → crea un nodo.</li>
      <li><b>Click</b> en un nodo → lo marca como <b>origen</b>.</li>
      <li><b>Click</b> en otro nodo → crea una arista y pide el peso.</li>
      <li><b>Doble click</b> en un nodo → permite renombrarlo.</li>
      <li><b>Doble click</b> en una arista → permite editar el peso.</li>
      <li><b>Arrastrar nodo</b> → permite reubicarlo.</li>
    </ul>

    <h3 class="panel-title">Reglas / validaciones</h3>

    <ul class="help">
      <li>El nombre del nodo debe tener entre 1 y 12 caracteres.</li>
      <li>No se permiten nombres duplicados.</li>
      <li>El peso puede ser entero o decimal.</li>
      <li>No se permiten aristas duplicadas.</li>
      <li>Una arista no dirigida se refleja en ambos lados de la matriz.</li>
    </ul>
  </div>
</template>

<script>
export default {
  name: "GrafoAyuda",
};
</script>
