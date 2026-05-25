<template>
  <div
    class="dijkstra"
    ref="zonaCaptura"
    @mousemove="moverNodo"
    @mouseup="detenerArrastre"
  >
    <h2 class="titulo">Dijkstra</h2>

    <!-- 🔝 BARRA SUPERIOR -->
    <div class="toolbar">
      <button
        :class="['btn-tool', { activo: herramientaActiva === 'nodo' }]"
        @click="seleccionarHerramienta('nodo')"
      >
        Nodo
      </button>

      <button
        :class="['btn-tool', { activo: herramientaActiva === 'conectar' }]"
        @click="seleccionarHerramienta('conectar')"
      >
        Conectar
      </button>

      <button
        :class="['btn-tool', { activo: herramientaActiva === 'mover' }]"
        @click="seleccionarHerramienta('mover')"
      >
        Mover
      </button>

      <button
        :class="['btn-tool', { activo: herramientaActiva === 'borrar' }]"
        @click="seleccionarHerramienta('borrar')"
      >
        Borrar
      </button>

      <button
        :class="['btn-tool', { activo: herramientaActiva === 'texto' }]"
        @click="seleccionarHerramienta('texto')"
      >
        Mensaje
      </button>

      <button class="btn-sec" @click="mostrarAyuda = true">❓ Help</button>

      <div class="spacer"></div>

      <button @click="abrirExportar">Exportar</button>

      <button @click="$refs.fileInput.click()">Importar JSON</button>
      <input type="file" ref="fileInput" hidden @change="importarJSON" />
    </div>

    <!-- 🔝 crear nodo -->
    <transition name="modal-fade">
      <div v-if="modalNodo" class="modal-dijkstra">
        <div class="modal-contenido">
          <h3>Crear Nodo</h3>

          <input v-model="nombreNodoTemp" placeholder="Nombre del nodo" />

          <div class="acciones">
            <button class="btn" @click="confirmarNodo">Crear</button>
            <button class="btn-sec" @click="modalNodo = false">Cancelar</button>
          </div>
        </div>
      </div>
    </transition>

    <!-- 🔝 conectar nodo -->

    <transition name="modal-fade">
      <div v-if="modalConexion" class="modal-dijkstra">
        <div class="modal-contenido">
          <h3>Conectar nodos</h3>
          <p class="mensaje-direccion">
            Nota: No se deben poner aristas sin direccionamiento.
          </p>

          <input v-model="pesoConexion" placeholder="Peso" />

          <div class="acciones">
            <button
              :class="{ activo: direccion === 'derecha' }"
              @click="direccion = 'derecha'"
            >
              →
            </button>

            <button
              :class="{ activo: direccion === 'izquierda' }"
              @click="direccion = 'izquierda'"
            >
              ←
            </button>

            <button
              :class="{ activo: direccion === 'ambos' }"
              @click="direccion = 'ambos'"
            >
              ↔
            </button>
          </div>

          <div class="acciones">
            <button class="btn" @click="confirmarConexion">Crear</button>
            <button class="btn-sec" @click="modalConexion = false">
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </transition>

    <transition name="modal-fade">
      <div v-if="modalTexto" class="modal-dijkstra">
        <div class="modal-contenido">
          <h3>Texto</h3>

          <div class="form-group">
            <label>Contenido</label>
            <input v-model="contenidoTextoTemp" placeholder="Escribe aqui..." />
          </div>

          <div class="acciones">
            <button class="btn-resolver" @click="confirmarTexto">
              Agregar
            </button>
            <button class="btn-sec" @click="cancelarTexto">Cancelar</button>
          </div>
        </div>
      </div>
    </transition>

    <!-- 🧠 CANVAS -->
    <div class="lienzo" ref="lienzo"></div>

    <!-- 🔽 BOTONES IZQUIERDA -->
    <div class="controles izquierda">
      <button @click="abrirResolver">▶</button>
      <button @click="mostrarMatriz = true">▦</button>
    </div>

    <!-- 🔽 BOTONES DERECHA -->
    <div class="controles derecha">
      <button @click="limpiarTodo">🧹</button>
    </div>

    <!-- 📦 MODAL EXPORTAR -->
    <transition name="modal-fade">
      <div v-if="modalExportar" class="modal-dijkstra">
        <div class="modal-contenido">
          <h3>Exportar como</h3>

          <div class="export-options">
            <button class="export-btn" @click="seleccionarFormato('png')">
              📷 Imagen (PNG)
            </button>
            <button class="export-btn" @click="seleccionarFormato('pdf')">
              📄 PDF
            </button>
            <button class="export-btn" @click="seleccionarFormato('json')">
              🧾 JSON
            </button>
          </div>

          <button class="btn-sec" @click="modalExportar = false">
            Cancelar
          </button>
        </div>
      </div>
    </transition>

    <!-- 📦 MODAL NOMBRE -->
    <transition name="modal-fade">
      <div v-if="modalNombre" class="modal-dijkstra">
        <div class="modal-contenido">
          <h3>Nombre del archivo</h3>

          <input v-model="nombreArchivo" placeholder="Ej: mi_grafo" />

          <button class="btn-descargar" @click="descargar">Descargar</button>
          <button class="btn-sec" @click="modalNombre = false">Cancelar</button>
        </div>
      </div>
    </transition>

    <!-- 📦 MODAL RESOLVER -->
    <transition name="modal-fade">
      <div v-if="modalResolver" class="modal-dijkstra">
        <div class="modal-contenido">
          <h3>Resolver Dijkstra</h3>

          <div class="form-group">
            <label>Modo:</label>

            <div class="modo-selector">
              <button
                :class="[
                  'btn-modo',
                  'min',
                  {
                    activo: modoCalculo === 'min',
                    inactivo: modoCalculo !== 'min',
                  },
                ]"
                @click="modoCalculo = 'min'"
              >
                ⬇ Minimizar
              </button>

              <button
                :class="[
                  'btn-modo',
                  'max',
                  {
                    activo: modoCalculo === 'max',
                    inactivo: modoCalculo !== 'max',
                  },
                ]"
                @click="modoCalculo = 'max'"
              >
                ⬆ Maximizar
              </button>
            </div>
          </div>

          <div class="form-group">
            <label>Origen:</label>
            <select v-model="origen">
              <option disabled value="">Seleccione un nodo</option>
              <option v-for="n in listaNodos" :key="n.id" :value="String(n.id)">
                {{ n.original || n.label.split("\n")[0] }}
              </option>
            </select>
          </div>

          <div class="form-group">
            <label>Destino:</label>
            <select v-model="destino">
              <option disabled value="">Seleccione un nodo</option>
              <option v-for="n in listaNodos" :key="n.id" :value="String(n.id)">
                {{ n.original || n.label.split("\n")[0] }}
              </option>
            </select>
          </div>

          <div class="acciones">
            <button class="btn-resolver" @click="resolver">Resolver</button>
            <button class="btn-sec" @click="modalResolver = false">
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </transition>

    <transition name="modal-fade">
      <div
        v-if="mostrarAyuda"
        class="modal-dijkstra"
        @click.self="mostrarAyuda = false"
      >
        <div class="modal-contenido ayuda">
          <div class="ayuda-header">
            <h2>🚦 Guía rápida de uso</h2>
            <p>
              Aprende a crear y resolver grafos con el algoritmo de Dijkstra.
            </p>
          </div>

          <div class="ayuda-grid">
            <div class="ayuda-card">
              <span>🧩</span>
              <div>
                <h3>Crear nodos</h3>
                <p>
                  Selecciona la herramienta <b>"Nodo"</b> y haz clic en el
                  lienzo para añadir nuevos vértices.
                </p>
              </div>
            </div>

            <div class="ayuda-card">
              <span>🔗</span>
              <div>
                <h3>Conectar nodos</h3>
                <p>
                  Usa <b>"Conectar"</b>, selecciona dos nodos y define el peso
                  de la arista.
                </p>

                <div class="direccion-box">
                  <div class="dir-item">
                    <span>→</span>
                    Ida
                  </div>

                  <div class="dir-item">
                    <span>←</span>
                    Vuelta
                  </div>

                  <div class="dir-item">
                    <span>↔</span>
                    Ambos sentidos
                  </div>
                </div>

                <div class="nota-importante">
                  ⚠️ Nota: Todas las aristas deben tener dirección definida.
                  Evita crear conexiones sin direccionamiento.
                </div>
              </div>
            </div>

            <div class="ayuda-card">
              <span>✏️</span>
              <div>
                <h3>Agregar texto</h3>
                <p>
                  Usa la herramienta <b>"Texto"</b> para añadir anotaciones o
                  referencias dentro del grafo.
                </p>
              </div>
            </div>

            <div class="ayuda-card">
              <span>🖱</span>
              <div>
                <h3>Mover elementos</h3>
                <p>
                  Con <b>"Mover"</b> puedes arrastrar nodos y textos libremente.
                </p>
              </div>
            </div>

            <div class="ayuda-card">
              <span>🗑</span>
              <div>
                <h3>Eliminar</h3>
                <p>
                  La herramienta <b>"Borrar"</b> elimina nodos o textos con
                  confirmación previa.
                </p>
              </div>
            </div>

            <div class="ayuda-card">
              <span>▶</span>
              <div>
                <h3>Resolver Dijkstra</h3>
                <p>
                  Presiona el botón <b>▶</b>, elige el nodo origen y destino, y
                  el sistema calculará la ruta óptima.
                </p>
              </div>
            </div>

            <div class="ayuda-card">
              <span>💾</span>
              <div>
                <h3>Guardar y cargar</h3>
                <p>
                  Exporta tu trabajo en <b>JSON</b>, <b>PNG</b> o <b>PDF</b>, e
                  importa grafos previamente guardados.
                </p>
              </div>
            </div>
          </div>

          <button class="btn-sec cerrar-btn" @click="mostrarAyuda = false">
            Entendido
          </button>
        </div>
      </div>
    </transition>

    <!-- ⚠️ CONFIRMACIÓN -->
    <transition name="modal-fade">
      <div
        v-if="confirmarVisible"
        class="modal-dijkstra"
        @click.self="confirmarVisible = false"
      >
        <div class="modal-confirmacion">
          <h3>⚠ Confirmar</h3>
          <p>{{ mensajeConfirmacion }}</p>

          <button class="btn-confirmar" @click="confirmarAccion">
            Aceptar
          </button>
          <button class="btn-cancelar" @click="confirmarVisible = false">
            Cancelar
          </button>
        </div>
      </div>
    </transition>

    <!-- 📊 MODAL RESULTADO -->
    <transition name="modal-fade">
      <div v-if="modalResultado" class="modal-dijkstra">
        <div class="modal-contenido">
          <h3>
            {{
              modoCalculo === "min" ? "Camino más corto" : "Camino más largo"
            }}
          </h3>

          <p>
            <strong>Camino:</strong>
            {{ resultadoCamino.join(" → ") }}
          </p>

          <p>
            <strong>Distancia:</strong>
            {{ resultadoDistancia }}
          </p>

          <button class="btn-sec" @click="modalResultado = false">
            Cerrar
          </button>
        </div>
      </div>
    </transition>

    <transition name="modal-fade">
      <div
        v-if="mostrarMatriz"
        class="modal-dijkstra"
        @click.self="mostrarMatriz = false"
      >
        <div
          class="modal-contenido matriz-modal"
          style="width: 95%; max-width: 1200px"
          :class="claseDensidadMatriz"
        >
          <div class="matriz-modal-head">
            <h3 class="titulo-matriz">Matriz de adyacencia</h3>
            <span v-if="hayCaminoResaltadoMatriz" class="matriz-pill-asignado"
              >Asignado</span
            >
          </div>

          <div v-if="matrizNodos.length === 0" class="matriz-modal-vacio">
            <p>No hay nodos para mostrar.</p>
          </div>

          <div v-else ref="matrizContenedorScroll" class="matriz-contenedor">
            <table class="matriz-tabla">
              <thead>
                <tr>
                  <th class="matriz-esquina" aria-hidden="true"></th>
                  <th
                    v-for="n in matrizNodos"
                    :key="'c-' + n.id"
                    scope="col"
                    class="matriz-etiqueta-col"
                  >
                    {{ n.label }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(fila, index) in matrizAdyacencia"
                  :key="'f-' + matrizNodos[index].id"
                >
                  <th scope="row" class="matriz-etiqueta-fila">
                    {{ matrizNodos[index].label }}
                  </th>
                  <td
                    v-for="(valor, colIndex) in fila"
                    :key="colIndex"
                    :class="{
                      'celda-camino-optimo': esCeldaCaminoOptimo(
                        index,
                        colIndex,
                      ),
                    }"
                  >
                    {{ valor }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <button
            type="button"
            class="btn-sec matriz-btn-cerrar"
            @click="mostrarMatriz = false"
          >
            Cerrar
          </button>
        </div>
      </div>
    </transition>

    <transition name="modal-fade">
      <div
        v-if="modalErrorMax"
        class="modal-dijkstra"
        @click.self="modalErrorMax = false"
      >
        <div class="modal-contenido">
          <h3>No se puede maximizar</h3>
          <p>
            El grafo tiene ciclos. La ruta más larga solo se puede calcular en
            un grafo acíclico.
          </p>
          <button class="btn-sec" @click="modalErrorMax = false">Cerrar</button>
        </div>
      </div>
    </transition>

    <transition name="modal-fade">
      <div
        v-if="modalErrorCamposResolver"
        class="modal-dijkstra"
        @click.self="modalErrorCamposResolver = false"
      >
        <div class="modal-contenido">
          <h3>Faltan datos para resolver</h3>
          <p>
            Selecciona el nodo de origen y el nodo de destino antes de
            continuar.
          </p>
          <button class="btn-sec" @click="modalErrorCamposResolver = false">
            Cerrar
          </button>
        </div>
      </div>
    </transition>

    <transition name="modal-fade">
      <div
        v-if="modalErrorAristasMixtas"
        class="modal-dijkstra"
        @click.self="modalErrorAristasMixtas = false"
      >
        <div class="modal-contenido modal-error-aristas">
          <h3>No se puede resolver este ejercicio</h3>
          <p>
            No se pueden resolver ejercicios si existen aristas con valores de
            diferente signo. Se encontraron aristas negativas mientras el resto
            son positivas.
          </p>

          <div class="aristas-error-lista">
            <p><strong>Aristas con valor negativo:</strong></p>
            <ul>
              <li v-for="arista in aristasConErrores" :key="arista.id">
                {{ arista.from }} a {{ arista.to }}:
                <span class="valor-negativo">{{ arista.peso }}</span>
              </li>
            </ul>
          </div>

          <div class="acciones-aristas">
            <button
              class="btn-convertir-positivo"
              @click="convertirTodasAPositivas"
            >
              Convertir todas a positivo
            </button>
            <button
              class="btn-convertir-negativo"
              @click="convertirTodasANegativas"
            >
              Convertir todas a negativo
            </button>
          </div>
        </div>
      </div>
    </transition>

    <div
      v-for="(t, i) in textos"
      :key="i"
      class="texto"
      :style="{ top: t.y + 'px', left: t.x + 'px' }"
      @mousedown.stop="manejarTextoClick(t, i, $event)"
    >
      <input v-model="t.contenido" />
    </div>
  </div>
</template>

<script>
import { Network } from "vis-network/standalone";
import { DataSet } from "vis-data/standalone";
import jsPDF from "jspdf";
export default {
  name: "DijkstraVista",

  data() {
    return {
      modalExportar: false,
      modalNombre: false,
      modalResolver: false,

      formato: "",
      nombreArchivo: "",

      modoCalculo: "min",
      origen: "",
      destino: "",

      confirmarVisible: false,
      mensajeConfirmacion: "",
      accionPendiente: null,

      mostrarMatriz: false,

      herramientaActiva: null,

      nodoSeleccionado: null,
      nodoInicioConexion: null,

      modalNodo: false,
      nombreNodoTemp: "Nodo",
      posicionTemp: null,

      modalConexion: false,
      pesoConexion: "",
      direccion: "derecha",

      nodoFinConexion: null,
      modalTexto: false,
      contenidoTextoTemp: "",
      posicionTextoTemp: null,

      arrastrando: false,
      nodoArrastrando: null,

      textos: [],

      offsetX: 0,
      offsetY: 0,

      network: null,
      nodes: null,
      edges: null,
      contadorNodos: 0,
      contadorAristas: 0,

      mostrarAyuda: false,

      modalResultado: false,
      resultadoCamino: [],
      resultadoDistancia: 0,
      modalErrorMax: false,
      modalErrorCamposResolver: false,
      modalErrorAristasMixtas: false,
      aristasConErrores: [],
    };
  },
  mounted() {
    this.nodes = new DataSet([]);
    this.edges = new DataSet([]);

    const options = {
      physics: false, // 🔥 igual que el otro (sin movimiento raro)
      interaction: {
        dragNodes: true,
        dragView: true,
        zoomView: false,
      },

      nodes: {
        shape: "circle",
        size: 32,
        widthConstraint: { minimum: 64, maximum: 64 },
        heightConstraint: { minimum: 64, valign: "middle" },
        color: {
          background: "#3b82f6",
          border: "#1d4ed8",
        },
        font: { color: "#fff", size: 15 },
      },

      edges: {
        arrows: {
          to: { enabled: true, scaleFactor: 0.6 },
        },
        smooth: {
          enabled: true,
          type: "curvedCW",
          roundness: 0.2,
        },
        font: {
          align: "middle",
        },
      },
    };

    this.network = new Network(
      this.$refs.lienzo,
      { nodes: this.nodes, edges: this.edges },
      options,
    );

    this.network.on("click", (params) => {
      // CLICK EN VACÍO
      if (params.nodes.length === 0) {
        const pos = params.pointer.canvas;

        if (this.herramientaActiva === "texto") {
          this.posicionTextoTemp = {
            x: params.pointer.DOM.x,
            y: params.pointer.DOM.y,
          };
          this.contenidoTextoTemp = "";
          this.modalTexto = true;
        }

        if (this.herramientaActiva === "nodo") {
          this.posicionTemp = pos;
          this.modalNodo = true;
        }
      }

      if (params.edges.length > 0 && this.herramientaActiva === "borrar") {
        const edgeId = params.edges[0];
        this.mensajeConfirmacion = "¿Eliminar esta arista?";
        this.accionPendiente = () => {
          this.edges.remove(edgeId);
        };
        this.confirmarVisible = true;
      }

      if (params.nodes.length > 0) {
        const nodeId = params.nodes[0];

        if (this.herramientaActiva === "conectar") {
          if (!this.nodoInicioConexion) {
            this.nodoInicioConexion = { id: nodeId };
          } else {
            this.nodoFinConexion = { id: nodeId };
            this.modalConexion = true;
          }
        }

        if (this.herramientaActiva === "borrar") {
          this.mensajeConfirmacion = "¿Eliminar este nodo?";

          this.accionPendiente = () => {
            this.nodes.remove(nodeId);
            this.edges.remove(
              this.edges
                .get()
                .filter((e) => e.from === nodeId || e.to === nodeId),
            );
          };

          this.confirmarVisible = true;
        }
      }
    });

    this.network.on("doubleClick", (params) => {
      if (this.herramientaActiva === "nodo") {
        const pos = params.pointer.canvas;

        this.posicionTemp = { x: pos.x, y: pos.y };
        this.modalNodo = true;
      }
    });

    this._onClickFueraLienzo = (event) => {
      const clicDentroVista = this.$el?.contains(event.target);
      if (!clicDentroVista) {
        this.herramientaActiva = null;
      }
    };
    document.addEventListener("mousedown", this._onClickFueraLienzo);
  },
  beforeUnmount() {
    if (this._onClickFueraLienzo) {
      document.removeEventListener("mousedown", this._onClickFueraLienzo);
    }
  },

  computed: {
    listaNodos() {
      return this.nodes ? this.nodes.get() : [];
    },
    matrizNodos() {
      return this.listaNodos.map((n) => ({
        id: String(n.id),
        label: n.original || String(n.label || "").split("\n")[0] || "Nodo",
      }));
    },
    matrizAdyacencia() {
      const ids = this.matrizNodos.map((n) => n.id);
      const size = ids.length;
      const matrix = Array.from({ length: size }, () =>
        Array.from({ length: size }, () => "0"),
      );

      this.edges.get().forEach((e) => {
        const from = String(e.from);
        const to = String(e.to);
        const peso = Number(String(e.label).split("\n")[0]);
        const row = ids.indexOf(from);
        const col = ids.indexOf(to);

        if (row !== -1 && col !== -1 && !Number.isNaN(peso)) {
          matrix[row][col] = peso;
        }
      });

      return matrix;
    },
    aristasCaminoOptimo() {
      const claves = new Set();
      if (
        !Array.isArray(this.resultadoCamino) ||
        this.resultadoCamino.length < 2
      ) {
        return claves;
      }

      for (let i = 0; i < this.resultadoCamino.length - 1; i++) {
        const from = String(this.resultadoCamino[i]);
        const to = String(this.resultadoCamino[i + 1]);
        claves.add(`${from}->${to}`);
      }
      return claves;
    },
    claseDensidadMatriz() {
      const n = this.matrizNodos.length;
      if (n >= 14) return "matriz-densidad-xxl";
      if (n >= 11) return "matriz-densidad-xl";
      if (n >= 8) return "matriz-densidad-lg";
      if (n >= 6) return "matriz-densidad-md";
      return "";
    },
    hayCaminoResaltadoMatriz() {
      return this.aristasCaminoOptimo && this.aristasCaminoOptimo.size > 0;
    },
  },

  watch: {
    mostrarMatriz(abrir) {
      if (!abrir) return;
      this.$nextTick(() => {
        const el = this.$refs.matrizContenedorScroll;
        if (el && typeof el.scrollLeft === "number") {
          el.scrollLeft = 0;
          el.scrollTop = 0;
        }
      });
    },
  },

  methods: {
    abrirExportar() {
      this.modalExportar = true;
    },

    seleccionarFormato(tipo) {
      this.formato = tipo;
      this.modalExportar = false;
      this.modalNombre = true;
    },

    descargar() {
      const data = {
        nodos: this.nodes.get(),
        aristas: this.edges.get(),
        textos: this.textos,
      };

      if (this.formato === "json") {
        const blob = new Blob([JSON.stringify(data, null, 2)], {
          type: "application/json",
        });

        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = (this.nombreArchivo || "grafo") + ".json";
        link.click();
      }
      // PNG
      if (this.formato === "png") {
        if (!this.network) {
          alert("La red no está lista");
          return;
        }

        const canvas = this.network.canvas.frame.canvas;

        if (!canvas) {
          alert("No se pudo generar la imagen");
          return;
        }

        const link = document.createElement("a");
        link.href = canvas.toDataURL("image/png");
        link.download = (this.nombreArchivo || "grafo") + ".png";
        link.click();
      }

      if (this.formato === "pdf") {
        // 1. Obtener canvas
        const canvas = this.network.canvas.frame.canvas;

        // 2. Convertir a imagen
        const imgData = canvas.toDataURL("image/png");

        // 3. Crear PDF
        const pdf = new jsPDF();

        // 4. Calcular tamaño
        const width = pdf.internal.pageSize.getWidth();
        const height = (canvas.height * width) / canvas.width;

        // 5. Centrar (opcional)
        const x = (pdf.internal.pageSize.getWidth() - width) / 2;

        // 6. Insertar imagen
        pdf.addImage(imgData, "PNG", x, 0, width, height);

        // 7. Descargar
        pdf.save((this.nombreArchivo || "grafo") + ".pdf");
      }

      this.modalNombre = false;
    },

    abrirResolver() {
      this.modalResolver = true;
    },

    obtenerPesoArista(arista) {
      const texto = String(arista?.label ?? "");
      const primeraLinea = texto.split("\n")[0].trim();
      const peso = Number(primeraLinea);
      return Number.isFinite(peso) ? peso : NaN;
    },

    calcularDistanciasOptimas(nodos, aristas, origen, modo) {
      const ids = nodos.map((n) => String(n.id));
      const dist = {};
      const prev = {};
      const aristasNormalizadas = [];

      ids.forEach((id) => {
        dist[id] = Infinity;
        prev[id] = null;
      });
      dist[origen] = 0;

      aristas.forEach((a) => {
        const from = String(a.from);
        const to = String(a.to);
        const pesoOriginal = this.obtenerPesoArista(a);
        if (!Number.isFinite(pesoOriginal)) return;

        const pesoTrabajo = modo === "max" ? -pesoOriginal : pesoOriginal;
        aristasNormalizadas.push({ from, to, pesoTrabajo });
      });

      for (let i = 0; i < ids.length - 1; i++) {
        let huboCambios = false;
        aristasNormalizadas.forEach((a) => {
          if (!Number.isFinite(dist[a.from])) return;
          const candidata = dist[a.from] + a.pesoTrabajo;
          if (candidata < dist[a.to]) {
            dist[a.to] = candidata;
            prev[a.to] = a.from;
            huboCambios = true;
          }
        });
        if (!huboCambios) break;
      }

      const hayCicloMejorable = aristasNormalizadas.some((a) => {
        if (!Number.isFinite(dist[a.from])) return false;
        return dist[a.from] + a.pesoTrabajo < dist[a.to];
      });

      return { dist, prev, hayCicloMejorable };
    },
    tieneCiclosDirigidos(nodos, aristas) {
      const ids = nodos.map((n) => String(n.id));
      const adyacencia = {};
      const estado = {};

      ids.forEach((id) => {
        adyacencia[id] = [];
        estado[id] = 0; // 0=no visitado, 1=en pila, 2=procesado
      });

      aristas.forEach((a) => {
        const from = String(a.from);
        const to = String(a.to);
        if (!adyacencia[from]) adyacencia[from] = [];
        adyacencia[from].push(to);
      });

      const dfs = (nodo) => {
        estado[nodo] = 1;
        for (const vecino of adyacencia[nodo] || []) {
          if (estado[vecino] === 1) return true;
          if (estado[vecino] === 0 && dfs(vecino)) return true;
        }
        estado[nodo] = 2;
        return false;
      };

      return Object.keys(adyacencia).some((id) => estado[id] === 0 && dfs(id));
    },
    esCeldaCaminoOptimo(rowIndex, colIndex) {
      if (!this.aristasCaminoOptimo.size) return false;
      const from = this.matrizNodos[rowIndex]?.id;
      const to = this.matrizNodos[colIndex]?.id;
      if (!from || !to) return false;
      return this.aristasCaminoOptimo.has(`${from}->${to}`);
    },
    esperar(ms) {
      return new Promise((resolve) => setTimeout(resolve, ms));
    },
    interpolarColorRGB(inicio, fin, t) {
      const r = Math.round(inicio[0] + (fin[0] - inicio[0]) * t);
      const g = Math.round(inicio[1] + (fin[1] - inicio[1]) * t);
      const b = Math.round(inicio[2] + (fin[2] - inicio[2]) * t);
      return `rgb(${r}, ${g}, ${b})`;
    },
    obtenerNodoPorIdTexto(idTexto) {
      return (
        this.nodes.get().find((n) => String(n.id) === String(idTexto)) || null
      );
    },
    obtenerAristaEntre(fromId, toId) {
      return (
        this.edges
          .get()
          .find(
            (e) =>
              String(e.from) === String(fromId) &&
              String(e.to) === String(toId),
          ) || null
      );
    },
    async animarNodoConSombra(nodeId) {
      const nodo = this.obtenerNodoPorIdTexto(nodeId);
      if (!nodo) return;

      const pasos = 8;
      const base = [59, 130, 246]; // azul base
      const destino = [245, 158, 11]; // naranja camino
      const idReal = nodo.id;

      for (let i = 1; i <= pasos; i++) {
        const t = i / pasos;
        this.nodes.update({
          id: idReal,
          color: {
            background: this.interpolarColorRGB(base, destino, t),
            border: this.interpolarColorRGB([29, 78, 216], destino, t),
          },
          shadow: {
            enabled: true,
            color: "rgba(245, 158, 11, 0.65)",
            size: Math.round(6 + 12 * t),
            x: 0,
            y: 0,
          },
        });
        await this.esperar(55);
      }
    },
    async animarAristaConSombra(edgeId) {
      if (edgeId === null || edgeId === undefined) return;

      const pasos = 8;
      const base = [153, 153, 153];
      const destino = [245, 158, 11];

      for (let i = 1; i <= pasos; i++) {
        const t = i / pasos;
        this.edges.update({
          id: edgeId,
          color: { color: this.interpolarColorRGB(base, destino, t) },
          width: 1 + Math.round(4 * t),
          dashes: false,
          shadow: {
            enabled: true,
            color: "rgba(245, 158, 11, 0.60)",
            size: Math.round(4 + 10 * t),
            x: 0,
            y: 0,
          },
        });
        await this.esperar(55);
      }
    },

    resolver() {
      if (!this.origen || !this.destino) {
        this.modalErrorCamposResolver = true;
        return;
      }

      // 🔴 VALIDAR ARISTAS MIXTAS
      const validacion = this.detectarAristasMixtas();
      if (validacion.hay_error) {
        this.aristasConErrores = validacion.aristasMixtas;
        this.modalErrorAristasMixtas = true;
        return;
      }

      const origen = String(this.origen);
      const destino = String(this.destino);

      const nodos = this.nodes.get();
      const aristas = this.edges.get();

      if (!nodos.length) {
        alert("No hay nodos en el grafo.");
        return;
      }

      if (!aristas.length) {
        alert("No hay aristas en el grafo.");
        return;
      }

      if (
        this.modoCalculo === "max" &&
        this.tieneCiclosDirigidos(nodos, aristas)
      ) {
        this.modalErrorMax = true;
        return;
      }

      const {
        dist: distTrabajo,
        prev,
        hayCicloMejorable,
      } = this.calcularDistanciasOptimas(
        nodos,
        aristas,
        origen,
        this.modoCalculo,
      );

      if (hayCicloMejorable) {
        alert(
          this.modoCalculo === "max"
            ? "Se detectó un ciclo que mejora indefinidamente la distancia (maximización no acotada)."
            : "Se detectó un ciclo de peso negativo; no se puede resolver de forma estable.",
        );
        return;
      }

      const dist = {};
      Object.keys(distTrabajo).forEach((id) => {
        if (!Number.isFinite(distTrabajo[id])) {
          dist[id] = Infinity;
          return;
        }
        dist[id] =
          this.modoCalculo === "max" ? -distTrabajo[id] : distTrabajo[id];
      });

      // 🔹 1. Reconstruir camino
      let camino = [];
      let actual = destino;

      while (actual !== null && actual !== undefined) {
        camino.unshift(actual);
        actual = prev[actual];
      }

      if (camino[0] !== origen || !Number.isFinite(dist[destino])) {
        alert("No existe un camino válido entre origen y destino.");
        return;
      }

      // 🔹 2. Pintar resultados en nodos
      this.nodes.update(
        nodos.map((n) => {
          const original =
            n.original || String(n.label || "").split("\n")[0] || "Nodo";
          return {
            id: n.id,
            original,
            label: `${original}\n${
              dist[String(n.id)] === Infinity ? "∞" : dist[String(n.id)]
            }`,
          };
        }),
      );

      // 🔹 3. Pintar camino

      this.resultadoCamino = camino;
      this.resultadoDistancia = dist[destino];
      this.animarCamino(camino, () => {
        this.modalResultado = true;
      });

      const nuevosEdges = aristas.map((a) => {
        const fromId = String(a.from);
        const toId = String(a.to);
        const peso = this.obtenerPesoArista(a);

        let resultado = {
          id: a.id,
          label: String(peso),
          color: { color: "#999" },
        };

        const fromDist = dist[fromId];
        const toDist = dist[toId];

        if (
          !Number.isNaN(peso) &&
          fromDist !== undefined &&
          toDist !== undefined &&
          fromDist !== Infinity &&
          fromDist !== -Infinity &&
          toDist !== Infinity &&
          toDist !== -Infinity
        ) {
          const h = toDist - fromDist - peso;
          resultado = {
            id: a.id,
            label: `${peso}\nh=${h}`,
            color: { color: "blue", dashes: true },
          };
        }

        return resultado;
      });

      this.edges.update(nuevosEdges);

      this.modalResolver = false;
    },

    limpiarTodo() {
      this.mensajeConfirmacion = "¿Seguro que quieres limpiar todo?";
      this.accionPendiente = () => {
        this.nodes.clear();
        this.edges.clear();
        this.textos = [];
      };
      this.confirmarVisible = true;
    },

    confirmarAccion() {
      if (this.accionPendiente) this.accionPendiente();
      this.confirmarVisible = false;
    },

    seleccionarHerramienta(tipo) {
      this.herramientaActiva = this.herramientaActiva === tipo ? null : tipo;
    },
    confirmarTexto() {
      if (!this.posicionTextoTemp) return;

      this.textos.push({
        x: this.posicionTextoTemp.x,
        y: this.posicionTextoTemp.y,
        contenido: this.contenidoTextoTemp?.trim() || "Texto",
      });

      this.cancelarTexto();
    },
    cancelarTexto() {
      this.modalTexto = false;
      this.contenidoTextoTemp = "";
      this.posicionTextoTemp = null;
    },

    confirmarNodo() {
      if (!this.posicionTemp) return;

      this.nodes.add({
        id: this.contadorNodos,
        label: this.nombreNodoTemp,
        original: this.nombreNodoTemp, // ✅ ESTE ES EL BUENO
        x: this.posicionTemp.x,
        y: this.posicionTemp.y,
      });

      this.contadorNodos++;

      this.modalNodo = false;
      this.nombreNodoTemp = "Nodo";
    },

    confirmarConexion() {
      this.contadorAristas++;

      const from = this.nodoInicioConexion.id;
      const to = this.nodoFinConexion.id;

      // 🔥 SEGÚN DIRECCIÓN
      if (this.direccion === "derecha") {
        this.edges.add({
          id: this.contadorAristas,
          from,
          to,
          label: String(this.pesoConexion),
          arrows: { to: { enabled: true } },
        });
      }

      if (this.direccion === "izquierda") {
        this.edges.add({
          id: this.contadorAristas,
          from: to,
          to: from,
          label: String(this.pesoConexion),
          arrows: { to: { enabled: true } },
        });
      }

      if (this.direccion === "ambos") {
        // →
        this.edges.add({
          id: this.contadorAristas++,
          from,
          to,
          label: String(this.pesoConexion),
          arrows: { to: { enabled: true } },
        });

        // ←
        this.edges.add({
          id: this.contadorAristas,
          from: to,
          to: from,
          label: String(this.pesoConexion),
          arrows: { to: { enabled: true } },
        });
      }

      // limpiar
      this.modalConexion = false;
      this.nodoInicioConexion = null;
      this.nodoFinConexion = null;
      this.pesoConexion = "";
    },

    moverNodo(e) {
      if (!this.arrastrando) return;

      const rect = this.$refs.zonaCaptura.getBoundingClientRect();

      this.nodoArrastrando.x = e.clientX - rect.left - this.offsetX;
      this.nodoArrastrando.y = e.clientY - rect.top - this.offsetY;
    },

    detenerArrastre() {
      this.arrastrando = false;
      this.nodoArrastrando = null;
    },

    iniciarArrastreTexto(texto, e) {
      if (this.herramientaActiva !== "mover") return;

      const rect = this.$refs.zonaCaptura.getBoundingClientRect();

      this.offsetX = e.clientX - rect.left - texto.x;
      this.offsetY = e.clientY - rect.top - texto.y;

      this.arrastrando = true;
      this.nodoArrastrando = texto;
    },

    importarJSON(e) {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();

      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target.result);

          // limpiar
          this.nodes.clear();
          this.edges.clear();

          // validar estructura
          const nodos = data.nodos || [];
          const aristas = data.aristas || [];

          this.nodes.add(
            nodos.map((n) => ({
              id: n.id,
              label: n.label,
              original: n.original || n.label.split("\n")[0],
              x: n.x,
              y: n.y,
            })),
          );

          this.edges.add(
            aristas.map((a) => ({
              id: a.id,
              from: a.from,
              to: a.to,
              label: a.label,
              arrows: a.arrows || { to: { enabled: true } },
            })),
          );

          this.textos = data.textos || [];
          this.resultadoCamino = [];
          this.resultadoDistancia = 0;
          this.modalResultado = false;
          this.modalResolver = false;

          const maxNodeId = this.nodes
            .get()
            .reduce((max, n) => Math.max(max, Number(n.id) || 0), -1);
          const maxEdgeId = this.edges
            .get()
            .reduce((max, a) => Math.max(max, Number(a.id) || 0), -1);
          this.contadorNodos = maxNodeId + 1;
          this.contadorAristas = maxEdgeId + 1;
        } catch (error) {
          alert("Error al importar JSON");
          console.error(error);
        }
      };

      reader.readAsText(file);
      e.target.value = "";
    },
    manejarTextoClick(texto, index, e) {
      if (this.herramientaActiva === "mover") {
        this.iniciarArrastreTexto(texto, e);
      }

      if (this.herramientaActiva === "borrar") {
        this.mensajeConfirmacion = "¿Eliminar este texto?";
        this.accionPendiente = () => {
          this.textos.splice(index, 1);
        };
        this.confirmarVisible = true;
      }
    },

    detectarAristasMixtas() {
      const aristas = this.edges.get();
      if (aristas.length === 0) return null;

      let tienePositivos = false;
      let tieneNegativos = false;
      const aristasMixtas = [];

      aristas.forEach((a) => {
        const peso = this.obtenerPesoArista(a);
        if (Number.isFinite(peso)) {
          if (peso > 0) {
            tienePositivos = true;
          } else if (peso < 0) {
            tieneNegativos = true;
            aristasMixtas.push({ id: a.id, peso, from: a.from, to: a.to });
          }
        }
      });

      if (tienePositivos && tieneNegativos) {
        return {
          hay_error: true,
          aristasMixtas: aristasMixtas,
        };
      }

      return { hay_error: false };
    },

    convertirTodasAPositivas() {
      const aristas = this.edges.get();
      const aristasActualizadas = aristas.map((a) => {
        const peso = this.obtenerPesoArista(a);
        if (Number.isFinite(peso) && peso < 0) {
          return {
            id: a.id,
            label: String(Math.abs(peso)),
          };
        }
        return a;
      });
      this.edges.update(aristasActualizadas);
      this.modalErrorAristasMixtas = false;
    },

    convertirTodasANegativas() {
      const aristas = this.edges.get();
      const aristasActualizadas = aristas.map((a) => {
        const peso = this.obtenerPesoArista(a);
        if (Number.isFinite(peso) && peso > 0) {
          return {
            id: a.id,
            label: String(-peso),
          };
        }
        return a;
      });
      this.edges.update(aristasActualizadas);
      this.modalErrorAristasMixtas = false;
    },

    async animarCamino(camino, callback) {
      if (!camino || camino.length < 2) {
        if (typeof callback === "function") {
          callback();
        }
        return;
      }

      const colorNodoBase = { background: "#3b82f6", border: "#1d4ed8" };

      // reset de colores antes de animar
      this.nodes.update(
        this.nodes.get().map((n) => ({
          id: n.id,
          color: colorNodoBase,
          shadow: false,
        })),
      );

      this.edges.update(
        this.edges.get().map((e) => ({
          id: e.id,
          color: { color: "#999" },
          dashes: false,
          width: 1,
          shadow: false,
        })),
      );

      await this.animarNodoConSombra(camino[0]);
      await this.esperar(160);

      for (let i = 0; i < camino.length - 1; i++) {
        const actual = String(camino[i]);
        const siguiente = String(camino[i + 1]);

        const arista = this.obtenerAristaEntre(actual, siguiente);
        if (arista) {
          await this.animarAristaConSombra(arista.id);
        }
        await this.animarNodoConSombra(siguiente);
        await this.esperar(220); // pausa para que se vea el avance paso a paso
      }

      if (typeof callback === "function") callback();
    },
  },
};
</script>

<style scoped src="@/estilos/dijkstraVista.css"></style>
