<template>
  <section class="kruskal">
    <div class="cabecera">
      <h2 class="titulo">Kruskal</h2>
      <p class="subtitulo">
        Esta vista construye un grafo <b>no dirigido</b> y aplica Kruskal paso a
        paso. Las aristas aceptadas se resaltan en <b>verde</b> como parte de la
        solución final.
      </p>
    </div>

    <div class="acciones">
      <button class="btn btn-sec" @click="$emit('volver')">Volver</button>

      <select v-model="modo" class="select" @change="reiniciarResultado">
        <option value="min">Minimización</option>
        <option value="max">Maximización</option>
      </select>

      <button
        class="btn btn-sec"
        :class="{ activoCrearNodo: modoCrearNodoActivo }"
        :disabled="ejecutando"
        @click="alternarModoCrearNodo"
      >
        {{ modoCrearNodoActivo ? "Cancelar creación" : "Crear nodo" }}
      </button>

      <button class="btn" :disabled="ejecutando" @click="ejecutarKruskal">
        {{ ejecutando ? "Ejecutando..." : "Ejecutar Kruskal" }}
      </button>

      <button class="btn btn-sec" :disabled="ejecutando" @click="limpiarGrafo">
        Limpiar
      </button>

      <button class="btn btn-sec" :disabled="ejecutando" @click="exportarJSON">
        Exportar JSON
      </button>

      <button
        class="btn btn-sec"
        :disabled="ejecutando"
        @click="abrirImportacion"
      >
        Importar JSON
      </button>

      <button class="btn btn-sec btn-icono" @click="abrirAyuda">?</button>
      <button class="btn btn-sec" @click="abrirComoFunciona">
        Cómo funciona
      </button>

      <input
        ref="inputImportar"
        type="file"
        accept="application/json,.json"
        style="display: none"
        @change="importarJSON"
      />
    </div>

    <div class="card configuracion-card">
      <div class="paso-header">
        <span class="badge badge-dark">Editor gráfico</span>
        <h3>Área de construcción del grafo</h3>
      </div>

      <p class="ayuda ayuda-top">
        Puedes crear nodos con <b>doble click</b> directamente en el lienzo o
        usando el botón <b>Crear nodo</b> y luego haciendo click en el lienzo.
        Para crear una arista, selecciona un nodo y luego otro. El grafo no
        tiene dirección.
      </p>

      <p v-if="modoCrearNodoActivo" class="ayuda aviso-crear-nodo">
        Modo creación activo: puedes crear varios nodos haciendo click en zonas
        vacías del lienzo. Presiona <b>Cancelar creación</b> para salir.
      </p>

      <div class="config-grid config-grid-top">
        <div class="config-item">
          <span class="config-label">Nodos</span>
          <span class="config-value">{{ nodosOrdenados.length }}</span>
        </div>

        <div class="config-item">
          <span class="config-label">Aristas</span>
          <span class="config-value">{{ edgesLista.length }}</span>
        </div>

        <div class="config-item">
          <span class="config-label">Modo</span>
          <span class="config-value">
            {{ modo === "min" ? "Minimizar" : "Maximizar" }}
          </span>
        </div>

        <div class="config-item">
          <span class="config-label">Total</span>
          <span class="config-value">{{ totalResultado }}</span>
        </div>
      </div>
    </div>

    <div class="editor-layout">
      <div class="editor-main">
        <div class="lienzo" ref="networkKruskal"></div>

        <div v-if="nodosOrdenados.length === 0" class="vacio">
          Crea nodos con doble click o usando el botón <b>Crear nodo</b>.
        </div>
      </div>

      <aside class="editor-side">
        <div class="card panel-card">
          <div class="paso-header">
            <span class="badge badge-blue">Editor</span>
            <h3>Acciones</h3>
          </div>

          <div v-if="nodoSeleccionado" class="editor-panel">
            <div class="editor-kv">
              <span>Nodo seleccionado</span>
              <strong>{{ nodoSeleccionado.label }}</strong>
            </div>

            <button
              class="btn"
              :disabled="ejecutando"
              @click="abrirModalEditarNodoSeleccionado"
            >
              Renombrar nodo
            </button>

            <button
              class="btn btn-danger"
              :disabled="ejecutando"
              @click="eliminarNodoSeleccionado"
            >
              Eliminar nodo
            </button>
          </div>

          <div v-else-if="aristaSeleccionada" class="editor-panel">
            <div class="editor-kv">
              <span>Arista</span>
              <strong>
                {{ aristaSeleccionada.desdeLabel }} —
                {{ aristaSeleccionada.hastaLabel }}
              </strong>
            </div>

            <div class="editor-kv">
              <span>Peso</span>
              <strong>{{ aristaSeleccionada.label }}</strong>
            </div>

            <button
              class="btn"
              :disabled="ejecutando"
              @click="abrirModalEditarAristaSeleccionada"
            >
              Editar peso
            </button>

            <button
              class="btn btn-danger"
              :disabled="ejecutando"
              @click="eliminarAristaSeleccionada"
            >
              Eliminar arista
            </button>
          </div>

          <div v-else class="editor-empty">
            <div class="info-kruskal">
              <p>Selecciona un nodo para renombrarlo o eliminarlo.</p>

              <p>Selecciona una arista para editar su peso o eliminarla.</p>

              <p>
                Al ejecutar Kruskal, las aristas verdes mostrarán la solución
                final.
              </p>
            </div>
          </div>
        </div>
      </aside>
    </div>

    <div v-if="pasos.length > 0" class="pasos">
      <div class="card paso">
        <div class="paso-header">
          <span class="badge">Paso a paso</span>
          <h3>Aristas seleccionadas</h3>
        </div>

        <div class="tabla-wrap">
          <table class="tabla">
            <thead>
              <tr>
                <th>#</th>
                <th>Arista seleccionada</th>
                <th>Peso</th>
              </tr>
            </thead>

            <tbody>
              <tr
                v-for="(p, i) in pasos.filter((paso) => paso.aceptada)"
                :key="p.id + '-' + i"
              >
                <td>{{ i + 1 }}</td>
                <td>{{ p.desde }} — {{ p.hasta }}</td>
                <td>{{ p.peso }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="card paso resultado-final">
        <div class="paso-header">
          <span class="badge badge-green">Resultado</span>
          <h3>
            Resultado de Kruskal -
            {{ modo === "min" ? "Minimización" : "Maximización" }}
          </h3>
        </div>

        <div v-if="aristasAceptadas.length === 0" class="vacio-mini">
          Todavía no hay aristas aceptadas.
        </div>

        <div v-else class="lista-asignacion">
          <p v-for="a in aristasAceptadas" :key="'aceptada-' + a.id">
            <b>{{ a.desde }}</b> — <b>{{ a.hasta }}</b> | Peso:
            <b>{{ a.peso }}</b>
          </p>
        </div>

        <p class="total"><b>Total:</b> {{ totalResultado }}</p>
      </div>
    </div>

    <teleport to="body">
      <div
        v-if="modal.abierto"
        class="modal-backdrop"
        @click.self="cerrarModal"
      >
        <div class="modal-card">
          <div class="modal-head">
            <h3 class="modal-title">{{ modal.titulo }}</h3>
            <button class="modal-close" @click="cerrarModal">×</button>
          </div>

          <div
            v-if="modal.tipo === 'crearNodo' || modal.tipo === 'editarNodo'"
            class="modal-body"
          >
            <label class="modal-label">Nombre del nodo</label>
            <input
              ref="inputNombreNodo"
              v-model="modal.nombre"
              class="modal-input"
              type="text"
              placeholder="Ej: A, B, C"
              maxlength="12"
              @keydown.enter.prevent="confirmarGuardarNodo"
            />
          </div>

          <div
            v-else-if="
              modal.tipo === 'crearArista' || modal.tipo === 'editarArista'
            "
            class="modal-body"
          >
            <label class="modal-label">
              Peso de la arista
              <b>{{ modal.desdeLabel }}</b> — <b>{{ modal.hastaLabel }}</b>
            </label>

            <input
              ref="inputPesoArista"
              v-model="modal.peso"
              class="modal-input"
              type="number"
              step="any"
              placeholder="Ej: 1, 2, 5"
              @keydown.enter.prevent="confirmarGuardarArista"
            />
          </div>

          <div v-else-if="modal.tipo === 'ayuda'" class="modal-body">
            <div class="ayuda-modal">
              <p><b>Cómo usar Kruskal</b></p>
              <ul class="help-list">
                <li>El grafo es no dirigido.</li>
                <li>Puedes crear nodos con doble click en el lienzo.</li>
                <li>
                  También puedes usar <b>Crear nodo</b> y luego hacer varios
                  clicks en el lienzo para crear varios nodos.
                </li>
                <li>Para crear aristas, selecciona un nodo y luego otro.</li>
                <li>Minimización: ordena las aristas de menor a mayor.</li>
                <li>Maximización: ordena las aristas de mayor a menor.</li>
                <li>Una arista se acepta si no forma ciclo.</li>
                <li>
                  Las aristas válidas se incorporan automáticamente a la
                  solución final.
                </li>
              </ul>
            </div>
          </div>
          <div v-else-if="modal.tipo === 'comoFunciona'" class="modal-body">
            <div class="ayuda-modal">
              <p><b>¿Qué hace Kruskal?</b></p>

              <ul class="help-list">
                <li>
                  Construye un árbol de expansión conectando todos los nodos.
                </li>

                <li>
                  Evita automáticamente las conexiones que formarían ciclos.
                </li>

                <li>En minimización selecciona los pesos menores.</li>

                <li>En maximización selecciona los pesos mayores.</li>
              </ul>

              <hr class="help-divider" />

              <p><b>Interpretación visual</b></p>

              <ul class="help-list">
                <li>Las aristas verdes representan la solución final.</li>

                <li>El total muestra la suma de los pesos seleccionados.</li>
              </ul>
            </div>
          </div>
          <div class="modal-actions">
            <button class="btn btn-sec" @click="cerrarModal">
              {{
                modal.tipo === "ayuda" || modal.tipo === "comoFunciona"
                  ? "Cerrar"
                  : "Cancelar"
              }}
            </button>

            <button
              v-if="modal.tipo === 'crearNodo' || modal.tipo === 'editarNodo'"
              class="btn"
              @click="confirmarGuardarNodo"
            >
              Guardar nodo
            </button>

            <button
              v-else-if="
                modal.tipo === 'crearArista' || modal.tipo === 'editarArista'
              "
              class="btn"
              @click="confirmarGuardarArista"
            >
              Guardar arista
            </button>
          </div>
        </div>
      </div>
    </teleport>

    <teleport to="body">
      <transition name="fade">
        <div v-if="toast.visible" class="toast">
          {{ toast.mensaje }}
        </div>
      </transition>
    </teleport>
  </section>
</template>

<script>
import { nextTick } from "vue";
import { Network } from "vis-network/standalone";
import { DataSet } from "vis-data/standalone";

const COLOR_NORMAL = "rgba(148, 163, 184, 0.75)";
const COLOR_ACEPTADA = "#16a34a";

export default {
  name: "KruskalVista",
  emits: ["volver"],

  props: {
    nodes: {
      type: Array,
      default: () => [],
    },
    edges: {
      type: Array,
      default: () => [],
    },
  },

  data() {
    return {
      modo: "min",
      delayPaso: 900,
      ejecutando: false,
      modoCrearNodoActivo: false,

      network: null,
      nodesData: null,
      edgesData: null,

      contadorNodos: 0,
      contadorAristas: 0,

      primerNodoId: null,
      nodoSeleccionadoId: null,
      aristaSeleccionadaId: null,

      pasos: [],
      aristasAceptadas: [],

      modal: {
        abierto: false,
        tipo: "",
        titulo: "",
        nombre: "",
        peso: "",
        x: 0,
        y: 0,
        from: null,
        to: null,
        editId: null,
        desdeLabel: "",
        hastaLabel: "",
      },

      toast: {
        visible: false,
        mensaje: "",
        timeout: null,
      },
    };
  },

  computed: {
    nodosOrdenados() {
      if (!this.nodesData) return [];
      return [...this.nodesData.get()].sort(
        (a, b) => Number(a.id) - Number(b.id),
      );
    },

    edgesLista() {
      if (!this.edgesData) return [];
      return this.edgesData.get();
    },

    nodoSeleccionado() {
      if (!this.nodesData || this.nodoSeleccionadoId == null) return null;
      return this.nodesData.get(this.nodoSeleccionadoId) || null;
    },

    aristaSeleccionada() {
      if (!this.edgesData || this.aristaSeleccionadaId == null) return null;

      const edge = this.edgesData.get(this.aristaSeleccionadaId);
      if (!edge) return null;

      const desde = this.nodesData.get(edge.from);
      const hasta = this.nodesData.get(edge.to);

      return {
        ...edge,
        desdeLabel: desde?.label ?? edge.from,
        hastaLabel: hasta?.label ?? edge.to,
      };
    },

    totalResultado() {
      const total = this.aristasAceptadas.reduce(
        (acc, a) => acc + Number(a.peso),
        0,
      );

      return Number.isInteger(total) ? total : Number(total.toFixed(4));
    },
  },

  mounted() {
    this.nodesData = new DataSet([]);
    this.edgesData = new DataSet([]);

    this.network = new Network(
      this.$refs.networkKruskal,
      { nodes: this.nodesData, edges: this.edgesData },
      {
        physics: false,
        interaction: {
          dragNodes: true,
          dragView: false,
          zoomView: false,
          hover: true,
        },

        nodes: {
          shape: "circle",
          size: 42,
          borderWidth: 3,
          font: {
            color: "#f8fafc",
            size: 22,
            face: "Inter, Segoe UI, Arial, sans-serif",
          },
          color: {
            background: "#1d4ed8",
            border: "#93c5fd",
            highlight: {
              background: "#2563eb",
              border: "#bfdbfe",
            },
            hover: {
              background: "#2563eb",
              border: "#bfdbfe",
            },
          },
          shadow: {
            enabled: true,
            color: "rgba(0, 0, 0, 0.35)",
            size: 10,
            x: 0,
            y: 4,
          },
        },

        edges: {
          arrows: {
            to: {
              enabled: false,
            },
          },
          width: 3,
          selectionWidth: 5,
          hoverWidth: 4,
          color: {
            color: COLOR_NORMAL,
            highlight: "#f5b400",
            hover: "#ffd24d",
            inherit: false,
          },
          font: {
            color: "#f8fafc",
            size: 24,
            strokeWidth: 5,
            strokeColor: "rgba(15, 23, 42, 0.9)",
            align: "middle",
          },
          smooth: {
            enabled: false,
          },
        },
      },
    );

    this.cargarSnapshotInicial();

    this.network.on("click", (params) => {
      if (this.modal.abierto || this.ejecutando) return;

      if (
        this.modoCrearNodoActivo &&
        params.pointer &&
        !params.nodes.length &&
        !params.edges.length
      ) {
        this.abrirModalNodo(params.pointer.canvas.x, params.pointer.canvas.y);
        return;
      }

      if (params.nodes.length) {
        this.seleccionarNodo(params.nodes[0]);
        return;
      }

      if (params.edges.length) {
        this.seleccionarArista(params.edges[0]);
        return;
      }

      this.limpiarSeleccion();
    });

    this.network.on("doubleClick", (params) => {
      if (this.modal.abierto || this.ejecutando) return;

      if (params.nodes.length) {
        this.abrirModalEditarNodo(params.nodes[0]);
        return;
      }

      if (params.edges.length) {
        this.abrirModalEditarArista(params.edges[0]);
        return;
      }

      if (params.pointer) {
        this.abrirModalNodo(params.pointer.canvas.x, params.pointer.canvas.y);
      }
    });
  },

  beforeUnmount() {
    if (this.network) {
      this.network.destroy();
      this.network = null;
    }

    if (this.toast.timeout) {
      clearTimeout(this.toast.timeout);
    }
  },

  methods: {
    alternarModoCrearNodo() {
      if (this.ejecutando) return;

      this.modoCrearNodoActivo = !this.modoCrearNodoActivo;
      this.limpiarSeleccion();

      if (this.modoCrearNodoActivo) {
        this.mostrarToast("Haz click en el lienzo para crear nodos.");
      } else {
        this.mostrarToast("Modo creación cancelado.");
      }
    },

    cargarSnapshotInicial() {
      const nodes = Array.isArray(this.nodes) ? this.nodes : [];
      const edges = Array.isArray(this.edges) ? this.edges : [];

      if (!nodes.length) return;

      const nodos = nodes.map((n, index) => ({
        id: Number(n.id ?? index + 1),
        label: String(n.label ?? n.id ?? index + 1),
        x: Number.isFinite(Number(n.x)) ? Number(n.x) : undefined,
        y: Number.isFinite(Number(n.y)) ? Number(n.y) : undefined,
        fixed: false,
      }));

      const aristas = edges
        .filter((e) => e.from != null && e.to != null)
        .map((e, index) => {
          const peso = Number(e.peso ?? e.label ?? e.weight ?? 1);

          return {
            id: Number(e.id ?? index + 1),
            from: Number(e.from),
            to: Number(e.to),
            label: String(Number.isFinite(peso) ? peso : 1),
            peso: Number.isFinite(peso) ? peso : 1,
            arrows: { to: { enabled: false } },
            color: { color: COLOR_NORMAL },
            width: 3,
            dashes: false,
          };
        });

      this.nodesData.add(nodos);
      this.edgesData.add(aristas);

      this.contadorNodos = nodos.length
        ? Math.max(...nodos.map((n) => Number(n.id)))
        : 0;

      this.contadorAristas = aristas.length
        ? Math.max(...aristas.map((e) => Number(e.id)))
        : 0;
    },

    seleccionarNodo(nodeId) {
      this.nodoSeleccionadoId = nodeId;
      this.aristaSeleccionadaId = null;
      this.clickNodo(nodeId);
    },

    seleccionarArista(edgeId) {
      this.aristaSeleccionadaId = edgeId;
      this.nodoSeleccionadoId = null;
      this.primerNodoId = null;
    },

    limpiarSeleccion() {
      this.nodoSeleccionadoId = null;
      this.aristaSeleccionadaId = null;
      this.primerNodoId = null;
    },

    clickNodo(nodeId) {
      if (this.modoCrearNodoActivo) return;

      if (this.primerNodoId === null) {
        this.primerNodoId = nodeId;
        this.mostrarToast("Selecciona el segundo nodo para crear la arista.");
        return;
      }

      const from = this.primerNodoId;
      const to = nodeId;
      this.primerNodoId = null;

      if (from === to) {
        this.mostrarToast("No se permite una arista hacia el mismo nodo.");
        return;
      }

      const nodoFrom = this.nodesData.get(from);
      const nodoTo = this.nodesData.get(to);

      if (!nodoFrom || !nodoTo) return;

      this.abrirModalArista(from, to, nodoFrom.label, nodoTo.label);
    },

    abrirModalNodo(x, y) {
      this.modal = {
        abierto: true,
        tipo: "crearNodo",
        titulo: "Crear nodo",
        nombre: "",
        peso: "",
        x,
        y,
        from: null,
        to: null,
        editId: null,
        desdeLabel: "",
        hastaLabel: "",
      };

      nextTick(() => {
        this.$refs.inputNombreNodo?.focus();
        this.$refs.inputNombreNodo?.select?.();
      });
    },

    abrirModalEditarNodo(nodeId) {
      const nodo = this.nodesData.get(nodeId);
      if (!nodo) return;

      this.modal = {
        abierto: true,
        tipo: "editarNodo",
        titulo: "Renombrar nodo",
        nombre: nodo.label,
        peso: "",
        x: Number(nodo.x) || 0,
        y: Number(nodo.y) || 0,
        from: null,
        to: null,
        editId: nodeId,
        desdeLabel: "",
        hastaLabel: "",
      };

      nextTick(() => {
        this.$refs.inputNombreNodo?.focus();
        this.$refs.inputNombreNodo?.select?.();
      });
    },

    abrirModalEditarNodoSeleccionado() {
      if (!this.nodoSeleccionadoId) return;
      this.abrirModalEditarNodo(this.nodoSeleccionadoId);
    },

    abrirModalArista(from, to, desdeLabel, hastaLabel) {
      const existente = this.buscarAristaEntre(from, to);

      this.modal = {
        abierto: true,
        tipo: existente ? "editarArista" : "crearArista",
        titulo: existente ? "Editar arista" : "Crear arista",
        nombre: "",
        peso: existente ? String(existente.label ?? existente.peso ?? 1) : "1",
        x: 0,
        y: 0,
        from,
        to,
        editId: existente ? existente.id : null,
        desdeLabel,
        hastaLabel,
      };

      nextTick(() => {
        this.$refs.inputPesoArista?.focus();
        this.$refs.inputPesoArista?.select?.();
      });
    },

    abrirModalEditarArista(edgeId) {
      const edge = this.edgesData.get(edgeId);
      if (!edge) return;

      const desde = this.nodesData.get(edge.from);
      const hasta = this.nodesData.get(edge.to);

      this.modal = {
        abierto: true,
        tipo: "editarArista",
        titulo: "Editar arista",
        nombre: "",
        peso: String(edge.peso ?? edge.label ?? ""),
        x: 0,
        y: 0,
        from: edge.from,
        to: edge.to,
        editId: edge.id,
        desdeLabel: desde?.label ?? edge.from,
        hastaLabel: hasta?.label ?? edge.to,
      };

      nextTick(() => {
        this.$refs.inputPesoArista?.focus();
        this.$refs.inputPesoArista?.select?.();
      });
    },

    abrirModalEditarAristaSeleccionada() {
      if (!this.aristaSeleccionadaId) return;
      this.abrirModalEditarArista(this.aristaSeleccionadaId);
    },

    cerrarModal() {
      this.modal.abierto = false;
    },

    abrirAyuda() {
      this.modal = {
        abierto: true,
        tipo: "ayuda",
        titulo: "Ayuda - Kruskal",
        nombre: "",
        peso: "",
        x: 0,
        y: 0,
        from: null,
        to: null,
        editId: null,
        desdeLabel: "",
        hastaLabel: "",
      };
    },
    abrirComoFunciona() {
      this.modal = {
        abierto: true,
        tipo: "comoFunciona",
        titulo: "Cómo funciona Kruskal",
        nombre: "",
        peso: "",
        x: 0,
        y: 0,
        from: null,
        to: null,
        editId: null,
        desdeLabel: "",
        hastaLabel: "",
      };
    },

    confirmarGuardarNodo() {
      const nombre = (this.modal.nombre || "").trim();

      if (!nombre) {
        this.mostrarToast("Ingresa un nombre para el nodo.");
        return;
      }

      const duplicado = this.nodosOrdenados.some(
        (n) =>
          String(n.label).toLowerCase() === nombre.toLowerCase() &&
          n.id !== this.modal.editId,
      );

      if (duplicado) {
        this.mostrarToast("Ya existe un nodo con ese nombre.");
        return;
      }

      if (this.modal.tipo === "editarNodo" && this.modal.editId != null) {
        this.nodesData.update({
          id: this.modal.editId,
          label: nombre,
        });

        this.cerrarModal();
        this.reiniciarResultado();
        this.mostrarToast("Nodo actualizado correctamente.");
        return;
      }

      this.contadorNodos += 1;

      this.nodesData.add({
        id: this.contadorNodos,
        label: nombre,
        x: this.modal.x,
        y: this.modal.y,
        fixed: false,
      });

      this.cerrarModal();
      this.reiniciarResultado();

      if (this.modoCrearNodoActivo) {
        this.mostrarToast("Nodo creado. Puedes hacer click para crear otro.");
      } else {
        this.mostrarToast("Nodo creado correctamente.");
      }
    },

    confirmarGuardarArista() {
      const pesoNumero = Number(this.modal.peso);

      if (!Number.isFinite(pesoNumero)) {
        this.mostrarToast("Ingresa un peso válido.");
        return;
      }

      const existente =
        this.modal.editId != null
          ? this.edgesData.get(this.modal.editId)
          : this.buscarAristaEntre(this.modal.from, this.modal.to);

      if (existente) {
        this.edgesData.update({
          id: existente.id,
          from: this.modal.from,
          to: this.modal.to,
          label: String(pesoNumero),
          peso: pesoNumero,
          arrows: { to: { enabled: false } },
          color: { color: COLOR_NORMAL },
          width: 3,
          dashes: false,
        });
      } else {
        this.contadorAristas += 1;

        this.edgesData.add({
          id: this.contadorAristas,
          from: this.modal.from,
          to: this.modal.to,
          label: String(pesoNumero),
          peso: pesoNumero,
          arrows: { to: { enabled: false } },
          color: { color: COLOR_NORMAL },
          width: 3,
          dashes: false,
        });
      }

      this.cerrarModal();
      this.reiniciarResultado();
      this.mostrarToast("Arista guardada correctamente.");
    },

    buscarAristaEntre(a, b) {
      return this.edgesLista.find(
        (e) => (e.from === a && e.to === b) || (e.from === b && e.to === a),
      );
    },

    eliminarNodoSeleccionado() {
      if (!this.nodoSeleccionado) return;

      const confirmar = window.confirm(
        `¿Eliminar el nodo "${this.nodoSeleccionado.label}" y sus aristas conectadas?`,
      );
      if (!confirmar) return;

      const id = this.nodoSeleccionado.id;

      const relacionadas = this.edgesLista
        .filter((e) => e.from === id || e.to === id)
        .map((e) => e.id);

      if (relacionadas.length) this.edgesData.remove(relacionadas);
      this.nodesData.remove(id);

      this.limpiarSeleccion();
      this.reiniciarResultado();
      this.mostrarToast("Nodo eliminado correctamente.");
    },

    eliminarAristaSeleccionada() {
      if (!this.aristaSeleccionada) return;

      const confirmar = window.confirm(
        `¿Eliminar la arista "${this.aristaSeleccionada.desdeLabel} — ${this.aristaSeleccionada.hastaLabel}"?`,
      );
      if (!confirmar) return;

      this.edgesData.remove(this.aristaSeleccionada.id);
      this.limpiarSeleccion();
      this.reiniciarResultado();
      this.mostrarToast("Arista eliminada correctamente.");
    },

    limpiarGrafo() {
      if (this.ejecutando) return;

      this.nodesData.clear();
      this.edgesData.clear();

      this.contadorNodos = 0;
      this.contadorAristas = 0;
      this.modoCrearNodoActivo = false;

      this.limpiarSeleccion();
      this.reiniciarResultado();
      this.cerrarModal();
      this.mostrarToast("Grafo limpiado correctamente.");
    },

    async ejecutarKruskal() {
      if (this.ejecutando) return;

      this.modoCrearNodoActivo = false;
      this.reiniciarResultado();

      if (this.nodosOrdenados.length < 2) {
        this.mostrarToast("Necesitas al menos 2 nodos.");
        return;
      }

      if (this.edgesLista.length === 0) {
        this.mostrarToast("Necesitas al menos una arista.");
        return;
      }

      this.ejecutando = true;

      const padre = {};
      const rango = {};

      this.nodosOrdenados.forEach((n) => {
        padre[n.id] = n.id;
        rango[n.id] = 0;
      });

      const buscar = (x) => {
        if (padre[x] !== x) {
          padre[x] = buscar(padre[x]);
        }
        return padre[x];
      };

      const unir = (a, b) => {
        const raizA = buscar(a);
        const raizB = buscar(b);

        if (raizA === raizB) return false;

        if (rango[raizA] < rango[raizB]) {
          padre[raizA] = raizB;
        } else if (rango[raizA] > rango[raizB]) {
          padre[raizB] = raizA;
        } else {
          padre[raizB] = raizA;
          rango[raizA]++;
        }

        return true;
      };

      const aristas = this.edgesLista
        .map((e) => {
          const desde = this.nodesData.get(e.from);
          const hasta = this.nodesData.get(e.to);
          const peso = Number(e.peso ?? e.label ?? 1);

          return {
            id: e.id,
            from: e.from,
            to: e.to,
            desde: desde?.label ?? e.from,
            hasta: hasta?.label ?? e.to,
            peso: Number.isFinite(peso) ? peso : 1,
          };
        })
        .sort((a, b) =>
          this.modo === "min" ? a.peso - b.peso : b.peso - a.peso,
        );

      for (const arista of aristas) {
        const aceptada = unir(arista.from, arista.to);

        const paso = {
          ...arista,
          aceptada,
        };

        this.pasos.push(paso);

        if (aceptada) {
          this.aristasAceptadas.push(arista);
          this.pintarArista(arista.id);
        }

        await this.esperar(this.delayPaso);

        if (this.aristasAceptadas.length === this.nodosOrdenados.length - 1) {
          break;
        }
      }

      this.ejecutando = false;

      if (this.aristasAceptadas.length < this.nodosOrdenados.length - 1) {
        this.mostrarToast("El grafo no está completamente conectado.");
      } else {
        this.mostrarToast("Kruskal finalizado correctamente.");
      }
    },

    pintarArista(edgeId) {
      this.edgesData.update({
        id: edgeId,
        color: {
          color: COLOR_ACEPTADA,
          highlight: COLOR_ACEPTADA,
          hover: COLOR_ACEPTADA,
        },
        width: 5,
        dashes: false,
      });
    },

    reiniciarResultado() {
      this.pasos = [];
      this.aristasAceptadas = [];

      if (!this.edgesData) return;

      this.edgesLista.forEach((e) => {
        this.edgesData.update({
          id: e.id,
          color: { color: COLOR_NORMAL },
          width: 3,
          dashes: false,
          arrows: { to: { enabled: false } },
        });
      });
    },

    esperar(ms) {
      return new Promise((resolve) => setTimeout(resolve, ms));
    },

    abrirImportacion() {
      const el = this.$refs.inputImportar;
      if (!el) {
        this.mostrarToast("No se encontró el input de importación.");
        return;
      }

      el.value = "";
      el.click();
    },

    exportarJSON() {
      try {
        if (this.network) {
          this.network.storePositions();
        }

        let nombre = window.prompt(
          "Nombre del archivo exportado:",
          "grafo_kruskal",
        );

        if (nombre === null) return;

        nombre = String(nombre).trim();
        if (!nombre) nombre = "grafo_kruskal";

        const payload = {
          version: 1,
          tipo: "kruskal",
          modo: this.modo,
          exportedAt: new Date().toISOString(),
          state: {
            contadorNodos: this.contadorNodos,
            contadorAristas: this.contadorAristas,
            nodes: this.nodesData
              ? this.nodesData.get().map((n) => ({
                  ...n,
                  id: Number(n.id),
                  label: String(n.label ?? n.id),
                  x: Number.isFinite(Number(n.x)) ? Number(n.x) : 0,
                  y: Number.isFinite(Number(n.y)) ? Number(n.y) : 0,
                  fixed: false,
                }))
              : [],
            edges: this.edgesData
              ? this.edgesData.get().map((e) => ({
                  id: Number(e.id),
                  from: Number(e.from),
                  to: Number(e.to),
                  label: String(e.label ?? e.peso ?? 1),
                  peso: Number(e.peso ?? e.label ?? 1),
                  arrows: { to: { enabled: false } },
                  directed: false,
                }))
              : [],
          },
        };

        const jsonStr = JSON.stringify(payload, null, 2);
        const blob = new Blob([jsonStr], { type: "application/json" });
        const url = URL.createObjectURL(blob);

        const a = document.createElement("a");
        a.href = url;
        a.download = `${nombre}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();

        URL.revokeObjectURL(url);
        this.mostrarToast("Grafo exportado correctamente.");
      } catch (e) {
        console.error(e);
        this.mostrarToast("Falló la exportación del JSON.");
      }
    },

    async importarJSON(evt) {
      try {
        const file = evt?.target?.files?.[0];
        if (!file) return;

        const text = await file.text();
        const data = JSON.parse(text);
        const state = data?.state;

        if (
          !state ||
          !Array.isArray(state.nodes) ||
          !Array.isArray(state.edges)
        ) {
          this.mostrarToast("JSON inválido: falta state.nodes o state.edges.");
          return;
        }

        const nodes = state.nodes.map((n) => ({
          ...n,
          id: Number(n.id),
          label: String(n.label ?? n.id),
          x: Number.isFinite(Number(n.x)) ? Number(n.x) : 0,
          y: Number.isFinite(Number(n.y)) ? Number(n.y) : 0,
          fixed: false,
        }));

        const edges = state.edges.map((e) => {
          const peso = Number(e.peso ?? e.label ?? 1);

          return {
            id: Number(e.id),
            from: Number(e.from),
            to: Number(e.to),
            label: String(Number.isFinite(peso) ? peso : 1),
            peso: Number.isFinite(peso) ? peso : 1,
            arrows: { to: { enabled: false } },
            color: { color: COLOR_NORMAL },
            width: 3,
            dashes: false,
            directed: false,
          };
        });

        this.nodesData.clear();
        this.edgesData.clear();

        this.nodesData.add(nodes);
        this.edgesData.add(edges);

        const maxNodeId = nodes.length
          ? Math.max(...nodes.map((n) => Number(n.id)))
          : 0;

        const maxEdgeId = edges.length
          ? Math.max(...edges.map((e) => Number(e.id)))
          : 0;

        this.contadorNodos = Math.max(
          Number(state.contadorNodos) || 0,
          maxNodeId,
        );

        this.contadorAristas = Math.max(
          Number(state.contadorAristas) || 0,
          maxEdgeId,
        );

        if (data.modo === "min" || data.modo === "max") {
          this.modo = data.modo;
        }

        this.modoCrearNodoActivo = false;
        this.limpiarSeleccion();
        this.reiniciarResultado();
        this.cerrarModal();

        this.$nextTick(() => {
          this.network?.redraw();
        });

        this.mostrarToast("Grafo importado correctamente.");
      } catch (e) {
        console.error(e);
        this.mostrarToast("No se pudo importar el JSON.");
      } finally {
        if (evt?.target) evt.target.value = "";
      }
    },

    mostrarToast(mensaje) {
      if (this.toast.timeout) {
        clearTimeout(this.toast.timeout);
      }

      this.toast.visible = true;
      this.toast.mensaje = mensaje;

      this.toast.timeout = setTimeout(() => {
        this.toast.visible = false;
        this.toast.mensaje = "";
      }, 2600);
    },
  },
};
</script>

<style scoped src="@/estilos/kruskalVista.css"></style>
