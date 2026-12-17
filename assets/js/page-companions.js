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
  const home = document.querySelector(".town-home");
  const scenes = [...document.querySelectorAll(".town-home .town-scene")];
  const toggle = document.querySelector(".town-motion");
  if (!home || !scenes.length || !toggle) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = reduced.matches,
    frame = 0;
  const clamp = (x) => Math.max(0, Math.min(1, x));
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
  function paint(canvas, person) {
    const w = person ? 54 : 72,
      h = person ? 78 : 72;
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    const g = canvas.getContext("2d");
    if (!g) return;
    g.clearRect(0, 0, w, h);
    const dark = root.dataset.theme === "dark";
    const floor = person ? 72 : 64,
      ink = "#101a2b",
      shadow = dark ? "#192739" : "#d8e2e2";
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
    const palette = costumes[person.id];
    actor(27, person.facing, palette, person.walking, person.speaking, person);
    if (person.speaking) {
      g.save();
      g.translate(27, 9);
      g.scale(0.75, 0.75);
      speech(0, 0, -person.facing, ["", "", palette ? palette[0] : "#ffcf89", "#6985a1"], person.talk);
      g.restore();
    }
  }

  const projects = [...home.querySelectorAll("canvas[data-project]")];
  const costumes = [["#74efc7", "#28877b"], null, ["#c8a4ff", "#7654ae"], ["#91caff", "#4168a5"], null, null];
  const rand = (a, b) => a + Math.random() * (b - a);
  const canvases = [...home.querySelectorAll("canvas[data-town]")];
  const crew = costumes.slice(0, scenes.length * 2).map((_, id) => {
    const canvas = canvases[id] || document.createElement("canvas");
    canvas.className = "roaming-agent";
    canvas.setAttribute("aria-hidden", "true");
    home.appendChild(canvas);
    return { id, canvas, step: 0, pause: rand(0, 1.8), talk: 0, cooldown: 0, facing: id % 2 ? -1 : 1 };
  });

  // Keep a page-relative map of free space. Scrolling moves the sprites with
  // the content and never requires remeasuring lines or redrawing a page-sized canvas.
  const cell = 6;
  let cols,
    rows,
    blocked,
    left,
    dirty = true;
  function isFree(x, y) {
    const i = Math.floor(x / cell),
      j = Math.floor(y / cell);
    return i >= 0 && i < cols && j >= 0 && j < rows && !blocked[j * cols + i];
  }
  function measure() {
    const bounds = home.getBoundingClientRect();
    left = bounds.left;
    cols = Math.floor(root.clientWidth / cell);
    rows = Math.floor(bounds.height / cell);
    blocked = new Uint8Array(cols * rows);
    // Expand each obstacle by the half-size of the sprite plus breathing room.
    function exclude(rect) {
      if (!rect.width || !rect.height) return;
      const x0 = Math.max(0, Math.floor((rect.left - 23) / cell));
      const x1 = Math.min(cols, Math.ceil((rect.right + 23) / cell));
      const y0 = Math.max(0, Math.floor((rect.top - bounds.top - 27) / cell));
      const y1 = Math.min(rows, Math.ceil((rect.bottom - bounds.top + 27) / cell));
      for (let y = y0; y < y1; y++) blocked.fill(1, y * cols + x0, y * cols + x1);
    }
    // Use individual lines so the space beside a short line or heading stays open.
    const range = document.createRange();
    const walker = document.createTreeWalker(home, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      // Chrome can return line boxes for the contents of a closed disclosure.
      if (!node.textContent.trim() || node.parentElement.closest("script, style, .home-atlas, details:not([open])")) continue;
      range.selectNodeContents(node);
      for (const rect of range.getClientRects()) exclude(rect);
    }
    home.querySelectorAll("img, button, summary, canvas[data-project], .home-atlas").forEach((el) => exclude(el.getBoundingClientRect()));
    const gaps = scenes.map((el) => el.getBoundingClientRect());
    for (const a of crew) {
      const index = Math.floor(a.id / 2);
      const gap = gaps[index];
      const startY = gap.top - bounds.top + gap.height / 2;
      const side = a.id % 2 ? 1 : -1;
      const startX = gap.left + gap.width * (0.5 + side * 0.24);
      // A pair near the publications can meet across the edge of the column.
      // All other starting points are spread between the gaps and both margins.
      const meeting = left > 80 && index === 1;
      const outside = left > 80 && (index === 0 ? a.id % 2 === 1 : a.id % 2 === 0);
      const above = index ? gaps[index - 1].bottom : bounds.top;
      let x = startX,
        y = startY + side * 10;
      if (meeting) {
        x = left + side * Math.min(left - 28, 94);
        y = startY - side * 9;
      } else if (outside) {
        x = side < 0 ? left * 0.55 : bounds.right + left * 0.45;
        y = startY - (gap.top - above) * 0.4;
      }
      // Follow the document flow when a section expands.
      const origin = canWalk(x, y) ? { x, y } : { x: startX, y: startY };
      if (a.origin) {
        a.x += origin.x - a.origin.x;
        a.y += origin.y - a.origin.y;
      }
      a.origin = origin;
      if (!canWalk(a.x, a.y)) Object.assign(a, origin);
      a.goal = null;
      a.talk = 0;
      if (meeting && !a.step) {
        a.goal = { x: left, y: startY };
        a.speed = rand(15, 22);
      }
    }
    // Reflow can squeeze two walkers into the same spot. Their starting
    // positions are spaced out even when the margins disappear.
    const crowded = crew.some((a) => crew.some((b) => a !== b && distance(a, b) < 48));
    for (const a of crew) {
      if (crowded) Object.assign(a, a.origin);
      a.canvas.hidden = !canWalk(a.x, a.y);
    }
    dirty = false;
  }
  function canWalk(x, y) {
    return x >= 24 && x <= cols * cell - 24 && y >= 36 && y <= rows * cell - 24 && isFree(x, y);
  }
  function distance(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  // Probe in every direction, shortening a walk at the first obstacle.
  // A slight preference for continuing forward keeps turns unhurried.
  function chooseWalk(a) {
    let best = -Infinity;
    const heading = rand(0, Math.PI * 2);
    for (let i = 0; i < 24; i++) {
      const angle = heading + (i * Math.PI) / 12;
      const dx = Math.cos(angle),
        dy = Math.sin(angle);
      const limit = rand(80, 245);
      let d = 0;
      while (d < limit && canWalk(a.x + dx * (d + 3), a.y + dy * (d + 3))) d += 3;
      if (d < 30) continue;
      const goal = { x: a.x + dx * d, y: a.y + dy * d };
      if (crew.some((b) => b !== a && !b.canvas.hidden && distance(b, goal) < 58)) continue;
      const score = rand(0, 100) + Math.min(d, 150) * 0.45 + dx * a.facing * 24;
      if (score > best) {
        best = score;
        a.goal = goal;
      }
    }
    a.speed = rand(15, 24);
    if (!a.goal) a.pause = rand(1, 3);
    else if (Math.abs(a.goal.x - a.x) > 5) a.facing = Math.sign(a.goal.x - a.x);
  }
  function walk(a, dt) {
    a.walking = false;
    a.cooldown -= dt;
    a.pause -= dt;
    if (a.talk > 0) {
      a.talk = Math.max(0, a.talk - dt);
      if (!a.talk) {
        a.facing *= -1;
        a.pause = rand(0.2, 1.2);
      }
    }
    if (a.pause > 0 || a.talk > 0) return;
    if (!a.goal) chooseWalk(a);
    if (!a.goal) return;
    const d = distance(a, a.goal);
    const step = Math.min(1, (a.speed * dt) / d);
    const next = { x: a.x + (a.goal.x - a.x) * step, y: a.y + (a.goal.y - a.y) * step };
    const other = crew.find((b) => b !== a && !b.canvas.hidden && distance(next, b) < 48 && distance(next, b) < distance(a, b));
    if (other) {
      a.goal = null;
      a.facing = a.x < other.x ? -1 : 1;
      a.pause = rand(0.6, 1.6);
      if (a.cooldown <= 0 && other.cooldown <= 0 && Math.abs(a.x - other.x) > 30 && isFree(a.x, a.y - 16) && isFree(other.x, other.y - 16)) {
        a.facing *= -1;
        other.facing = -a.facing;
        other.goal = null;
        a.talk = other.talk = 3;
        a.first = true;
        other.first = false;
        a.cooldown = other.cooldown = 21;
      }
      return;
    }
    if (canWalk(next.x, next.y)) {
      a.x = next.x;
      a.y = next.y;
      a.step += dt * 5;
      a.walking = true;
      if (step < 1) return;
    }
    a.goal = null;
    a.pause = rand(0.7, 3.4);
  }

  let previous = 0,
    timer;
  function draw(time) {
    frame = 0;
    clearTimeout(timer);
    if (document.hidden) return;
    const reflow = dirty;
    if (reflow) measure();
    const dt = previous ? Math.min(0.08, (time - previous) / 1000) : 0;
    previous = time;
    const top = home.getBoundingClientRect().top;
    let moving = false;
    for (const a of crew) {
      if (a.canvas.hidden) continue;
      const visible = top + a.y >= -60 && top + a.y <= innerHeight + 60;
      if (!visible && !reflow) continue;
      if (!paused && visible) walk(a, dt);
      a.speaking = a.talk > 0 && (a.first ? a.talk > 1.5 : a.talk <= 1.5);
      a.canvas.style.transform = "translate(" + Math.round(a.x - left - 18) + "px," + Math.round(a.y - 33) + "px)";
      paint(a.canvas, a);
      if (visible) moving = true;
    }
    if (!paused && moving) timer = setTimeout(requestDraw, 40);
  }
  function updateIcons() {
    projects.forEach((c) => paint(c));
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
  function invalidate() {
    dirty = true;
    requestDraw();
  }
  window.addEventListener("scroll", requestDraw, { passive: true });
  window.addEventListener("resize", invalidate);
  window.addEventListener("load", invalidate);
  home.addEventListener("toggle", invalidate, true);
  if (document.fonts) document.fonts.ready.then(invalidate);
  const sizes = new ResizeObserver(invalidate);
  sizes.observe(home);
  scenes.forEach((el) => sizes.observe(el));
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
