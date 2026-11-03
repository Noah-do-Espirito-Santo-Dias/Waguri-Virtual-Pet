(() => {
  if (window !== window.top) return;

  const CFG = self.WAGURI_CONFIG.loader;
  let host,
    track,
    fill,
    rider,
    progress = 0,
    ticker,
    showTimer,
    failsafe;

  function paint() {
    fill.style.transform = `scaleX(${progress})`;
    rider.style.transform = `translateX(${progress * (window.innerWidth - CFG.size)}px)`;
  }

  function show() {
    host = document.createElement("div");
    host.style.cssText =
      "all:initial;position:fixed;top:0;left:0;width:100%;height:0;z-index:2147483647;pointer-events:none";
    const root = host.attachShadow({ mode: "closed" });

    const style = document.createElement("style");
    style.textContent = `
      .track{position:fixed;top:0;left:0;width:100%;height:2px;transition:opacity .4s}
      .fill{height:100%;background:${CFG.color};transform-origin:left;transform:scaleX(0);transition:transform .25s linear}
      .rider{position:fixed;top:4px;left:0;width:${CFG.size}px;height:${CFG.size}px;
             transition:transform .25s linear,opacity .4s;will-change:transform}
      .rider img{width:100%;height:100%;object-fit:contain;animation:bob .8s ease-in-out infinite alternate}
      .out{opacity:0}
      @keyframes bob{to{transform:translateY(3px)}}
      @media (prefers-reduced-motion:reduce){.rider img{animation:none}}
    `;

    track = document.createElement("div");
    track.className = "track";
    fill = document.createElement("div");
    fill.className = "fill";
    track.appendChild(fill);

    rider = document.createElement("div");
    rider.className = "rider";
    const img = document.createElement("img");
    img.alt = "";
    img.src = chrome.runtime.getURL(CFG.sprite);
    rider.appendChild(img);

    root.append(style, track, rider);
    document.documentElement.appendChild(host);

    ticker = setInterval(() => {
      progress += (0.9 - progress) * 0.06; // desacelera perto de 90%
      paint();
    }, 120);
  }

  function finish() {
    clearTimeout(showTimer);
    clearTimeout(failsafe);
    clearInterval(ticker);
    if (!host) return;
    progress = 1;
    paint();
    setTimeout(() => {
      track.classList.add("out");
      rider.classList.add("out");
      setTimeout(() => host.remove(), 450);
    }, 250);
  }

  self.WaguriSettings.get().then((s) => {
    if (!(s.enabled && s.loader)) return;
    if (document.readyState === "complete") return;
    showTimer = setTimeout(show, CFG.delay);
    failsafe = setTimeout(finish, CFG.maxTime);
    window.addEventListener("load", finish, { once: true });
  });
})();
