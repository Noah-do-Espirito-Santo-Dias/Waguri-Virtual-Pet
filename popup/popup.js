const Settings = self.WaguriSettings;
const inputs = document.querySelectorAll("input[data-key]");

function render(s) {
  inputs.forEach((i) => {
    i.checked = s[i.dataset.key];
  });
  document.body.classList.toggle("is-off", !s.enabled);
  document.querySelectorAll(".opts input").forEach((i) => {
    i.disabled = !s.enabled;
  });
}

inputs.forEach((i) =>
  i.addEventListener("change", () =>
    Settings.set({ [i.dataset.key]: i.checked }),
  ),
);

Settings.onChange(render);
Settings.get().then(render);
document.getElementById("ver").textContent =
  "v" + chrome.runtime.getManifest().version;
