class WaguriPageObserver {
  constructor() {
    this.activeInput = null;
  }

  init() {
    document.addEventListener("focusin", (e) => this.handleFocus(e));
    document.addEventListener("focusout", (e) => this.handleBlur(e));
    document.addEventListener("playing", (e) => this.handleVideoPlay(e), true);
    document.addEventListener("pause", (e) => this.handleVideoStop(e), true);
    document.addEventListener("ended", (e) => this.handleVideoStop(e), true);
  }

  handleFocus(e) {
    const target = e.target;
    if (target && target.tagName === "INPUT" && target.type === "password") {
      this.activeInput = target;
      self.WaguriEventBus.emit("password_field_focused");
    }
  }

  handleBlur(e) {
    if (this.activeInput && e.target === this.activeInput) {
      this.activeInput = null;
      self.WaguriEventBus.emit("password_field_blurred");
    }
  }

  handleVideoPlay(e) {
    if (e.target && e.target.tagName === "VIDEO") {
      self.WaguriEventBus.emit("video_started");
    }
  }

  handleVideoStop(e) {
    if (e.target && e.target.tagName === "VIDEO") {
      self.WaguriEventBus.emit("video_stopped");
    }
  }
}

self.WaguriPageObserver = new WaguriPageObserver();
