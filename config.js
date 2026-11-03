self.WAGURI_CONFIG = {
  pet: {
    id: "waguri-pet-main",
    name: "Waguri",
    size: "256px",
    states: {
      parado: "assets/waguri_parada.png",
      dancando: "assets/waguri_dancando.gif",
      segurando: "assets/waguri_arrastado.png",
      caindo: "assets/waguri_caindo.png",
      caida: "assets/waguri_caida.png",
      em_pe: "assets/waguri_em_pe.png",
      em_pe_piscando: "assets/waguri_em_pe_piscando.png",
      tampando_olhos: "assets/waguri_tampando_olhos.png",
      em_pe_tampando_olhos: "assets/waguri_em_pe_tampando_olhos.png",
      pipoca_balde: "assets/waguri_pipoca_balde.png",
      pipoca_boca: "assets/waguri_pipoca_boca.png",
    },
    sizes: {
      parado: "256px",
      dancando: "256px",
      segurando: "312px",
      caindo: "312px",
      caida: "312px",
      em_pe: "312px",
      em_pe_piscando: "312px",
      tampando_olhos: "256px",
      em_pe_tampando_olhos: "312px",
      pipoca_balde: "256px",
      pipoca_boca: "256px",
    },
  },
  drag: {
    offsetX: 0,
    offsetY: 40,

    impulse: 0.02,

    origin: "50% 30%",

    friction: 0.96,
    gravity: 0.15,

    throwThreshold: 5,
    gravityY: 0.4,
    rebound: -0.5,
    wallBounciness: -0.5,
  },
  behavior: {
    timeToDance: 5,
    fallenTime: 3000,
    resetSpeed: 5,
    blinkInterval: 4000,
    blinkDuration: 100,
    popcornInterval: 8000,
    popcornWatchDuration: 3000,
    popcornEatDuration: 750,
  },
  appearance: {
    position: { bottom: "-1px", left: "20px" },
    zIndex: "999999",
  },
    storageKeys: {
    settings: "waguri_settings",
    legacyVisible: "waguri_is_visible",
  },
  defaults: {
    enabled: true,
    pet: true,
    loader: true,
  },
    loader: {
    // Uma é sorteada a cada página. Aceita texto simples ou objeto com ajuste de enquadramento.
    sprites: [
      "assets/loader/waguri_1.jpg",
      "assets/loader/waguri_2.jpg",
      "assets/loader/waguri_3.jpg",
      // { src: "assets/loader/waguri_3.png", zoom: 0.85, x: 0, y: 4 },
    ],
    size: 40,        // diâmetro da moldura, em px
    delay: 250,      // ms antes de aparecer
    maxTime: 15000,  // trava de segurança

    bar: {
      height: 3,
      colors: ["#f4c2d0", "#d98aa3", "#b9a3d9"],  // degradê da linha
      track: "rgba(217, 138, 163, .16)",           // trilho atrás da linha
      glow: "rgba(217, 138, 163, .6)",
    },

    frame: {
      shape: "circle",                  // "circle" | "squircle" | "petal"
      ring: 2,                          // espessura do aro, em px
      ringColors: ["#f7c9d6", "#c9788f"],
      gap: 2,                           // espaço entre o aro e a imagem
      paper: "#faf6f1",                 // cor desse espaço e do fundo da moldura
    },

    petals: { count: 3, color: "#f4b6c8" },  // pétalas caindo; 0 desliga
  },
};
