<template>
  <section class="grafo">
    <div class="top">
      <h2 class="titulo">Construye tu grafo</h2>

      <GrafoToolbar
        :panel-abierto="panelAbierto"
        @toggle-panel="togglePanel"
        @exportar-json="exportarJSON"
        @trigger-import="triggerImport"
        @limpiar="limpiar"
        @abrir-ayuda="abrirModalAyuda"
      />

      <input
        ref="fileInput"
        type="file"
        accept="application/json,.json"
        style="display: none"
        @change="importarJSON"
      />
    </div>

    <p class="subtitulo">
      Crea nodos, conecta aristas y visualiza la matriz de adyacencia de forma
      interactiva.
    </p>

    <GrafoBarraEstado
      :node-count="nodeCount"
      :edge-count="edgeCount"
      :origen-id="origenId"
      :label-de-nodo="labelDeNodo"
      :contar-aristas-nodo="contarAristasNodo"
      @cancelar-seleccion="cancelarSeleccion"
    />

    <div class="layout" :class="{ 'layout-sin-panel': !panelAbierto }">
      <GrafoLienzo @lienzo-listo="networkEl = $event" />

      <aside v-if="panelAbierto" class="panel">
        <GrafoTabs
          :tab-panel="tabPanel"
          @cambiar-tab="tabPanel = $event"
          @abrir-matriz="modalMatrizAbierto = true"
        />

        <GrafoEditor
          :seleccion="seleccion"
          :label-de-nodo="labelDeNodo"
          :contar-aristas-nodo="contarAristasNodo"
          :contar-salientes="contarSalientes"
          :contar-entrantes="contarEntrantes"
          @renombrar-nodo="abrirModalRenombrarNodo"
          @eliminar-nodo="eliminarNodo"
          @editar-peso="abrirModalEditarPeso"
          @eliminar-arista="eliminarArista"
        />
      </aside>
    </div>

    <GrafoModal
      :modal="modal"
      @cerrar-modal="cerrarModal"
      @confirmar-modal="confirmarModal"
      @actualizar-valor="modal.valor = $event"
    />

    <GrafoAyudaModal :abierto="modalAyudaAbierto" @cerrar="cerrarModalAyuda" />

    <GrafoMatrizModal
      :abierto="modalMatrizAbierto"
      :matriz-mejorada="matrizMejorada"
      :resumen-filas="resumenFilas"
      :resumen-columnas="resumenColumnas"
      :resumen-nodos="resumenNodos"
      @cerrar="modalMatrizAbierto = false"
      @copiar-matriz="copiarMatrizComoTexto"
    />
    <GrafoTipoAristaModal
      :abierto="modalTipoAristaAbierto"
      :from-label="
        tipoAristaPendiente ? labelDeNodo(tipoAristaPendiente.from) : ''
      "
      :to-label="tipoAristaPendiente ? labelDeNodo(tipoAristaPendiente.to) : ''"
      @cancelar="cancelarModalTipoArista"
      @seleccionar="seleccionarTipoArista"
    />
  </section>
</template>

<script>
import { configurarEventosNetwork } from "../utils/grafoEventosNetwork.js";
import { pintarCaminoJohnsonGrafo } from "../utils/grafoJohnson.js";
import { clickNodoGrafo } from "../utils/grafoClickHandlers.js";

import GrafoToolbar from "./GrafoToolbar.vue";
import GrafoBarraEstado from "./GrafoBarraEstado.vue";
import GrafoEditor from "./GrafoEditor.vue";
import GrafoModal from "./GrafoModal.vue";
import GrafoTabs from "./GrafoTabs.vue";
import GrafoLienzo from "./GrafoLienzo.vue";
import GrafoAyudaModal from "./GrafoAyudaModal.vue";
import GrafoMatrizModal from "./GrafoMatrizModal.vue";
import GrafoTipoAristaModal from "./GrafoTipoAristaModal.vue";

import { obtenerOpcionesGrafo } from "../utils/grafoNetworkOptions.js";

import {
  normalizarNumero as normalizarNumeroUtil,
  esNumeroValido as esNumeroValidoUtil,
} from "../utils/grafoValidaciones.js";

import {
  construirMatrizMejorada,
  construirResumenFilas,
  construirResumenColumnas,
  construirResumenNodos,
} from "../utils/grafoMatrizUtils.js";

import {
  triggerImportGrafo,
  exportarJSONGrafo,
  importarJSONGrafo,
} from "../utils/grafoPersistenciaHandlers.js";

import {
  seleccionarNodoGrafo,
  seleccionarAristaGrafo,
  cancelarSeleccionGrafo,
  crearSeleccionVaciaGrafo,
} from "../utils/grafoSeleccionHandlers.js";

import {
  obtenerLabelDeNodo,
  contarAristasNodo as contarAristasNodoUtil,
  contarSalientes as contarSalientesUtil,
  contarEntrantes as contarEntrantesUtil,
  validarNombreNodo as validarNombreNodoUtil,
  resaltarNodoOrigen,
  limpiarResaltadoVisual,
} from "../utils/grafoOperaciones.js";

import {
  eliminarNodoDesdeVista,
  eliminarAristaDesdeVista,
  construirTextoMatriz,
  copiarTextoAlPortapapeles,
  limpiarGrafo,
} from "../utils/grafoAcciones.js";

import {
  confirmarModalCrearNodo,
  confirmarModalRenombrarNodo,
  confirmarModalCrearArista,
  confirmarModalEditarPeso,
} from "../utils/grafoModalHandlers.js";

import {
  inicializarDatasets,
  crearNetwork,
  destruirNetwork,
} from "../utils/grafoInicializador.js";

import {
  abrirModalCrearNodoGrafo,
  abrirModalRenombrarNodoGrafo,
  abrirModalCrearAristaPesoGrafo,
  abrirModalEditarPesoGrafo,
  cerrarModalGrafo,
} from "../utils/grafoModalManager.js";

import {
  togglePanelGrafo,
  abrirModalAyudaGrafo,
  cerrarModalAyudaGrafo,
} from "../utils/grafoUiHandlers.js";

import {
  abrirModalTipoAristaGrafo,
  cancelarModalTipoAristaGrafo,
  seleccionarTipoAristaGrafo,
} from "../utils/grafoTipoAristaHandlers.js";

export default {
  name: "GrafoVista",

  components: {
    GrafoToolbar,
    GrafoBarraEstado,
    GrafoEditor,
    GrafoModal,
    GrafoTabs,
    GrafoLienzo,
    GrafoAyudaModal,
    GrafoMatrizModal,
    GrafoTipoAristaModal,
  },

  props: {
    initialNodes: { type: Array, default: () => [] },
    initialEdges: { type: Array, default: () => [] },
  },

  emits: ["snapshot", "irMatriz"],

  data() {
    return {
      network: null,
      networkEl: null,
      nodes: null,
      edges: null,

      contadorNodos: 0,
      contadorAristas: 0,
      origenId: null,

      panelAbierto: true,
      tabPanel: "editor",

      seleccion: crearSeleccionVaciaGrafo(),
      modalMatrizAbierto: false,
      modalTipoAristaAbierto: false,
      tipoAristaPendiente: null,

      modal: {
        abierto: false,
        tipo: "",
        titulo: "",
        label: "",
        placeholder: "",
        hint: "",
        valor: "",
        error: "",
        payload: null,
      },
      modalAyudaAbierto: false,

      pendienteArista: null,
    };
  },

  computed: {
    nodeCount() {
      return this.nodes ? this.nodes.length : 0;
    },

    edgeCount() {
      return this.edges ? this.edges.length : 0;
    },

    matrizMejorada() {
      return construirMatrizMejorada(this.nodes, this.edges);
    },

    resumenFilas() {
      return construirResumenFilas(this.matrizMejorada);
    },

    resumenColumnas() {
      return construirResumenColumnas(this.matrizMejorada);
    },

    resumenNodos() {
      return construirResumenNodos(
        this.matrizMejorada,
        this.resumenFilas,
        this.resumenColumnas,
        this.contarAristasNodo,
      );
    },
  },

  mounted() {
    inicializarDatasets(this);

    this.$nextTick(() => {
      crearNetwork(this, obtenerOpcionesGrafo());

      const camino = JSON.parse(
        localStorage.getItem("johnson_resultado") || "[]",
      );

      if (camino.length > 0) {
        this.pintarCaminoJohnson(camino);
      }
    });

    window.addEventListener("resize", this.ajustarVistaRed);
  },

  beforeUnmount() {
    destruirNetwork(this);
  },
  methods: {
    configurarEventosRed() {
      configurarEventosNetwork(this);
    },

    togglePanel() {
      togglePanelGrafo(this);
    },

    ajustarVistaRed() {
      if (!this.network) return;
      this.network.redraw();
    },

    emitSnapshot() {
      this.$emit("snapshot", {
        nodes: this.nodes.get(),
        edges: this.edges.get(),
      });
    },

    labelDeNodo(id) {
      return obtenerLabelDeNodo(this.nodes, id);
    },

    async pintarCaminoJohnson(camino) {
      await pintarCaminoJohnsonGrafo({
        nodes: this.nodes,
        edges: this.edges,
        camino,
        labelDeNodo: this.labelDeNodo,
      });
    },

    normalizarNumero(valor) {
      return normalizarNumeroUtil(valor);
    },

    esNumeroValido(valor) {
      return esNumeroValidoUtil(valor);
    },

    validarNombreNodo(nombre) {
      return validarNombreNodoUtil(this.nodes, nombre);
    },

    seleccionarNodo(id) {
      seleccionarNodoGrafo(this, id);
    },

    seleccionarArista(edgeId) {
      seleccionarAristaGrafo(this, edgeId);
    },

    cancelarSeleccion() {
      cancelarSeleccionGrafo(this);
    },

    clickNodo(destinoId) {
      clickNodoGrafo(this, destinoId);
    },

    highlightOrigen(id) {
      resaltarNodoOrigen(this.nodes, id);
    },

    clearHighlight() {
      limpiarResaltadoVisual(this.nodes, this.edges);
    },

    abrirModalCrearNodo(x, y) {
      abrirModalCrearNodoGrafo(this, x, y);
    },

    abrirModalRenombrarNodo(nodeId) {
      abrirModalRenombrarNodoGrafo(this, nodeId);
    },

    abrirModalTipoArista(from, to) {
      abrirModalTipoAristaGrafo(this, from, to);
    },

    cancelarModalTipoArista() {
      cancelarModalTipoAristaGrafo(this);
    },

    seleccionarTipoArista(dirigida) {
      seleccionarTipoAristaGrafo(this, dirigida);
    },

    abrirModalCrearAristaPeso(from, to) {
      abrirModalCrearAristaPesoGrafo(this, from, to);
    },

    abrirModalEditarPeso(edgeId) {
      abrirModalEditarPesoGrafo(this, edgeId);
    },

    cerrarModal() {
      cerrarModalGrafo(this);
    },

    confirmarModal() {
      const tipo = this.modal.tipo;

      if (tipo === "crearNodo") return confirmarModalCrearNodo(this);
      if (tipo === "renombrarNodo") return confirmarModalRenombrarNodo(this);
      if (tipo === "crearArista") return confirmarModalCrearArista(this);
      if (tipo === "editarPeso") return confirmarModalEditarPeso(this);
    },

    crearSeleccionVaciaLocal() {
      return crearSeleccionVaciaGrafo();
    },

    eliminarNodo(nodeId) {
      eliminarNodoDesdeVista(this, nodeId);
    },

    eliminarArista(edgeId) {
      eliminarAristaDesdeVista(this, edgeId);
    },

    copiarMatrizComoTexto() {
      const texto = construirTextoMatriz({
        matrizMejorada: this.matrizMejorada,
        resumenFilas: this.resumenFilas,
        resumenColumnas: this.resumenColumnas,
        resumenNodos: this.resumenNodos,
      });

      copiarTextoAlPortapapeles(texto);
    },

    limpiar() {
      limpiarGrafo(this);
    },

    abrirModalAyuda() {
      abrirModalAyudaGrafo(this);
    },

    cerrarModalAyuda() {
      cerrarModalAyudaGrafo(this);
    },

    triggerImport() {
      triggerImportGrafo(this);
    },

    exportarJSON() {
      exportarJSONGrafo(this);
    },

    async importarJSON(evt) {
      await importarJSONGrafo(this, evt);
    },

    contarAristasNodo(nodeId) {
      return contarAristasNodoUtil(this.edges, nodeId);
    },

    contarSalientes(nodeId) {
      return contarSalientesUtil(this.edges, nodeId);
    },

    contarEntrantes(nodeId) {
      return contarEntrantesUtil(this.edges, nodeId);
    },
  },
};
</script>

<style scoped src="../estilos/grafoVista.css"></style>
