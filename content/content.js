if (window !== window.top) {
    throw new Error("Waguri: Bloqueando execução em iframe para evitar duplicação.");
}

function initPetSystem() {
    const CONFIG = self.WAGURI_CONFIG;

    self.WaguriPetState.init();
    self.WaguriPageObserver.init();
    self.WaguriPetUI.init();

    checkVisibility(CONFIG);
}

async function checkVisibility(CONFIG) {
    const key = CONFIG.storageKeys.visible;
    const data = await chrome.storage.local.get(key);
    
    self.WaguriPetUI.updateDisplay(data[key] !== false);
    
    chrome.storage.onChanged.addListener((changes) => {
        if (changes[key]) {
            self.WaguriPetUI.updateDisplay(changes[key].newValue !== false);
        }
    });
}

initPetSystem();