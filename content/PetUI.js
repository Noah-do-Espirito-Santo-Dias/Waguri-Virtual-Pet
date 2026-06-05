class WaguriPetUI {
  constructor() {
    this.container = null;
    this.img = null;
    this.lastMouseX = 0;
    this.lastMouseY = 0;
    this.imageCache = {};
  }

  init() {
    const CONFIG = self.WAGURI_CONFIG;
    if (document.getElementById(CONFIG.pet.id)) return;

    this.container = document.createElement("div");
    this.container.id = CONFIG.pet.id;

    Object.assign(this.container.style, {
      position: "fixed",
      width: CONFIG.pet.sizes.parado,
      zIndex: CONFIG.appearance.zIndex,
      display: "none",
      cursor: "grab",
      pointerEvents: "auto",
      top: "0px",
      left: "0px",
      transformOrigin: CONFIG.drag.origin,
    });

    if (!chrome.runtime || !chrome.runtime.id) return;

    this.img = document.createElement("img");
    this.img.src = chrome.runtime.getURL(CONFIG.pet.states.parado);
    this.img.style.width = "100%";
    this.img.style.pointerEvents = "none";

    this.container.appendChild(this.img);
    document.body.appendChild(this.container);

    this.setupDOMEvents();
    this.setupBusListeners();
  }

  setupBusListeners() {
    const CONFIG = self.WAGURI_CONFIG;

    self.WaguriEventBus.on("render", ({ x, y, rotation }) => {
      if (!this.container) return;
      this.container.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${rotation}deg)`;
    });

    self.WaguriEventBus.on("state_changed", (state) => {
      if (!this.img || !this.container) return;
      if (!chrome.runtime || !chrome.runtime.id) return;

      const stateAsset = CONFIG.pet.states[state];
      if (stateAsset) {
        this.img.src = chrome.runtime.getURL(stateAsset);
        this.container.style.width =
          CONFIG.pet.sizes[state] || CONFIG.pet.sizes.parado;
      }
    });
  }

  setupDOMEvents() {
    const CONFIG = self.WAGURI_CONFIG;
    const state = self.WaguriPetState;

    this.container.addEventListener("mousedown", (e) => {
      if (e.button !== 0 || state.currentState === "caida") return;

      state.transitionTo("segurando");
      if (state.danceTimeout) clearTimeout(state.danceTimeout);

      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
      state.velX = 0;
      state.velY = 0;
    });

    window.addEventListener("mousemove", (e) => {
      if (state.currentState !== "segurando") return;

      const originXPercent = parseFloat(CONFIG.drag.origin.split(" ")[0]) / 100;
      const originYPercent = parseFloat(CONFIG.drag.origin.split(" ")[1]) / 100;

      state.x =
        e.clientX -
        this.container.offsetWidth * originXPercent +
        CONFIG.drag.offsetX;
      state.y =
        e.clientY -
        this.container.offsetHeight * originYPercent +
        CONFIG.drag.offsetY;

      state.velX = e.clientX - this.lastMouseX;
      state.velY = e.clientY - this.lastMouseY;
      state.angularVelocity += state.velX * CONFIG.drag.impulse;

      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
    });

    window.addEventListener("mouseup", () => {
      if (state.currentState !== "segurando") return;

      const speed = Math.sqrt(
        state.velX * state.velX + state.velY * state.velY,
      );

      if (speed > CONFIG.drag.throwThreshold) {
        state.transitionTo("caindo");
      } else {
        state.transitionTo("em_pe");

        const floorLimit = window.innerHeight - this.container.offsetHeight;
        if (state.y > floorLimit - 20) state.y = floorLimit;

        state.startDanceTimer();
      }
    });

    this.container.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      if (!chrome.runtime || !chrome.runtime.id) return;

      if (confirm("Deseja ocultar a Waguri?")) {
        chrome.storage.local.set({ [CONFIG.storageKeys.visible]: false });
      }
    });

    window.addEventListener("resize", () => state.recalculateGroundPosition());
    window.addEventListener("fullscreenchange", () =>
      state.recalculateGroundPosition(),
    );
  }

  updateDisplay(shouldBeVisible) {
    if (this.container) {
      this.container.style.display = shouldBeVisible ? "block" : "none";
    }
  }
}

self.WaguriPetUI = new WaguriPetUI();
