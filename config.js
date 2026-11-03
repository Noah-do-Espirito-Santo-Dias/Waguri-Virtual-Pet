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
    sprite: "assets/loader/waguri_loader.jpg",
    color: "#d98aa3",
    size: 36,
    delay: 250,      // ms antes de aparecer (evita piscar em páginas rápidas)
    maxTime: 15000,  // trava de segurança
  },
};
