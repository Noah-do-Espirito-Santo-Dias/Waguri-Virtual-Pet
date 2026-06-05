import '../config.js';

const CONFIG = self.WAGURI_CONFIG;

function updateIconState(isVisible) {
    const color = isVisible ? "#4CAF50" : "#F44336";
    const text = isVisible ? "ON" : "OFF";
    
    chrome.action.setBadgeBackgroundColor({ color: color });
    chrome.action.setBadgeText({ text: text });
}

chrome.runtime.onInstalled.addListener(() => {
    chrome.storage.local.set({ [CONFIG.storageKeys.visible]: true });
    updateIconState(true);
});

chrome.action.onClicked.addListener(async (tab) => {
    const key = CONFIG.storageKeys.visible;
    const data = await chrome.storage.local.get(key);
    const newState = data[key] === false;
    
    await chrome.storage.local.set({ [key]: newState });
    updateIconState(newState);
});