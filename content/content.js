if (window !== window.top) {
  throw new Error(
    "Waguri: Bloqueando execução em iframe para evitar duplicação.",
  );
}

async function initPetSystem() {
  const Settings = self.WaguriSettings;
  let booted = false;

  const apply = (settings) => {
    const petOn = settings.enabled && settings.pet;

    if (petOn && !booted) {
      booted = true;
      self.WaguriPetState.init();
      self.WaguriPageObserver.init();
      self.WaguriPetUI.init();
    }
    if (!booted) return;

    self.WaguriPetUI.updateDisplay(petOn);
    self.WaguriPetState.setActive(petOn);
  };

  apply(await Settings.get());
  Settings.onChange(apply);
}

initPetSystem();
