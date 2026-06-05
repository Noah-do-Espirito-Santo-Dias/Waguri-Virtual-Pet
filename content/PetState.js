class WaguriPetState {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.velX = 0;
    this.velY = 0;
    this.angularVelocity = 0;
    this.rotationAngle = 0;
    this.currentState = "parado";
    this.isVideoPlaying = false;
    this.danceTimeout = null;
    this.blinkTimeout = null;
    this.popcornTimeout = null;
    this.unsubscribers = [];
  }

  init() {
    const CONFIG = self.WAGURI_CONFIG;
    this.x = parseInt(CONFIG.appearance.position.left) || 0;

    this.recalculateGroundPosition();
    this.setupStateListeners();
    this.startDanceTimer();
    this.triggerBlink();
    this.startPhysicsLoop();
  }

  setupStateListeners() {
    this.unsubscribers.push(
      self.WaguriEventBus.on("password_field_focused", () => {
        if (
          this.currentState !== "segurando" &&
          this.currentState !== "caindo" &&
          this.currentState !== "caida"
        ) {
          if (this.popcornTimeout) clearTimeout(this.popcornTimeout);

          if (
            this.currentState === "em_pe" ||
            this.currentState === "em_pe_piscando"
          ) {
            this.transitionTo("em_pe_tampando_olhos");
          } else {
            this.transitionTo("tampando_olhos");
          }
        }
      }),
    );

    this.unsubscribers.push(
      self.WaguriEventBus.on("password_field_blurred", () => {
        if (this.currentState === "tampando_olhos") {
          this.transitionTo("parado");
          this.startDanceTimer();
        } else if (this.currentState === "em_pe_tampando_olhos") {
          this.transitionTo("em_pe");
          this.triggerBlink();
        }
      }),
    );

    this.unsubscribers.push(
      self.WaguriEventBus.on("video_started", () => {
        this.isVideoPlaying = true;
        if (
          this.currentState === "parado" ||
          this.currentState === "dancando"
        ) {
          this.runPopcornCycle();
        }
      }),
    );

    this.unsubscribers.push(
      self.WaguriEventBus.on("video_stopped", () => {
        this.isVideoPlaying = false;
        if (
          this.currentState === "pipoca_balde" ||
          this.currentState === "pipoca_boca"
        ) {
          if (this.popcornTimeout) clearTimeout(this.popcornTimeout);
          this.transitionTo("parado");
          this.startDanceTimer();
        }
      }),
    );
  }

  transitionTo(newState) {
    if (this.currentState === newState) return;
    this.currentState = newState;
    self.WaguriEventBus.emit("state_changed", newState);
    if (
      this.isVideoPlaying &&
      (newState === "parado" || newState === "dancando")
    ) {
      this.runPopcornCycle();
    }
  }

  recalculateGroundPosition() {
    const CONFIG = self.WAGURI_CONFIG;
    if (this.currentState !== "segurando" && this.currentState !== "caindo") {
      const initialBottom = parseInt(CONFIG.appearance.position.bottom) || 0;
      const petHeight = parseInt(CONFIG.pet.sizes[this.currentState]) || 256;

      this.y = window.innerHeight - petHeight - initialBottom;
      this.notifyRender();
    }
  }

  startPhysicsLoop() {
    const loop = () => {
      const CONFIG = self.WAGURI_CONFIG;

      if (this.currentState === "caindo") {
        this.velY += CONFIG.drag.gravityY;
        this.x += this.velX;
        this.y += this.velY;

        if (this.x <= 0) {
          this.x = 0;
          this.velX *= CONFIG.drag.wallBounciness;
        } else if (
          this.x >=
          window.innerWidth - parseInt(CONFIG.pet.sizes.caindo)
        ) {
          this.x = window.innerWidth - parseInt(CONFIG.pet.sizes.caindo);
          this.velX *= CONFIG.drag.wallBounciness;
        }

        if (this.y <= 0) {
          this.y = 0;
          this.velY *= CONFIG.drag.wallBounciness;
        }

        const floorLimit =
          window.innerHeight - parseInt(CONFIG.pet.sizes.caindo);
        if (this.y >= floorLimit) {
          if (Math.abs(this.velY) > 2) {
            this.y = floorLimit;
            this.velY *= CONFIG.drag.rebound;
            this.velX *= 0.8;
          } else {
            this.y = floorLimit;
            this.triggerResetSequence();
          }
        }
      }

      const neutralStates = [
        "caida",
        "em_pe",
        "em_pe_piscando",
        "tampando_olhos",
        "em_pe_tampando_olhos",
        "pipoca_balde",
        "pipoca_boca",
      ];
      if (!neutralStates.includes(this.currentState)) {
        const gravityForce =
          -CONFIG.drag.gravity * Math.sin((this.rotationAngle * Math.PI) / 180);
        this.angularVelocity += gravityForce;
        this.angularVelocity *= CONFIG.drag.friction;
        this.rotationAngle += this.angularVelocity;
      } else {
        this.rotationAngle = 0;
        this.angularVelocity = 0;
      }

      this.notifyRender();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  notifyRender() {
    self.WaguriEventBus.emit("render", {
      x: this.x,
      y: this.y,
      rotation: this.rotationAngle,
    });
  }

  async triggerResetSequence() {
    const CONFIG = self.WAGURI_CONFIG;
    this.transitionTo("caida");
    this.velX = 0;
    this.velY = 0;

    await new Promise((resolve) =>
      setTimeout(resolve, CONFIG.behavior.fallenTime),
    );

    while (this.y < window.innerHeight + 200) {
      this.y += CONFIG.behavior.resetSpeed;
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }

    const initialLeft = parseInt(CONFIG.appearance.position.left) || 0;
    const initialBottom = parseInt(CONFIG.appearance.position.bottom) || 0;

    this.x = initialLeft;
    this.y = window.innerHeight + 200;
    this.transitionTo("parado");

    const targetY =
      window.innerHeight - parseInt(CONFIG.pet.sizes.parado) - initialBottom;

    while (this.y > targetY) {
      this.y -= CONFIG.behavior.resetSpeed;
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }

    this.y = targetY;
    this.startDanceTimer();
  }

  startDanceTimer() {
    const CONFIG = self.WAGURI_CONFIG;
    if (this.danceTimeout) clearTimeout(this.danceTimeout);

    this.danceTimeout = setTimeout(() => {
      if (
        this.currentState === "parado" &&
        Math.abs(this.angularVelocity) < 0.5
      ) {
        this.transitionTo("dancando");
      }
    }, CONFIG.behavior.timeToDance * 1000);
  }

  triggerBlink() {
    const CONFIG = self.WAGURI_CONFIG;
    if (this.blinkTimeout) clearTimeout(this.blinkTimeout);

    this.blinkTimeout = setTimeout(() => {
      if (this.currentState === "em_pe") {
        this.transitionTo("em_pe_piscando");
        setTimeout(() => {
          if (this.currentState === "em_pe_piscando") {
            this.transitionTo("em_pe");
          }
          this.triggerBlink();
        }, CONFIG.behavior.blinkDuration);
      } else {
        this.triggerBlink();
      }
    }, CONFIG.behavior.blinkInterval);
  }

  runPopcornCycle() {
    const CONFIG = self.WAGURI_CONFIG;
    if (this.popcornTimeout) clearTimeout(this.popcornTimeout);

    const allowedStates = ["parado", "dancando", "pipoca_balde", "pipoca_boca"];
    if (!this.isVideoPlaying || !allowedStates.includes(this.currentState)) {
      return;
    }

    const nextState =
      this.currentState === "pipoca_balde" ? "pipoca_boca" : "pipoca_balde";
    this.transitionTo(nextState);

    const currentDuration =
      nextState === "pipoca_balde"
        ? CONFIG.behavior.popcornWatchDuration
        : CONFIG.behavior.popcornEatDuration;

    this.popcornTimeout = setTimeout(() => {
      this.runPopcornCycle();
    }, currentDuration);
  }
}

self.WaguriPetState = new WaguriPetState();
