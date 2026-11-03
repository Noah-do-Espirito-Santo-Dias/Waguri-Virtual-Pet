self.WaguriSettings = (() => {
  const KEY = self.WAGURI_CONFIG.storageKeys.settings;
  const DEFAULTS = self.WAGURI_CONFIG.defaults;

  const sanitize = (raw) => {
    const out = { ...DEFAULTS };
    if (raw && typeof raw === "object") {
      for (const k of Object.keys(DEFAULTS)) {
        if (typeof raw[k] === "boolean") out[k] = raw[k];
      }
    }
    return out;
  };

  return {
    async get() {
      const data = await chrome.storage.local.get(KEY);
      return sanitize(data[KEY]);
    },
    async set(patch) {
      const current = await this.get();
      await chrome.storage.local.set({
        [KEY]: sanitize({ ...current, ...patch }),
      });
    },
    onChange(callback) {
      const handler = (changes, area) => {
        if (area === "local" && changes[KEY])
          callback(sanitize(changes[KEY].newValue));
      };
      chrome.storage.onChanged.addListener(handler);
      return () => chrome.storage.onChanged.removeListener(handler);
    },
  };
})();
