import "../config.js";
import "../shared/Settings.js";

const CONFIG = self.WAGURI_CONFIG;
const Settings = self.WaguriSettings;

function paintBadge(isOn) {
  chrome.action.setBadgeBackgroundColor({
    color: isOn ? "#4CAF50" : "#F44336",
  });
  chrome.action.setBadgeText({ text: isOn ? "ON" : "OFF" });
}

async function migrateLegacy() {
  const legacy = CONFIG.storageKeys.legacyVisible;
  const data = await chrome.storage.local.get(legacy);
  if (legacy in data) {
    await Settings.set({ pet: data[legacy] !== false });
    await chrome.storage.local.remove(legacy);
  }
}

async function syncBadge() {
  paintBadge((await Settings.get()).enabled);
}

chrome.runtime.onInstalled.addListener(async () => {
  await migrateLegacy();
  await syncBadge();
});

chrome.runtime.onStartup.addListener(syncBadge);
Settings.onChange((s) => paintBadge(s.enabled));
