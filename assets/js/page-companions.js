(() => {
  // Pixel patterns shared with the research explainer. One canvas unit is one sprite pixel.
  const bot = [
    "....3....",
    "....2....",
    ".1111111.",
    "144444441",
    "143444341",
    "144444441",
    ".2222222.",
    "...111...",
    ".1111111.",
    "121131121",
    "1.11111.1",
    "..22222..",
  ];
  const human = [
    "...1111..",
    "..111111.",
    ".11222222",
    ".1223333.",
    ".1233433.",
    "..2333333",
    "...23333.",
    "...5555..",
    "..155515.",
    ".5155515.",
    ".3155513.",
    "..11111..",
    "..22222..",
  ];
  const pages = [...document.querySelectorAll(".town-home canvas[data-town]")];
  const toggle = document.querySelector(".town-motion");
  if (!pages.length || !toggle) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = reduced.matches,
    frame = 0;
  const clamp = (x) => Math.max(0, Math.min(1, x));
  function ease(x) {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  }
  const mix = (a, b, p) => Math.round(a + (b - a) * p);
  const themeButton = document.querySelector(".home-theme");
  const root = document.documentElement;
  function updateButton() {
    const night = root.dataset.theme === "dark";
    themeButton.hidden = false;
    themeButton.title = night ? "Switch to light mode" : "Switch to dark mode";
    themeButton.setAttribute("aria-label", themeButton.title);
    const sun = '<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>';
    const moon = '<path d="M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z"/>';
    themeButton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + (night ? sun : moon) + "</svg>";
  }
  if (themeButton) {
    updateButton();
    themeButton.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = root.dataset.themeMode = next;
      try {
        localStorage.setItem("home-theme", next);
      } catch (error) {}
      updateButton();
      requestDraw();
    });
  }
  function paint(canvas, p) {
    const width = canvas.clientWidth,
      height = canvas.clientHeight;
    if (!width || !height) return;
    const h = 76,
      w = Math.round((width * h) / height);
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    const g = canvas.getContext("2d");
    if (!g) return;
    g.clearRect(0, 0, w, h);
    const dark = root.dataset.theme === "dark";
    const mid = Math.floor(w / 2),
      floor = 64,
      ink = "#101a2b",
      shadow = dark ? "#192739" : "#d8e2e2",
      mint = "#74efc7",
      ice = "#91caff",
      violet = "#c8a4ff",
      gold = "#ffbd63";
    const accent = dark ? mint : "#167b6d";
    function box(x, y, a, b, c) {
      g.fillStyle = c;
      g.fillRect(Math.round(x), Math.round(y), a, b);
    }
    function glint(x, y, c) {
      box(x - 2, y, 5, 1, c);
      box(x, y - 2, 1, 5, c);
      box(x, y, 1, 1, "#ffffed");
    }
    function check(x, y, c) {
      for (let i = 0; i < 4; i++) box(x + i, y + i, 2, 2, c);
      for (let i = 0; i < 8; i++) box(x + 3 + i, y + 3 - i, 2, 2, c);
    }
    function pixelShadow(x, y, r) {
      box(x - r, y, 2 * r, 3, shadow);
    }
    function actor(x, side, palette, walking, reach) {
      const robot = !!palette,
        rows = robot ? bot : human;
      const colors = robot ? [null, palette[0], palette[1], "#ffffe9", ink, "#163347"] : [null, "#ffca74", "#a95731", "#ffdea9", ink, "#f19047"];
      const phase = walking ? Math.floor(24 * p) % 4 : 1,
        bob = Number(phase % 2 === 0);
      const y = floor - bob * 2;
      pixelShadow(x, floor + 1, 17);
      for (const k of [-1, 1]) {
        const foot = x + k * 5;
        box(foot - 2, y - 10, 4, 9, colors[2]);
        box(foot - 3 + k * bob, floor - 3 - (phase === k + 1 ? 3 : 0), 6, 3, colors[1]);
      }
      rows.forEach((r, j) => {
        if (!robot && reach && j === 9) r = ".51555153";
        if (!robot && reach && j === 10) r = ".315551..";
        for (let i = 0; i < r.length; i++)
          if (r[i] !== ".") box(x + (side < 0 ? 8 - i : i) * 3 - 13, y - 3 * (rows.length + 2) + j * 3, 3, 3, colors[r[i]]);
      });
    }
    function documentAt(x, y) {
      pixelShadow(x, floor + 2, 15);
      g.save();
      g.translate(x, y);
      box(-9, -12, 24, 30, "#6995b3");
      box(-12, -15, 24, 30, "#fff1ce");
      box(3, -15, 9, 9, "#95d4f9");
      for (let i = 0; i < 3; i++) g.clearRect(6 + i * 3, -15, 3, 3 + i * 3);
      box(-9, -9, 9, 3, "#315e95");
      box(-9, -3, 18, 3, "#7b95a8");
      box(-9, 3, 12, 3, "#7b95a8");
      box(3, 6, 6, 6, "#ed9947");
      g.restore();
    }
    function lens(x, y) {
      for (let j = 0; j < 5; j++) box(x - 12 - j * 3, y + 6 + j * 3, 6, 6, "#e4934b");
      for (let j = -4; j <= 4; j++) {
        const r = [4, 4, 4, 3, 2][Math.abs(j)];
        box(x - 3 * r, y + 3 * j, 3 + 6 * r, 3, j < 0 ? "#8bf3dc" : "#339d94");
        if (Math.abs(j) < 4) {
          const t = [3, 3, 3, 2][Math.abs(j)];
          box(x - 3 * t, y + 3 * j, 3 + 6 * t, 3, "#8ccee0");
        }
      }
      box(x - 6, y - 6, 6, 3, "#faffff");
      box(x - 6, y - 3, 3, 3, "#faffff");
    }
    function speech(x, y, dir, pal, phase) {
      const [edge, top, body, shade] = pal;
      for (let j = -3; j <= 3; j++) {
        const half = Math.abs(j) === 3 ? 15 : Math.abs(j) === 2 ? 18 : 21;
        box(x - half, y + 3 * j + 3, half * 2, 3, shade);
        box(x - half, y + 3 * j, half * 2, 3, body);
      }
      box(x + dir * 10 - 3, y + 10, 9, 6, body);
      box(x + dir * 13 - 2, y + 16, 4, 3, shade);
      for (let j = -1; j <= 1; j++) {
        const b = Math.sin(phase * 7 - j * 1.6) > 0.55 ? 3 : 0;
        box(x + j * 10 - 3, y - 1 - b, 6, 6, ink);
      }
    }
    const entry = ease(p / 0.26),
      walking = p > 0 && p < 0.26;
    const gap = mix(Math.min(mid - 18, 92), Math.min(mid - 20, 55), entry);
    const aqua = [mint, "#28877b"],
      blue = [ice, "#4168a5"],
      purple = [violet, "#7654ae"];
    if (canvas.dataset.town === "audit") {
      const travel = ease((p - 0.18) / 0.39);
      const x = mix(mid + gap - 30, mid - 5, travel),
        y = floor - 22 - Math.round(10 * Math.sin(travel * Math.PI));
      actor(mid - gap, 1, aqua, walking, false);
      actor(mid + gap, -1, null, walking, p > 0.08 && p < 0.55);
      documentAt(x, y);
      if (p > 0.42) {
        const a = ease((p - 0.42) / 0.17),
          scan = ease((p - 0.53) / 0.3);
        lens(mix(mid - gap + 21, x - 6, a), mix(floor - 17, y - 7, a) + Math.round(10 * scan));
      }
      if (p > 0.83) {
        check(x + 20, y - 6, accent);
        glint(x + 30, y - 18, gold);
      }
    } else if (canvas.dataset.town === "debate") {
      actor(mid - gap, 1, blue, walking, false);
      actor(mid + gap, -1, purple, walking, false);
      const a = ease((p - 0.12) / 0.36),
        b = ease((p - 0.52) / 0.35);
      const x = mix(mid - 18, mid + 13, a);
      if (p < 0.58) speech(x, 25 - Math.round(7 * Math.sin(Math.PI * a)), -1, ["#255181", "#e8fbff", "#91d9ff", "#58a7dc"], a);
      else speech(mix(mid + 16, mid - 15, b), 25 - Math.round(6 * Math.sin(Math.PI * b)), 1, ["#543785", "#fff3ff", "#d4bbff", "#a17bde"], b);
      if (p > 0.44 && p < 0.57) glint(mid + gap, 13, ice);
      if (p > 0.88) glint(mid - gap, 13, violet);
    } else {
      const x = mid,
        y = floor - 24;
      actor(x - gap, 1, null, walking, p > 0.1 && p < 0.64);
      actor(x + gap, -1, aqua, walking, false);
      pixelShadow(x, floor + 2, 25);
      // Isometric ballot box. Draw the lid first and mask the ticket below the slot.
      for (let i = 0; i < 4; i++) box(x - 15 - i * 3, y - 12 + i * 3, 39, 3, "#99cfe8");
      box(x - 12, y - 6, 24, 3, ink);
      const travel = ease((p - 0.17) / 0.38),
        drop = ease((p - 0.56) / 0.25);
      const bx = mix(x - gap + 23, x, travel),
        by = mix(y - 12, y - 27, travel) + Math.round(24 * drop);
      g.save();
      g.beginPath();
      g.rect(0, 0, w, drop > 0 ? y - 3 : g.canvas.height);
      g.clip();
      box(bx - 9, by, 20, 22, "#cb8239");
      box(bx - 9, by, 18, 20, "#fff3cb");
      box(bx - 9, by, 18, 2, "#fffef6");
      check(bx - 6, by + 10, "#237166");
      g.restore();
      for (let i = 0; i < 3; i++) box(x + 15 + i * 3, y - 3 * i - 3, 3, 24, "#26548a");
      box(x - 24, y, 39, 24, "#568cc1");
      box(x - 24, y, 39, 3, "#294567");
      box(x - 15, y + 6, 21, 12, "#d7f1f5");
      for (let i = 0; i < 3; i++) {
        const height = [3, 9, 3 + Math.round(drop * 2) * 3][i];
        box(x - 12 + i * 6, y + 18 - height, 3, height, "#287378");
      }
      if (drop > 0.98) glint(x + 2, y - 18, gold);
    }
  }
  function draw() {
    frame = 0;
    for (const canvas of pages) {
      const r = canvas.getBoundingClientRect();
      const p = paused ? 0.9 : clamp((0.92 - (r.top + r.height / 2) / innerHeight) / 0.67);
      paint(canvas, p);
    }
  }
  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function setMode() {
    toggle.hidden = false;
    toggle.dataset.state = paused ? "off" : "on";
    toggle.title = paused ? "Enable scroll animations" : "Pause scroll animations";
    toggle.setAttribute("aria-label", toggle.title);
    requestDraw();
  }
  toggle.addEventListener("click", () => {
    paused = !paused;
    setMode();
  });
  reduced.addEventListener("change", () => {
    paused = reduced.matches;
    setMode();
  });
  window.addEventListener(
    "scroll",
    () => {
      if (!paused) requestDraw();
    },
    { passive: true }
  );
  window.addEventListener("resize", requestDraw);
  window.addEventListener("load", requestDraw);
  const sizes = new ResizeObserver(requestDraw);
  sizes.observe(document.querySelector(".town-home"));
  pages.forEach((el) => sizes.observe(el));
  new MutationObserver(requestDraw).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  function setupAtlas() {
    const map = document.querySelector(".atlas-map");
    if (!map) return;
    const nav = map.nextElementSibling;
    const captions = [...nav.querySelectorAll("p")];
    const board = map.querySelector("canvas").getContext("2d");
    // Longitude, latitude, robot position (%) and dark/light accents, in caption order.
    const locations = [
      [149.13, -35.28, 92, 53, "#ffbc64", "#944900"],
      [120.96, 23.7, 89, 21, "#ff94b4", "#9a2755"],
      [114.17, 22.32, 69, 45, "#c49eff", "#713aac"],
      [144.96, -37.81, 81, 88, "#91ceff", "#185392"],
      [16, 62, 61, 12, "#7ee5ff", "#00657d"],
      [130.84, -12.46, 65, 77, "#a1ec86", "#326216"],
      [8.54, 47.38, 43, 47, "#ffe483", "#805700"],
      [10.45, 51.16, 42, 14, "#ff9281", "#962f26"],
      [-71.06, 42.36, 24, 17, "#6df3cb", "#096958"],
    ];
    // Natural Earth public domain 110m land mask, 144 x 72, north edge at 95°.
    const bits = atob(
      "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf/B/8AAAAAAAAAAAAAAAAAAH/////wB+B4AA8AAAAAAAAA//////+AD+AAAAfgAAAAAAAD//+f//+ABoAD8D/8A/gAAAAD///Af/+AAAAPHv//8dAAgf4P///4f/8AAPgPP/////8Jh//////+P/wAB///////////////////P+PgD//////////////////+HwPgP///////////B////+P+DwAAf//////////9B/v//+D+AAAHP3/////////oA+A/////gAAPHv///////wPAAgA/////wAAP/////////8OAAAAf////wAAP/////////8MAAAAP////4AAH/////////8AAAAAD////4AAB///j/////8AAAAAD///+AAAP//fD/////+AAAAAD///4AAAP3//j////+cAAAAAD///gAAAPn//j////8YAAAAAB///AAAAP/v/z////94AAAAAB///AAAAP/M//////vwAAAAAAf/8AAAAP////////iAAAAAAAf/8AAAA/////////gAAAAAAAP8PAAAA/////////gAAAAAAAH4OAAAB/////P///gAAAAMAAB9/gAAB/////H//8gAAAAGAAB/z8AAB/////B+f4gAAAAAAAAf4AAAB////+B4fxwAAAAAAAAB4AAAD////wB4Hw4AAAAAAAAAZ/AAB////4AwHx4AAAAAAAAAf/gAA////4A4Hj4AAAAAAAAAH/4AAf///wAYPD4AAAAAAAAAD/8AAPP//wAAPPAAAAAAAAAAH/+AAAH//gAAHf8AAAAAAAAAH//gAAH/+AAAD/3wAAAAAAAAH//8AAD/+AAADv/+wAAAAAAAH//+AAD/8AAAB9xf8AAAAAAAD//8AAB/8AAAAf4fmAAAAAAAD//8AAB/+QAAAAztiAAAAAAAB//4AAD/+YAAAAPuAggAAAAAB//4AAD//4AAAA/+AxAAAAAAAf/4AAD/5wAAAB//ADAAAAAAAf/wAAB/5wAAAH//hgAAAAAAAf/wAAB/5wAAAH//gAAAAAAAAf+AAAB/xgAAAH//wAAAAAAAAf+AAAA/gAAAAH//wAAAAAAAAf8AAAAfgAAAAH//wAAAAAAAAf4AAAAfAAAAAD5/gEAAAAAAA/wAAAAAAAAAADA/gGAAAAAAA/gAAAAAAAAAAAAPAHAAAAAAA/AAAAAAAAAAAAAHAOAAAAAAA+AAAAAAAAAAAAADAcAAAAAAB8AAAAAAAAAAAAAAA4AAAAAAB8AAAAAAAAGAAAAAAAAAAAAAB5gAAAAAAAAAAAAAAAAAAAAAA8AAAAAAAAAAAAAAAAAAAAAAAcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"
    );
    function land(x, y) {
      const i = y * 144 + x;
      const shift = i % 8;
      return (bits.charCodeAt(i >> 3) & (128 >> shift)) !== 0;
    }
    const spinning = typeof window.startPixelGlobe === "function";
    const markers = locations.map((row, i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.style.setProperty("--marker", row[4]);
      button.style.left = row[2] + "%";
      button.style.top = row[3] + "%";
      button.setAttribute("aria-label", captions[i].firstElementChild.textContent);
      button.title = captions[i].textContent;
      const icon = document.createElement("canvas");
      icon.width = 9;
      icon.height = 14;
      button.appendChild(icon);
      if (!spinning) button.addEventListener("click", () => select(i));
      map.appendChild(button);
      return button;
    });
    let current = locations.length - 1;
    function select(index) {
      current = (index + locations.length) % locations.length;
      const dark = root.dataset.theme === "dark";
      board.clearRect(0, 0, 720, 360);
      for (let y = 0; y < 72; y++)
        for (let x = 0; x < 144; x++) {
          if (!land(x, y)) continue;
          const edge = !land(x, y + 1);
          board.fillStyle = dark ? (edge ? "#22424b" : "#345b60") : edge ? "#89b8b2" : "#c4dfda";
          board.fillRect(x * 5, y * 5, 5, 5);
        }
      locations.forEach(([lon, lat, x, y, bright, deep], i) => {
        const active = i === current;
        const color = dark ? bright : deep;
        const px = Math.round((180 + lon) * 2),
          py = Math.round((95 - lat) * 2);
        const dx = Math.round(7.2 * x) - px,
          dy = Math.round(3.6 * y) - py;
        const steps = Math.max(Math.abs(dx), Math.abs(dy));
        board.fillStyle = color;
        for (let k = 0; k < steps; k += 2) board.fillRect(px + Math.round((k * dx) / steps), py + Math.round((k * dy) / steps), 2, 2);
        board.fillStyle = dark ? "#06171f" : "#ffffff";
        board.fillRect(px - 6, py - 6, 12, 12);
        board.fillStyle = color;
        board.fillRect(px - 4, py - 4, 8, 8);
        if (active) {
          board.strokeStyle = color;
          board.lineWidth = 2;
          board.strokeRect(px - 7, py - 7, 14, 14);
        }
        const button = markers[i];
        button.setAttribute("aria-pressed", String(active));
        captions[i].hidden = !active;
        if (active) nav.style.setProperty("--place-color", color);
        const ctx = button.firstChild.getContext("2d");
        const colors = ["", bright, deep, "#fffce1", "#112239", "#ffffff"];
        const pattern = bot.concat(["..2...2..", ".11...11."]);
        pattern.forEach((line, b) =>
          [...line].forEach((v, a) => {
            if (v === ".") return;
            ctx.fillStyle = colors[v];
            ctx.fillRect(a, b, 1, 1);
          })
        );
      });
    }
    nav.querySelectorAll("button").forEach((button, i) => {
      button.hidden = false;
      if (!spinning) button.addEventListener("click", () => select(current + (i ? 1 : -1)));
    });
    map.hidden = false;
    select(current);
    if (spinning) window.startPixelGlobe(map, nav, markers, locations, select, current, () => paused, clamp);
    new MutationObserver(() => select(current)).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  }
  setMode();
  if (new URLSearchParams(location.search).get("view") === "globe") {
    const src = new URL("pixel-globe.js?v=1", document.currentScript.src);
    const script = document.createElement("script");
    script.src = src.href;
    script.onload = script.onerror = setupAtlas;
    document.head.appendChild(script);
  } else setupAtlas();
})();
