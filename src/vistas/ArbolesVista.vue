<template>
  <div class="arbol">
    <!-- IZQUIERDA -->
    <div class="panel-izq">
      <div class="header">
        <h2>Visualización del Árbol 🌳</h2>
      </div>

      <div class="lienzo-arbol">
        <div class="contenedor-arbol">
          <!-- 🔗 LÍNEAS -->
          <svg class="lineas-arbol">
            <defs>
              <marker
                id="flecha"
                markerWidth="10"
                markerHeight="10"
                refX="6"
                refY="3"
                orient="auto"
              >
                <path d="M0,0 L0,6 L9,3 z" fill="#16a34a" />
              </marker>
            </defs>

            <line
              v-for="(linea, index) in lineas"
              :key="index"
              :x1="linea.x1"
              :y1="linea.y1"
              :x2="linea.x2"
              :y2="linea.y2"
              stroke="#16a34a"
              stroke-width="2"
              marker-end="url(#flecha)"
            />
          </svg>

          <!-- 🔵 NODOS -->
          <div
            v-for="(nodo, index) in nodosRender"
            :key="index"
            :class="[
              'nodo',
              {
                raiz: nodo.esRaiz,
                activo: highlight.includes(nodo.valor),
              },
            ]"
            :style="{ top: nodo.top, left: nodo.left }"
          >
            {{ nodo.valor }}
          </div>

          <p v-if="!arbol" class="mensaje">Aquí se mostrará el árbol</p>
        </div>

        <button class="btn-refresh" @click="reset">⟳</button>
      </div>
    </div>

    <!-- DERECHA -->
    <div class="panel-der">
      <h2 class="titulo">Árbol Binario de Búsqueda</h2>

      <!-- CARDS -->
      <div class="opciones-top">
        <div
          class="card"
          :class="{ activo: modo === 'construir' }"
          @click="modo = 'construir'"
        >
          🌳
          <span>Construir Árbol</span>
        </div>

        <div
          class="card"
          :class="{ activo: modo === 'reconstruir' }"
          @click="modo = 'reconstruir'"
        >
          🌲
          <span>Reconstruir Árbol</span>
        </div>
      </div>

      <!-- ===================== -->
      <!-- MODO CONSTRUIR -->
      <!-- ===================== -->
      <div v-if="modo === 'construir'">
        <div class="inputs">
          <input
            v-model.number="valor"
            type="number"
            placeholder="Ingrese un número"
            class="input"
          />

          <button class="btn verde" @click="insertar">Insertar</button>
          <button class="btn azul" @click="exportarJSON">Exportar JSON</button>
          <button class="btn amarillo" @click="importarJSON">
            Importar JSON
          </button>
          <button class="btn verde" @click="generarAleatorio">
            Generar Aleatorio
          </button>
          <button class="btn verde" @click="mostrarHelp">Help</button>

          <input
            type="file"
            ref="fileInput"
            style="display: none"
            @change="cargarArchivo"
          />
        </div>

        <div class="info">
          <span>Número de Nodos: {{ contarNodos(arbol) }}</span>
          <span>Altura del Árbol: {{ altura }}</span>
        </div>

        <div class="recorridos">
          <h3>Recorridos</h3>

          <div class="botones-recorrido">
            <button class="btn-recorrido" @click="animarInOrder">
              In-Order
            </button>
            <button class="btn-recorrido" @click="animarPreOrder">
              Pre-Order
            </button>
            <button class="btn-recorrido" @click="animarPostOrder">
              Post-Order
            </button>
          </div>

          <p class="resultado">Resultado: {{ resultado }}</p>
        </div>
      </div>

      <!-- ===================== -->
      <!-- MODO RECONSTRUIR -->
      <!-- ===================== -->
      <div v-if="modo === 'reconstruir'" class="reconstruccion">
        <h3>Reconstruir Árbol</h3>

        <div class="botones-reconstruccion">
          <button
            class="btn-rec"
            :class="{ activo: tipoReconstruccion === 'pre' }"
            @click="tipoReconstruccion = 'pre'"
          >
            In-Order + Pre-Order
          </button>

          <button
            class="btn-rec"
            :class="{ activo: tipoReconstruccion === 'post' }"
            @click="tipoReconstruccion = 'post'"
          >
            In-Order + Post-Order
          </button>
        </div>

        <div class="inputs-rec">
          <input v-model="input1" placeholder="Ej: 4,2,5,1,3" class="input" />
          <input v-model="input2" placeholder="Ej: 1,2,4,5,3" class="input" />
        </div>

        <button class="btn azul" @click="reconstruir">Reconstruir</button>
      </div>
    </div>

    <!-- ===================== -->
    <!-- MODAL HELP -->
    <!-- ===================== -->
    <div v-if="mostrarModal" class="modal-overlay">
      <div class="modal">
        <h2>🌳 {{ modalMensaje }}</h2>

        <!-- INPUT (solo si se necesita) -->
        <input
          v-if="modalTipo === 'input'"
          v-model="modalValor"
          class="input modal-input"
        />

        <!-- CONTENIDO HELP -->
        <div v-if="modalTipo === 'help'" class="contenido-help">
          <p>✔ Insertar nodos manualmente</p>
          <p>✔ Generar nodos aleatorios</p>
          <p>✔ Visualizar recorridos</p>
          <p>✔ Exportar / importar JSON</p>
          <p>✔ Reconstruir árbol desde recorridos</p>
        </div>

        <!-- BOTONES -->
        <button class="btn-cerrar" @click="confirmarModal">Aceptar</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "ArbolVista",

  data() {
    return {
      // 🔥 MODO (CLAVE DEL PROBLEMA)
      modo: "construir",

      valor: null,
      arbol: null,
      altura: 0,
      resultado: "",

      highlight: [],
      animando: false,

      mostrarModal: false,

      modalMensaje: "",
      modalInput: false,
      modalValor: "",
      modalCallback: null,

      input1: "",
      input2: "",
      tipoReconstruccion: "pre",
      modalTipo: "mensaje",
    };
  },

  methods: {
    // =====================
    // INSERTAR
    // =====================
    insertar() {
      if (this.valor === null || this.valor === "") return;

      this.arbol = this.insertarNodo(this.arbol, this.valor);
      this.altura = this.calcularAltura(this.arbol);
      this.valor = null;
    },

    insertarNodo(nodo, valor) {
      if (!nodo) {
        return { valor, izquierda: null, derecha: null };
      }

      if (valor < nodo.valor) {
        nodo.izquierda = this.insertarNodo(nodo.izquierda, valor);
      } else if (valor > nodo.valor) {
        nodo.derecha = this.insertarNodo(nodo.derecha, valor);
      }

      return nodo;
    },

    // =====================
    // RANDOM
    // =====================
    generarAleatorio() {
      this.abrirModal("¿Cuántos nodos deseas generar?", "input", (valor) => {
        let cantidad = parseInt(valor);

        if (isNaN(cantidad) || cantidad <= 0) return;

        this.reset();

        const usados = new Set();

        for (let i = 0; i < cantidad; i++) {
          let num;
          do {
            num = Math.floor(Math.random() * 100) + 1;
          } while (usados.has(num));

          usados.add(num);
          this.arbol = this.insertarNodo(this.arbol, num);
        }

        this.altura = this.calcularAltura(this.arbol);
      });
    },

    // =====================
    // ALTURA / NODOS
    // =====================
    calcularAltura(nodo) {
      if (!nodo) return 0;
      return (
        1 +
        Math.max(
          this.calcularAltura(nodo.izquierda),
          this.calcularAltura(nodo.derecha),
        )
      );
    },

    contarNodos(nodo) {
      if (!nodo) return 0;
      return (
        1 + this.contarNodos(nodo.izquierda) + this.contarNodos(nodo.derecha)
      );
    },

    // =====================
    // RECORRIDOS
    // =====================
    recorrerInOrder(nodo) {
      if (!nodo) return [];
      return [
        ...this.recorrerInOrder(nodo.izquierda),
        nodo.valor,
        ...this.recorrerInOrder(nodo.derecha),
      ];
    },

    recorrerPreOrder(nodo) {
      if (!nodo) return [];
      return [
        nodo.valor,
        ...this.recorrerPreOrder(nodo.izquierda),
        ...this.recorrerPreOrder(nodo.derecha),
      ];
    },

    recorrerPostOrder(nodo) {
      if (!nodo) return [];
      return [
        ...this.recorrerPostOrder(nodo.izquierda),
        ...this.recorrerPostOrder(nodo.derecha),
        nodo.valor,
      ];
    },

    // =====================
    // ANIMACIÓN
    // =====================
    animarRecorrido(lista) {
      if (this.animando) return;

      this.animando = true;
      this.highlight = [];

      lista.forEach((v, i) => {
        setTimeout(() => {
          this.highlight = [v];

          if (i === lista.length - 1) {
            setTimeout(() => {
              this.highlight = [];
              this.animando = false;
            }, 400);
          }
        }, i * 600);
      });
    },

    animarInOrder() {
      const r = this.recorrerInOrder(this.arbol);
      this.resultado = r.join(", ");
      this.animarRecorrido(r);
    },

    animarPreOrder() {
      const r = this.recorrerPreOrder(this.arbol);
      this.resultado = r.join(", ");
      this.animarRecorrido(r);
    },

    animarPostOrder() {
      const r = this.recorrerPostOrder(this.arbol);
      this.resultado = r.join(", ");
      this.animarRecorrido(r);
    },

    // =====================
    // HELP
    // =====================
    mostrarHelp() {
      this.abrirModal("¿Cómo usar el Árbol?", "help");
    },

    // =====================
    // EXPORT JSON
    // =====================
    exportarJSON() {
      if (!this.arbol) {
        this.abrirModal("No hay árbol");
        return;
      }

      let nombre = prompt("Nombre del archivo:");
      if (!nombre) return;

      if (!nombre.endsWith(".json")) nombre += ".json";

      const blob = new Blob([JSON.stringify(this.arbol, null, 2)], {
        type: "application/json",
      });

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = nombre;
      a.click();
      URL.revokeObjectURL(url);
    },

    // =====================
    // IMPORT JSON
    // =====================
    importarJSON() {
      this.$refs.fileInput.click();
    },

    cargarArchivo(e) {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();

      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target.result);

          this.reset();

          const reconstruir = (nodo) => {
            if (!nodo) return;
            this.arbol = this.insertarNodo(this.arbol, nodo.valor);
            reconstruir(nodo.izquierda);
            reconstruir(nodo.derecha);
          };

          reconstruir(data);
          this.altura = this.calcularAltura(this.arbol);
        } catch {
          alert("Error al importar");
        }
      };

      reader.readAsText(file);
    },

    // =====================
    // RECONSTRUCCIÓN ANIMADA
    // =====================
    async reconstruir() {
      if (!this.input1 || !this.input2) {
        this.abrirModal("Ingrese datos");
        return;
      }

      const inOrder = this.input1.split(",").map(Number);
      const otra = this.input2.split(",").map(Number);

      let temp;

      if (this.tipoReconstruccion === "pre") {
        temp = this.construirDesdePre(inOrder, otra);
      } else {
        temp = this.construirDesdePost(inOrder, otra);
      }

      const orden = this.recorrerPreOrder(temp);

      this.reset();

      for (let i = 0; i < orden.length; i++) {
        await this.delay(500);
        this.arbol = this.insertarNodo(this.arbol, orden[i]);
        this.altura = this.calcularAltura(this.arbol);
        this.highlight = [orden[i]];
      }

      this.highlight = [];
    },

    construirDesdePre(inOrder, preOrder) {
      if (!inOrder.length) return null;

      const raiz = preOrder[0];
      const i = inOrder.indexOf(raiz);

      return {
        valor: raiz,
        izquierda: this.construirDesdePre(
          inOrder.slice(0, i),
          preOrder.slice(1, i + 1),
        ),
        derecha: this.construirDesdePre(
          inOrder.slice(i + 1),
          preOrder.slice(i + 1),
        ),
      };
    },

    construirDesdePost(inOrder, postOrder) {
      if (!inOrder.length || !postOrder.length) return null;

      const raiz = postOrder[postOrder.length - 1];
      const index = inOrder.indexOf(raiz);

      if (index === -1) return null; // seguridad extra

      const izquierdaIn = inOrder.slice(0, index);
      const derechaIn = inOrder.slice(index + 1);

      const izquierdaPost = postOrder.slice(0, izquierdaIn.length);
      const derechaPost = postOrder.slice(
        izquierdaIn.length,
        postOrder.length - 1,
      );

      return {
        valor: raiz,
        izquierda: this.construirDesdePost(izquierdaIn, izquierdaPost),
        derecha: this.construirDesdePost(derechaIn, derechaPost),
      };
    },

    delay(ms) {
      return new Promise((r) => setTimeout(r, ms));
    },

    reset() {
      this.arbol = null;
      this.altura = 0;
      this.resultado = "";
      this.highlight = [];
    },

    abrirModal(mensaje, tipo = "mensaje", callback = null) {
      this.modalMensaje = mensaje;
      this.modalTipo = tipo;
      this.modalValor = "";
      this.modalCallback = callback;
      this.mostrarModal = true;
    },

    confirmarModal() {
      if (this.modalCallback) {
        this.modalCallback(this.modalValor);
      }
      this.mostrarModal = false;
    },
  },

  computed: {
    nodosRender() {
      const n = [];

      const rec = (node, lvl, min, max, raiz = false) => {
        if (!node) return;

        const x = (min + max) / 2;

        n.push({
          valor: node.valor,
          top: lvl * 90 + 40 + "px",
          left: x + "%",
          esRaiz: raiz,
        });

        rec(node.izquierda, lvl + 1, min, x);
        rec(node.derecha, lvl + 1, x, max);
      };

      if (this.arbol) rec(this.arbol, 0, 0, 100, true);

      return n;
    },

    lineas() {
      const l = [];

      const rec = (node, lvl, min, max) => {
        if (!node) return;

        const x = (min + max) / 2;
        const y = lvl * 90 + 40;

        if (node.izquierda) {
          const x2 = (min + x) / 2;
          const y2 = (lvl + 1) * 90 + 40;

          l.push({ x1: x + "%", y1: y, x2: x2 + "%", y2: y2 });
          rec(node.izquierda, lvl + 1, min, x);
        }

        if (node.derecha) {
          const x2 = (x + max) / 2;
          const y2 = (lvl + 1) * 90 + 40;

          l.push({ x1: x + "%", y1: y, x2: x2 + "%", y2: y2 });
          rec(node.derecha, lvl + 1, x, max);
        }
      };

      if (this.arbol) rec(this.arbol, 0, 0, 100);

      return l;
    },
  },
};
</script>

<style scoped src="@/estilos/arbolesVista.css"></style>
