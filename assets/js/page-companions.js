(() => {
  // Pixel patterns shared with the research explainer. One canvas unit is one sprite pixel.
  const bot = [
    ".......3.......",
    "......111......",
    ".......2.......",
    "...211111112...",
    "..13444444442..",
    ".2144444444412.",
    ".2144134431412.",
    ".2144114411412.",
    ".2144444444412.",
    "..21111111112..",
    "......222......",
    "...111111111...",
    "..21411311412..",
    "..21441514412..",
    "..31422222413..",
    ".....11111.....",
  ];
  const human = [
    ".....11111....",
    "...111331111..",
    "..11222222211.",
    "..12222221112.",
    "..22222133333.",
    "..122213444444",
    "..22333343434.",
    "..12231334433.",
    "...122333333..",
    "...222.233....",
    "..21..511115..",
    "....555535555.",
    "...5515131515.",
    "...5115111511.",
    "..55115111511.",
    "..33.55111533.",
    ".....555555...",
    ".....122221...",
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
      for (let j = -2; j <= 2; j++) {
        const d = r - j * j * 2;
        box(x - d, y + j, d * 2, 1, shadow);
      }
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
        const foot = x + k * (robot ? 5 : 6);
        box(foot - 1, y - 11, 3, 10, colors[2]);
        box(foot - 2 + k * bob, floor - 2 - (phase === k + 1 ? 2 : 0), 6, 2, colors[1]);
      }
      rows.forEach((r, j) => {
        if (!robot && reach && j >= 12 && j <= 15) r = ["...55151315555", "...51151115...", "..551151115...", "..33.551115..."][j - 12];
        for (let i = 0; i < r.length; i++)
          if (r[i] !== ".") {
            const col = Number(r[i]),
              a = x + (side < 0 ? r.length - 1 - i : i) * 2 - 14,
              b = y - 2 * (robot ? 19 : 22) + j * 2;
            box(a, b, 2, 2, colors[col]);
            if (robot && col === 1 && r[i + 1] === "2") box(a + 1, b, 1, 2, palette[1]);
            if (!robot && col === 5 && j === 15) box(a, b + 1, 2, 1, "#994731");
          }
      });
    }
    // Paper has a backing sheet, a curled dog-ear with a cast shadow, and a stamped seal.
    function documentAt(x, y) {
      pixelShadow(x, floor + 2, 15);
      g.save();
      g.translate(x, y);
      box(-12, -13, 26, 32, "#31496c");
      box(-11, -14, 24, 31, "#7593ac");
      box(-13, -12, 24, 28, "#c9dcde");
      for (let j = 0; j < 31; j++) {
        const end = Math.min(12, 4 + j);
        box(-12, j - 17, end + 12, 1, "#8ca8c9");
        if (j !== 30) box(-12, j - 17, end + 11, 1, j < 2 ? "#fffef5" : "#fff1ce");
        if (j < 9) box(3, j - 16, j + 1, 1, "#b8b699");
        if (j < 8) box(4, j - 17, j + 1, 1, "#95d4f9");
      }
      box(-9, -13, 9, 3, "#315e95");
      for (let i = 0; i < 4; i++) box(-9, -6 + i * 4, [17, 13, 15, 8][i], 2, i % 2 ? "#95a3ab" : "#667e9a");
      box(-9, 10, 6, 1, "#c39051");
      box(4, 6, 6, 6, "#d97f48");
      box(3, 7, 8, 3, "#ffaf59");
      box(5, 6, 3, 2, "#ffe499");
      g.restore();
    }
    function lens(x, y) {
      for (let j = 0; j < 15; j++) {
        box(x - 9 - j, y + 8 + j, 6, 5, "#7c422a");
        box(x - 10 - j, y + 8 + j, 4, 4, j < 4 ? "#83a9b7" : "#e4934b");
        box(x - 10 - j, y + 8 + j, 2, 2, j < 4 ? "#e0fff5" : "#ffcf86");
      }
      for (let dy = -13; dy <= 13; dy++)
        for (let dx = -13; dx <= 13; dx++) {
          const d = dx * dx + dy * dy;
          if (d > 169) continue;
          const c =
            d > 144
              ? "#244664"
              : d > 100
                ? dx + dy < 0
                  ? "#a3fce8"
                  : "#33a697"
                : d > 82
                  ? "#295d73"
                  : dy % 5 === 0 && dx < 6
                    ? "#284e6c"
                    : dy < -3
                      ? "#c3f1ff"
                      : "#8ccee0";
          box(x + dx, y + dy, 1, 1, c);
        }
      box(x - 6, y - 6, 5, 2, "#efffff");
      box(x - 7, y - 4, 2, 3, "#efffff");
    }
    function speech(x, y, dir, pal, phase) {
      const [edge, top, body, shade] = pal;
      function slab(dy, c) {
        for (let j = 0; j < 23; j++) {
          const n = Math.min(j, 22 - j);
          const pad = n === 0 ? 6 : n < 3 ? 3 : n < 5 ? 1 : 0;
          box(x - 20 + pad, y - 11 + j + dy, 41 - 2 * pad, 1, c);
        }
      }
      slab(4, edge);
      slab(2, shade);
      slab(0, edge);
      for (let j = 0; j < 19; j++) {
        let n = Math.min(j, 18 - j),
          pad = n === 0 ? 5 : n < 3 ? 2 : 0;
        box(x - 18 + pad, y - 9 + j, 37 - pad * 2, 1, j < 2 ? top : j > 15 ? shade : body);
      }
      for (let j = 0; j < 8; j++) {
        const tx = x + dir * (10 + Math.floor(j / 2));
        box(tx - 5 + Math.floor(j / 2), y + 10 + j, 10 - j, 1, edge);
        if (j < 6) box(tx - 4 + Math.floor(j / 2), y + 9 + j, 8 - j, 1, body);
      }
      box(x - 13, y - 7, 10, 1, "#f2ffff");
      box(x - 15, y - 6, 3, 1, top);
      for (let j = -1; j <= 1; j++) {
        const b = Math.round(2 * Math.max(0, Math.sin(phase * 7 - j * 1.6)));
        box(x + j * 9 - 2, y - 1 - b, 5, 5, shade);
        box(x + j * 9 - 2, y - 2 - b, 5, 4, ink);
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
      for (let i = 0; i < 11; i++) box(x - 14 - i, y - 10 + i, 39, 1, i < 2 ? "#ceecff" : "#99cfe8");
      box(x - 14, y - 6, 27, 4, "#235479");
      box(x - 13, y - 5, 25, 2, ink);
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
      for (let i = 0; i < 10; i++) box(x + 15 + i, y - i, 1, 25, i === 0 ? "#9ac3dc" : "#26548a");
      box(x - 24, y, 39, 25, "#365e99");
      box(x - 23, y + 2, 36, 20, "#568cc1");
      box(x - 25, y, 41, 4, "#a6e2fd");
      box(x - 25, y + 4, 41, 2, "#294567");
      box(x - 16, y + 8, 23, 11, "#d7f1f5");
      for (let i = 0; i < 3; i++) {
        const high = [4, 6, 3 + Math.round(drop * 5)][i];
        box(x - 12 + i * 6, y + 18 - high, 4, high, "#287378");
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
      [149.13, -35.28, 92, 55, "#ffbc64", "#944900"],
      [120.96, 23.7, 89, 23, "#ff94b4", "#9a2755"],
      [114.17, 22.32, 69, 45, "#c49eff", "#713aac"],
      [144.96, -37.81, 74, 82, "#91ceff", "#185392"],
      [8.54, 47.38, 45, 16, "#ffe483", "#805700"],
      [-71.06, 42.36, 24, 17, "#6df3cb", "#096958"],
    ];
    // Natural Earth public domain 110m land mask, 240 x 120, north edge at 95°.
    const bits = atob(
      "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB/+AAf/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////////8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf////////8AAL/gB+AAAA/AAAAAAAAAAAAAAAAOe/////////AAA//AAAAAAAP+AAAAAAAAAAAAAADuf//9/////+AAAP+AAAAAAAA+AAAAAAAAAAAAAAP/3//4f/////AAADAAAAP8AA//+AAfgAAAAAAAAA//z//gAP////AAAAAAAAfAAH//8AAf+AAAAAAAAA/////8AD///+AAAAAAADwD5/////wHAAAAwAGAAA//5///AD///8AAAACgADwP//////7/+IABgB//4/d/++//4B///8AAAA/8AB7v/////////+19wP//////9//P8A///wAAAD//jh///////////////D/////////N/g//4AQAAH//9/////////////////////////+P/g//Af4AAP//////////////////vn///////////Af4AP4AAf//////////////////B3////////L/+AP4ABAAH/P/////////////////AH///////8Av0AHwAAAAH/P////////////////4AP///////4APzAAwAAAAH/v//////////////z5AAA/gD////+Af/gAAAAAOHfH////////////8DPgAAA/AA/////wP/wAAAAAeB+P////////////4AfgAAD4AAP///////8AAAAA/B//////////////wAfgAACAAAf/////f/+AAAAB/n///////////////AeAAAAAAAf/////f//AAAAB/////////////////AMAAAAAAAD///////+AAAAAP////////////////AIAAAAAAAD///////vgAAAAP////////////////gAAAAAAAAA///////fgAAAAH/////9//////////AAAAAAAAAAf//////7gAAAAB/////g/////////7AAAAAAAAAAf//////wAAAAAB///3/g/////////zgAAAAAAAAA//////2AAAAAB////wPg/////////nwAAAAAAAAAf/////wAAAAAB/5///vwf///////8HAAAAAAAAAAf/////gAAAAAB/hn///4f///////4GAAAAAAAAAAf////+AAAAAAB/hvf//w///////9wOAAAAAAAAAAP////8AAAAAAA//+O//w///////94cAAAAAAAAAAP////8AAAAAAAf/wPf/////////478AAAAAAAAAAH////8AAAAAAA//wCH/////////4/4AAAAAAAAAAB////wAAAAAAB//+cB/////////4PgAAAAAAAAAAA////AAAAAAAB//////////////8MAAAAAAAAAAAA////gAAAAAAB//////////////8AAAAAAAAAAAAAf/4DgAAAAAAH//////////////8AAAAAAAAAAAAAf/wD4AAAAAAP//////////////4AAAAAAAAAAAAAH/wB4AAAAAAf//////+///////8AAAAAAAAAAAAAH/gD4AAAAAAf///////8P/////sAAAAAAAAYAAAACfgX4AAAAAA//////v/8D/////IAAAAAAAAOAAAAAfx4eAAAAAA//////v/8D/+f/QAAAAAAAAAGAAAAAf7wP8AAAAAf/////n/4A/4P+4IAAAAAAAAAAAAAAP/wf+AAAAAf/////3/wA/wP+gMAAAAAAAAAAAAAAB/8AAAAAAA//////7/gAfgP/gcAAAAAAAAAAAAAAAD+AAAAAAA///////+AAfAB/gcAAAAAAAAAAAAAAAB+AAAAAAA///////4AAfAB/gPAAAAAAAAAAAAAAAAeD4AAAAA//////+eAAPABvgfAAAAAAAAAAAAAAAAO3/wAAAAP//////+AAPABvA3AAAAAAAAAAAAAAAAH//4AAAAP//////8AAHgBmA3gAAAAAAAAAAAAAAAB//8AAAAH//////4AAFgBwBngAAAAAAAAAAAAAAAAP//gAAAD//////4AABgG4DzgAAAAAAAAAAAAAAAAP//wAAAB+H////wAAAAH4HwAAAAAAAAAAAAAAAAAf//wAAAAAA////wAAAAD8fgQAAAAAAAAAAAAAAAA///4AAAAAA////AAAAAB8//wAAAAAAAAAAAAAAAA///+AAAAAB///+AAAAAA8/+XAAAAAAAAAAAAAAAA////wAAAAB///8AAAAAAefeH8AAAAAAAAAAAAAAA////+AAAAA///4AAAAAAefd//jgAAAAAAAAAAAAB/////gAAAAf//4AAAAAAODeD//wAAAAAAAAAAAAB/////gAAAAP//4AAAAAAH8cBP+YAAAAAAAAAAAAA/////gAAAAP//4AAAAAAD/9gf4PAAAAAAAAAAAAAf////gAAAAP//4AAAAAAAD/gDeDAAAAAAAAAAAAAf////AAAAAP//4AAAAAAAAKGDOBgAAAAAAAAAAAAP///+AAAAAP//8MAAAAAAAAHzAAAAAAAAAAAAAAAH///+AAAAAP//8cAAAAAAAB/jgAAAAAAAAAAAAAAH///+AAAAAf//88AAAAAAAD/zgAEAgAAAAAAAAAAB///8AAAAAf//58AAAAAAAH//wAEDAAAAAAAAAAAA///8AAAAAf//h4AAAAAAAH//wAADAAAAAAAAAAAAf//8AAAAAP//B4AAAAAAA///8AYAAAAAAAAAAAAAf//4AAAAAP//DwAAAAAAD///8AcAAAAAAAAAAAAAf//4AAAAAH//DwAAAAAAH///+AMAAAAAAAAAAAAAf//AAAAAAH//BwAAAAAAH////AAAAAAAAAAAAAAA//8AAAAAAH/+BgAAAAAAH////gAAAAAAAAAAAAAA//8AAAAAAD/8AAAAAAAAH////gAAAAAAAAAAAAAA//8AAAAAAD/8AAAAAAAAD////gAAAAAAAAAAAAAA//4AAAAAAB/4AAAAAAAAD////gAAAAAAAAAAAAAA//wAAAAAAA/4AAAAAAAAB////AAAAAAAAAAAAAAA//gAAAAAAB/gAAAAAAAAD/B//AAAAAAAAAAAAAAA//gAAAAAAA4AAAAAAAAAD0A/+AAYAAAAAAAAAAAB/+AAAAAAAAAAAAAAAAAAAAAP+AAcAAAAAAAAAAAD/8AAAAAAAAAAAAAAAAAAAAAH8AAPAAAAAAAAAAAD/4AAAAAAAAAAAAAAAAAAAAABwAAeAAAAAAAAAAAD/gAAAAAAAAAAAAAAAAAAAAAA4AA8AAAAAAAAAAAD/AAAAAAAAAAAAAAAAAAAAAAA4AA4AAAAAAAAAAAD+AAAAAAAAAAAAAAAAAAAAAAAYADwAAAAAAAAAAAD+AAAAAAAAAAAAAAAAAAAAAAAAAHgAAAAAAAAAAAH+AAAAAAAAAAAAAAAAAAAAAAAAAHAAAAAAAAAAAAH+AAAAAAAAAAAAAAGAAAAAAAAAAAAAAAAAAAAAAAH4AAAAAAAAAAAAAAHAAAAAAAAAAAAAAAAAAAAAAAH4cAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4YAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"
    );
    function land(x, y) {
      const i = y * 240 + x;
      return (bits.charCodeAt(i >> 3) & (128 >> (i % 8))) !== 0;
    }
    const markers = locations.map((row, i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.style.setProperty("--marker", row[4]);
      button.style.left = row[2] + "%";
      button.style.top = row[3] + "%";
      button.setAttribute("aria-label", captions[i].firstElementChild.textContent);
      button.title = captions[i].textContent;
      const icon = document.createElement("canvas");
      icon.width = 15;
      icon.height = 20;
      button.appendChild(icon);
      button.addEventListener("click", () => select(i));
      map.appendChild(button);
      return button;
    });
    let current = locations.length - 1;
    function select(index) {
      current = (index + locations.length) % locations.length;
      const dark = root.dataset.theme === "dark";
      board.clearRect(0, 0, 720, 360);
      for (let y = 0; y < 120; y++)
        for (let x = 0; x < 240; x++) {
          if (!land(x, y)) continue;
          const edge = !land(x, y + 1),
            coast = !land(x, y - 1);
          const speck = (x * 19 + y * 31 + x * y) % 17 < 3;
          board.fillStyle = dark
            ? edge
              ? "#1a3944"
              : coast
                ? "#57867f"
                : speck
                  ? "#31565b"
                  : "#29494f"
            : edge
              ? "#90bdb6"
              : coast
                ? "#83aca4"
                : speck
                  ? "#bfdcd4"
                  : "#cbe5df";
          board.fillRect(x * 3, y * 3, 3, 3);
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
          board.strokeRect(px - 9, py - 9, 18, 18);
        }
        const button = markers[i];
        button.setAttribute("aria-pressed", String(active));
        captions[i].hidden = !active;
        if (active) nav.style.setProperty("--place-color", color);
        const ctx = button.firstChild.getContext("2d");
        const colors = ["", bright, deep, "#fffce1", "#112239", "#ffffff"];
        const pattern = bot.concat(["....22...22....", "....11...11....", "...111...111...", "...222...222..."]);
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
      button.addEventListener("click", () => select(current + (i ? 1 : -1)));
    });
    map.hidden = false;
    select(current);
    new MutationObserver(() => select(current)).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  }
  setupAtlas();
  setMode();
})();
