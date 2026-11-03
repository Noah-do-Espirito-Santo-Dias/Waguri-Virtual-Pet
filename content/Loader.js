(() => {
  if (window !== window.top) return;

  const CFG = self.WAGURI_CONFIG.loader;
  const SHAPES = { circle: "50%", squircle: "34%", petal: "50% 8% 50% 8%" };
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

  let host,
    fill,
    rider,
    progress = 0,
    ticker,
    showTimer,
    failsafe;

  function pickSprite() {
    const list = Array.isArray(CFG.sprites) ? CFG.sprites : [];
    if (!list.length) return null;
    const raw = list[Math.floor(Math.random() * list.length)];
    const s = typeof raw === "string" ? { src: raw } : raw;
    if (!s || typeof s.src !== "string") return null;
    return {
      src: s.src,
      zoom: clamp(Number(s.zoom) || 1, 0.3, 4),
      x: clamp(Number(s.x) || 0, -100, 100),
      y: clamp(Number(s.y) || 0, -100, 100),
    };
  }

  function paint() {
    fill.style.transform = `scaleX(${progress})`;
    if (rider) {
      rider.style.transform = `translateX(${progress * (window.innerWidth - CFG.size)}px)`;
    }
  }

  function el(tag, cls) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    return node;
  }

  function show() {
    if (!chrome.runtime?.id) return;

    const { bar, frame, petals } = CFG;
    host = el("div");
    host.style.cssText =
      "all:initial;position:fixed;top:0;left:0;width:100%;height:0;z-index:2147483647;pointer-events:none";
    const root = host.attachShadow({ mode: "closed" });

    const style = el("style");
    style.textContent = `
      .wrap{position:fixed;top:0;left:0;width:100%}
      .track{height:var(--h);background:var(--track);transition:opacity .4s}
      .fill{height:100%;background:var(--bar);transform-origin:left;transform:scaleX(0);
            transition:transform .25s linear;box-shadow:0 0 8px var(--glow)}
      .rider{position:absolute;top:calc(var(--h) + 3px);left:0;width:var(--size);height:var(--size);
             opacity:0;transition:transform .25s linear,opacity .4s;will-change:transform}
      .rider.in{opacity:1}
      .rider.out,.track.out{opacity:0}
      .sway{width:100%;height:100%;transform-origin:50% 0;animation:sway 1.1s ease-in-out infinite alternate}
      .ring{width:100%;height:100%;padding:var(--ring);border-radius:var(--radius);
            background:var(--ring-bg);box-sizing:border-box;
            box-shadow:0 2px 8px rgba(43,35,38,.22)}
      .photo{width:100%;height:100%;box-sizing:border-box;border:var(--gap) solid var(--paper);
             border-radius:var(--radius);overflow:hidden;background:var(--paper)}
      .photo img{display:block;width:100%;height:100%;object-fit:cover}
      .petal{position:absolute;top:55%;left:var(--l);width:6px;height:6px;background:var(--petal);
             border-radius:100% 0 100% 0;opacity:0;animation:fall 1.9s ease-in infinite;animation-delay:var(--d)}
      @keyframes sway{from{transform:rotate(-5deg)}to{transform:rotate(5deg)}}
      @keyframes fall{0%{opacity:0;transform:translate(0,0) rotate(0)}
                      20%{opacity:.9}
                      100%{opacity:0;transform:translate(-20px,36px) rotate(150deg)}}
      @media (prefers-reduced-motion:reduce){.sway,.petal{animation:none}.petal{display:none}}
    `;

    const wrap = el("div", "wrap");
    const set = (k, v) => wrap.style.setProperty(k, v);
    set("--h", `${clamp(Number(bar.height) || 3, 1, 8)}px`);
    set("--track", bar.track);
    set("--glow", bar.glow);
    set("--bar", `linear-gradient(90deg, ${bar.colors.join(",")})`);
    set("--size", `${CFG.size}px`);
    set("--ring", `${clamp(Number(frame.ring) || 0, 0, 8)}px`);
    set("--gap", `${clamp(Number(frame.gap) || 0, 0, 8)}px`);
    set("--paper", frame.paper);
    set("--radius", SHAPES[frame.shape] || SHAPES.circle);
    set("--ring-bg", `linear-gradient(135deg, ${frame.ringColors.join(",")})`);
    set("--petal", petals.color);

    const track = el("div", "track");
    fill = el("div", "fill");
    track.appendChild(fill);
    wrap.appendChild(track);

    const sprite = pickSprite();
    if (sprite) {
      rider = el("div", "rider");

      for (let i = 0; i < clamp(Number(petals.count) || 0, 0, 6); i++) {
        const p = el("span", "petal");
        p.style.setProperty("--l", `${20 + Math.random() * 55}%`);
        p.style.setProperty("--d", `${(i * 0.6).toFixed(2)}s`);
        rider.appendChild(p);
      }

      const sway = el("div", "sway");
      const ring = el("div", "ring");
      const photo = el("div", "photo");
      const img = new Image();
      img.alt = "";
      img.decoding = "async";
      img.style.transform = `translate(${sprite.x}%, ${sprite.y}%) scale(${sprite.zoom})`;
      img.onload = () => rider?.classList.add("in"); // só aparece quando a imagem carregou
      img.onerror = () => {
        rider?.remove();
        rider = null;
      };
      img.src = chrome.runtime.getURL(sprite.src);

      photo.appendChild(img);
      ring.appendChild(photo);
      sway.appendChild(ring);
      rider.appendChild(sway);
      wrap.appendChild(rider);
    }

    root.append(style, wrap);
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
      const root = host.shadowRoot; // fechado: guardamos as referências em vez de consultar
      fill.parentElement.classList.add("out");
      rider?.classList.add("out");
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
