export function obtenerOpcionesGrafo() {
  return {
    physics: false,
    autoResize: true,

    interaction: {
      hover: true,
      multiselect: false,
      dragView: false,
      zoomView: false,
      zoomSpeed: 0,
      navigationButtons: false,
      dragNodes: true,
    },

    nodes: {
      shape: "circle",
      size: 28,
      color: {
        background: "#0b1220",
        border: "#0b1220",
        highlight: {
          background: "#0b1220",
          border: "#f5b400",
        },
      },
      borderWidth: 3,
      font: {
        color: "#ffffff",
        size: 18,
        face: "Arial",
      },
    },

    edges: {
      width: 2,
      color: "#0b1220",
      arrows: {
        to: {
          enabled: true,
          scaleFactor: 0.55,
        },
      },
      smooth: false,
      font: {
        align: "horizontal",
        size: 16,
        color: "#ffffff",
        strokeWidth: 4,
        strokeColor: "#0f172a",
        vadjust: -10,
      },
    },
  };
}