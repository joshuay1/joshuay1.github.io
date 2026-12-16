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
  function paint(canvas, dt) {
    const width = canvas.clientWidth,
      height = canvas.clientHeight;
    if (!width || !height) return;
    const h = canvas.dataset.project ? 72 : canvas === margin ? Math.round(height / 1.25) : 76,
      w = canvas.dataset.project ? 72 : Math.round((width * h) / height);
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    const g = canvas.getContext("2d");
    if (!g) return;
    g.clearRect(0, 0, w, h);
    const dark = root.dataset.theme === "dark";
    const floor = 64,
      ink = "#101a2b",
      shadow = dark ? "#192739" : "#d8e2e2",
      mint = "#74efc7",
      ice = "#91caff",
      violet = "#c8a4ff";
    function box(x, y, a, b, c) {
      g.fillStyle = c;
      g.fillRect(Math.round(x), Math.round(y), a, b);
    }
    function check(x, y, c) {
      for (let i = 0; i < 4; i++) box(x + i, y + i, 2, 2, c);
      for (let i = 0; i < 8; i++) box(x + 3 + i, y + 3 - i, 2, 2, c);
    }
    function pixelShadow(x, y, r) {
      box(x - r, y, 2 * r, 3, shadow);
    }
    function actor(x, side, palette, walking, reach, person) {
      const robot = !!palette,
        rows = robot ? bot : human.slice();
      if (!robot && person.id === 4) {
        rows[0] = "..22222..";
        rows[1] = ".2222222.";
        rows[2] = ".22222222";
        rows[5] = ".22333333";
        rows[6] = ".2233333.";
      }
      if (!robot && person.id === 5) {
        rows[0] = "..11111..";
        rows[2] = ".11111111";
        rows[4] = ".12444444";
      }
      const colors = robot
        ? [null, palette[0], palette[1], "#ffffe9", ink, "#163347"]
        : person.id === 4
          ? [null, "#86cfff", "#75413b", "#c58a68", ink, "#598acd"]
          : person.id === 5
            ? [null, "#ff9eb6", "#62374c", "#ffdbac", ink, "#c06088"]
            : [null, "#ffca74", "#a95731", "#ffdea9", ink, "#f19047"];
      const phase = walking ? Math.floor(person.step) % 4 : 1,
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
    if (canvas.dataset.project) {
      const icon = canvas.dataset.project;
      if (icon === "audit") {
        documentAt(28, 27);
        lens(46, 39);
      }
      if (icon === "debate") {
        speech(26, 17, -1, ["", "", "#91d9ff", "#58a7dc"], 0);
        speech(47, 42, 1, ["", "", "#d4bbff", "#a17bde"], 1);
      }
      if (icon === "vote") {
        for (let i = 0; i < 4; i++) box(21 - i * 3, 23 + i * 3, 39, 3, "#99cfe8");
        box(24, 29, 24, 3, ink);
        box(26, 6, 20, 24, "#cb8239");
        box(26, 6, 18, 21, "#fff3cb");
        check(29, 16, "#237166");
        for (let i = 0; i < 3; i++) box(51 + i * 3, 32 - 3 * i, 3, 24, "#26548a");
        box(12, 35, 39, 24, "#568cc1");
        box(12, 35, 39, 3, "#294567");
        box(21, 41, 21, 12, "#d7f1f5");
        [3, 9, 6].forEach((n, i) => box(24 + i * 6, 53 - n, 3, n, "#287378"));
      }
      return;
    }
    const edge = canvas === margin;
    const span = edge ? h : w;
    let scene = worlds.get(canvas);
    const rand = (a, b) => a + Math.random() * (b - a);
    const costumes = [[mint, "#28877b"], null, [violet, "#7654ae"], [ice, "#4168a5"], null, null];
    function newcomer(x, d, id) {
      return { x, d, id, speed: rand(20, 37), step: rand(0, 4), pause: 0, wait: rand(2, 6), lane: rand(-4, 4) };
    }
    if (!scene || scene.span !== span) {
      const start = pages.indexOf(canvas) * 2;
      const center = span * 0.5;
      scene = {
        span,
        actors: [newcomer(center - Math.min(span * 0.32, 87), 1, start % 6), newcomer(center + Math.min(span * 0.32, 84), -1, (start + 1) % 6)],
        talk: 0,
        cool: 0,
      };

      worlds.set(canvas, scene);
    }
    const crew = scene.actors;
    if (!paused) {
      scene.cool -= dt;
      if (scene.talk > 0) {
        scene.talk -= dt;
        if (scene.talk <= 0) {
          for (const a of scene.pair) {
            a.d *= -1;
            a.wait = rand(2, 6);
            a.pause = 0;
            a.speed = rand(22, 40);
          }
          scene.cool = 1.6;
        }
      }
      for (const a of crew) {
        if (scene.talk > 0 && scene.pair.includes(a)) continue;
        a.pause -= dt;
        if (a.pause > 0) continue;
        a.wait -= dt;
        if (a.wait < 0) {
          a.pause = rand(0.25, 1);
          a.wait = rand(2, 6);
          if (Math.random() < 0.24 && crew.every((b) => a === b || Math.abs(a.x - b.x) > 110)) a.d *= -1;
        }
        a.x += a.speed * dt * a.d;
        a.step += dt * 8;
        if (a.x < -26 || a.x > span + 26) {
          const others = crew.filter((b) => b !== a);
          const ids = costumes.map((_, i) => i).filter((i) => i !== a.id && !others.some((b) => b.id === i));
          Object.assign(a, newcomer(a.x < 0 ? -25 : span + 25, a.x < 0 ? 1 : -1, ids[Math.floor(Math.random() * ids.length)]));
        }
      }
      if (scene.talk <= 0 && scene.cool <= 0) {
        const ordered = crew.slice().sort((a, b) => a.x - b.x);
        for (let i = 1; i < ordered.length; i++) {
          const a = ordered[i - 1],
            b = ordered[i];
          if (a.d > 0 && b.d < 0 && b.x - a.x < (edge ? 87 : 78) && a.x > 14 && b.x < span - 14) {
            scene.pair = [a, b];
            scene.talk = scene.duration = rand(2.2, 3.6);
            scene.first = Math.random() < 0.5 ? 0 : 1;
            break;
          }
        }
      }
    }
    const talking = scene.talk > 0;
    const turn = talking ? (scene.duration - scene.talk) / scene.duration : 0;
    const speaker = talking ? scene.pair[(scene.first + Math.floor(turn * 2)) % 2] : null;
    for (const [idx, a] of crew.entries()) {
      const still = paused || (talking && scene.pair.includes(a)) || a.pause > 0;
      const x = edge ? w * 0.5 + (idx % 2 === 0 ? -1 : 1) * Math.min(22, w * 0.18) + Math.sin(a.x * 0.019) * 6 : a.x;
      const y = edge ? a.x + 19 : 66 + a.lane;
      const facing = edge ? (idx % 2 === 0 ? 1 : -1) : a.d;
      g.save();
      g.translate(0, Math.round(y) - floor);
      actor(Math.round(x), facing, costumes[a.id], !still, a === speaker, a);
      g.restore();
      if (a === speaker) {
        const bx = edge ? x + facing * 25 : (scene.pair[0].x + scene.pair[1].x) / 2;
        const by = edge ? y - 42 : 20;
        g.save();
        g.translate(Math.round(bx), Math.round(by));
        g.scale(0.75, 0.75);
        speech(0, 0, -facing, ["", "", costumes[a.id] ? costumes[a.id][0] : "#ffcf89", "#6985a1"], turn * 3);
        g.restore();
      }
    }
  }
  const worlds = new WeakMap();
  const projects = [...document.querySelectorAll("canvas[data-project]")];
  const margin = document.createElement("canvas");
  margin.className = "roaming-edge";
  margin.setAttribute("aria-hidden", "true");
  document.querySelector(".town-home").appendChild(margin);
  pages.push(margin);
  let previous = 0,
    timer;
  function draw(time) {
    frame = 0;
    clearTimeout(timer);
    const dt = previous ? Math.min(0.08, (time - previous) / 1000) : 0;
    previous = time;
    const gutter = document.querySelector(".town-home").getBoundingClientRect().left - 20;
    margin.style.display = gutter >= 145 && !paused ? "block" : "none";
    margin.style.width = Math.min(235, gutter) + "px";
    let moving = false;
    for (const c of pages) {
      const r = c.getBoundingClientRect();
      if (!r.width || r.bottom < 0 || r.top > innerHeight) continue;
      paint(c, dt);
      moving = true;
    }
    if (!paused && moving && !document.hidden) timer = setTimeout(requestDraw, 40);
  }
  function updateIcons() {
    projects.forEach((c) => paint(c, 0));
    requestDraw();
  }
  updateIcons();
  document.addEventListener("visibilitychange", requestDraw);
  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function setMode() {
    toggle.hidden = false;
    toggle.dataset.state = paused ? "off" : "on";
    toggle.title = paused ? "Enable animations" : "Pause animations";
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
      requestDraw();
    },
    { passive: true }
  );
  window.addEventListener("resize", requestDraw);
  window.addEventListener("load", requestDraw);
  const sizes = new ResizeObserver(requestDraw);
  sizes.observe(document.querySelector(".town-home"));
  pages.forEach((el) => sizes.observe(el));
  new MutationObserver(updateIcons).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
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
  if (new URLSearchParams(location.search).get("view") !== "map") {
    const src = new URL("pixel-globe.js?v=2", document.currentScript.src);
    const script = document.createElement("script");
    script.src = src.href;
    script.onload = script.onerror = setupAtlas;
    document.head.appendChild(script);
  } else setupAtlas();
})();
