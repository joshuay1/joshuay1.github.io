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
  // One small, still scene in each break. Each cell is two CSS pixels.
  const backgrounds = [
    {
      // Cat on a park bench
      position: 0.21,
      colors: ["", "#ffae62", "#e17a40", "#fff0c6", "#382938", "#dab17c", "#a86b4c", "#557583", "#71bc97", "#34705c"],
      pixels: [
        "....................1....1......",
        "....................11..11......",
        "....................112211......",
        "...5555555555555555111111115....",
        "...6666666666666666144114416....",
        "....7..........111213344331.....",
        "...5555555555112111133333115....",
        "...6666666661122111113331166....",
        "....7.....1.1111121111221.7.....",
        "..555555551122222233223355555...",
        "..666666666666666666666666666...",
        "....77.7...............7.77.....",
        "....777.................777..8..",
        "..8.77...................77.88..",
        ".89877...................778998.",
        ".999777.................777999..",
      ],
    },
    {
      // Reading lamp and books
      position: 0.86,
      colors: ["", "#8bbecb", "#52798c", "#f4ba64", "#df8144", "#ffedb0", "#7fbbff", "#cf766c", "#91d4b5", "#ffefd4"],
      pixels: [
        ".......111111...................",
        "......11222221..................",
        ".....112....22333...............",
        "....112......33333..............",
        "...112......3333344.............",
        "..112......333333444............",
        "..12......44444444444...........",
        "..12..........555...............",
        "..112...........................",
        "...112........888888888888......",
        "....112.......89999999999.......",
        ".....112......888888888888......",
        "......12........777777777777....",
        "......12.........99999999997....",
        "......12........777777777777....",
        "....111111...66666666666666.....",
        "...11111111..6999999999999......",
        "..2222222222.66666666666666.....",
      ],
    },
    {
      // Timber chalet by an alpine lake
      position: 0.29,
      colors: ["#64baca", "#e1f3ff", "#a8cbe1", "#729dbe", "#425f78", "#509779", "#754434", "#dc995c", "#fff2ab", "#e26949"],
      pixels: [
        ".........1......................",
        "........112.....................",
        ".......11122....1...............",
        "......1111222..112..............",
        ".....11131232211122...99..666...",
        "....113333443332322..9999.67....",
        "...3333334443334443.99669967....",
        "..3333344443344444.996776996....",
        ".3333444433344444.9967887699....",
        "4444444455444455.996778877699...",
        "..5555555555555599666666666699..",
        "....444444444449967777777777699.",
        "..0000044440000..6788766668876..",
        "444444400044444446788766668876..",
        "..0004444444000446777768677776..",
        "....444400044445567777666777765.",
        ".......4444444555555555555555555",
        ".........000....444444444444....",
        "...............00...............",
      ],
    },
  ];
  function paintBackground(canvas, scene) {
    canvas.width = 32;
    canvas.height = 20;
    const g = canvas.getContext("2d");
    if (!g) return;
    scene.pixels.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] === ".") continue;
        g.fillStyle = scene.colors[row[x]];
        g.fillRect(x, y + canvas.height - scene.pixels.length, 1, 1);
      }
    });
  }

  const signals = {
    arrow: ["....1..", ".....1.", "1111111", ".....1.", "....1.."],
    yes: ["......1", ".....11", "1...11.", "11.11..", ".111..."],
    heart: [".11.11.", "1111111", ".11111.", "..111..", "...1..."],
  };
  const home = document.querySelector(".town-home");
  const scenes = [...document.querySelectorAll(".town-home .town-scene")];
  if (!home || !scenes.length) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;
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
      if (icon === "agent") {
        g.save();
        g.scale(2, 2);
        stamp(bot.slice(0, 7), ["", "#74efc7", "#28877b", "#ffffe9", ink], 5, 7);
        g.restore();
      }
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
    function stamp(rows, colors, x, y, facing = 1) {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] === ".") continue;
          const offset = facing === 1 ? i : row.length - i - 1;
          box(x + offset * 3, y + j * 3, 3, 3, colors[row[i]]);
        }
      });
    }
    const palette = costumes[person.id];
    actor(27, person.facing, palette, person.walking, !!person.signal, person);
    if (person.signal) {
      const signal = person.signal;
      const color = signal === "heart" ? "#ffacbc" : palette ? palette[0] : "#ffcf89";
      if (signal === "chat") {
        g.save();
        g.translate(27, 9);
        g.scale(0.75, 0.75);
        speech(0, 0, -person.facing, ["", "", color, "#6985a1"], person.plan.time);
        g.restore();
      } else {
        box(12, 6, 30, 15, "#6985a1");
        box(9, 6, 36, 9, color);
        box(12, 3, 30, 15, color);
        box(15, 0, 24, 3, color);
        box(15, 18, 24, 3, color);
        box(24 - person.facing * 9, 21, 6, 3, color);
        stamp(signals[signal], ["", ink], 17, 3, signal === "arrow" ? person.plan.dx : 1);
      }
    }
  }

  // Keep the grouped list readable without JavaScript and on paper.
  function setupPaperTabs() {
    const group = document.querySelector(".paper-topics");
    if (!group) return;
    const panels = [...group.querySelectorAll("section")];
    const list = document.createElement("div");
    list.className = "paper-tabs";
    list.setAttribute("role", "tablist");
    list.setAttribute("aria-label", "Publication topics");
    const tabs = panels.map((panel, index) => {
      const tab = document.createElement("button");
      tab.type = "button";
      tab.id = panel.id + "-tab";
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", panel.id);
      const icon = document.createElement("canvas");
      icon.dataset.project = panel.dataset.icon;
      icon.setAttribute("aria-hidden", "true");
      tab.append(icon, panel.querySelector("h3").textContent);
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", tab.id);
      panel.tabIndex = 0;
      tab.addEventListener("click", () => select(index));
      tab.addEventListener("keydown", (event) => {
        let next;
        if (event.key === "ArrowRight") next = (index + 1) % panels.length;
        else if (event.key === "ArrowLeft") next = (index + panels.length - 1) % panels.length;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = panels.length - 1;
        else return;
        event.preventDefault();
        select(next);
        tabs[next].focus();
      });
      list.append(tab);
      return tab;
    });
    function select(index) {
      tabs.forEach((tab, i) => {
        tab.setAttribute("aria-selected", String(i === index));
        tab.tabIndex = i === index ? 0 : -1;
        panels[i].hidden = i !== index;
      });
      invalidate();
    }
    group.prepend(list);
    select(
      Math.max(
        0,
        panels.findIndex((panel) => "#" + panel.id === location.hash)
      )
    );
  }

  const costumes = [["#74efc7", "#28877b"], null, ["#c8a4ff", "#7654ae"], ["#91caff", "#4168a5"], null, null];
  const rand = (a, b) => a + Math.random() * (b - a);
  const crew = [];
  const settings = scenes.map((el, index) => {
    const canvas = el.querySelector("canvas[data-town]");
    const scene = backgrounds[index];
    canvas.className = "town-setting";
    canvas.setAttribute("aria-hidden", "true");
    paintBackground(canvas, scene);
    home.appendChild(canvas);
    const pair = [-1, 1].map((side) => {
      const sprite = document.createElement("canvas");
      sprite.className = "roaming-agent";
      sprite.setAttribute("aria-hidden", "true");
      home.appendChild(sprite);
      const agent = { id: crew.length, canvas: sprite, side, step: 0, pause: rand(1.2, 3.2), cooldown: 0, facing: -side };
      crew.push(agent);
      return agent;
    });
    return { canvas, pair };
  });

  function place(a, offsetX, offsetY) {
    a.canvas.style.transform = "translate(" + Math.round(a.x - left - offsetX) + "px," + Math.round(a.y - offsetY) + "px)";
  }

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
    function exclude(rect, padX = 23, padY = 27) {
      if (!rect.width || !rect.height) return;
      const x0 = Math.max(0, Math.floor((rect.left - padX) / cell));
      const x1 = Math.min(cols, Math.ceil((rect.right + padX) / cell));
      const y0 = Math.max(0, Math.floor((rect.top - bounds.top - padY) / cell));
      const y1 = Math.min(rows, Math.ceil((rect.bottom - bounds.top + padY) / cell));
      for (let y = y0; y < y1; y++) blocked.fill(1, y * cols + x0, y * cols + x1);
    }
    // Use individual lines so the space beside a short line or heading stays open.
    const range = document.createRange();
    const walker = document.createTreeWalker(home, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      // Chrome can return line boxes for the contents of a closed disclosure.
      if (!node.textContent.trim() || node.parentElement.closest("script, style, .home-atlas, .audit-window, [hidden], details:not([open])"))
        continue;
      range.selectNodeContents(node);
      for (const rect of range.getClientRects()) exclude(rect);
    }
    home
      .querySelectorAll("img, button, summary, canvas[data-project], .home-atlas, .audit-window")
      .forEach((el) => exclude(el.getBoundingClientRect()));
    settings.forEach((setting, index) => {
      const gap = scenes[index].getBoundingClientRect();
      const y = gap.top - bounds.top + gap.height / 2;
      const position = backgrounds[index].position;
      const direction = position > 0.5 ? -1 : 1;
      const edge = direction === 1 ? gap.left : gap.right;
      // Vary the composition and leave a clear exit into the margins.
      const inset = Math.max(38, gap.width * Math.min(position, 1 - position));
      setting.x = edge + direction * inset;
      setting.y = y;
      setting.canvas.hidden = !canWalk(setting.x, y);
      if (!setting.canvas.hidden) {
        place(setting, 32, 20);
        const top = y + bounds.top - 20;
        exclude({ left: setting.x - 32, right: setting.x + 32, top, bottom: top + 40, width: 64, height: 40 }, 18, 20);
      }
      const center = edge + direction * (inset + (gap.width - inset) * 0.52);
      const separation = Math.min(74, gap.width * 0.16);
      for (const a of setting.pair) {
        const origin = { x: center + a.side * separation, y: y + a.side * 4 };
        if (a.origin && !a.canvas.hidden) {
          a.x += origin.x - a.origin.x;
          a.y += origin.y - a.origin.y;
        } else Object.assign(a, origin);
        a.origin = origin;
        const approaching = !a.step || (a.goal && a.goal.meeting);
        a.goal = a.plan = null;
        a.greeting = 0;
        a.walking = false;
        if (approaching && !reduced.matches) {
          a.facing = -a.side;
          a.goal = { x: center, y, meeting: true };
          a.speed = rand(12, 16);
        }
      }
    });
    // A reflow can move an object or another walker into a previously free spot.
    for (const a of crew) {
      if (!canWalk(a.x, a.y)) Object.assign(a, a.origin);
    }
    const crowded = crew.some((a) => crew.some((b) => a !== b && distance(a, b) < 46));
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

  // The walkers agree on a route that both can use, then travel in step.
  // Check the whole path before displaying an arrow, including other visitors.
  function roomFor(a, b, dx, dy) {
    return [a, b].every((p) => {
      const point = { x: p.x + dx, y: p.y + dy };
      return canWalk(point.x, point.y) && !crew.some((c) => c !== a && c !== b && !c.canvas.hidden && distance(c, point) < 46);
    });
  }
  function meet(a, b) {
    if (a.cooldown > 0 || b.cooldown > 0 || b.plan || Math.abs(a.x - b.x) < 32) return false;
    if (!isFree(a.x, a.y - 16) || !isFree(b.x, b.y - 16)) return false;
    const plan = { a, b, time: 0, dx: 0, dy: 0, length: 0, wait: 3.2 };
    for (const dx of [-1, 1]) {
      for (const slope of [0, -0.25, 0.25]) {
        const limit = rand(72, 148);
        let d = 0;
        while (d < limit && roomFor(a, b, dx * (d + 3), slope * (d + 3))) d += 3;
        if (d >= 24 && d > plan.length) Object.assign(plan, { dx, dy: slope, length: d });
      }
    }
    a.facing = a.x < b.x ? 1 : -1;
    b.facing = -a.facing;
    a.plan = b.plan = plan;
    a.goal = b.goal = null;
    a.walking = b.walking = false;
    return true;
  }
  function followPlan(plan, dt) {
    const { a, b, dx, dy, wait } = plan;
    plan.time += dt;
    if (plan.time < wait) return;
    const step = Math.min(plan.length, 14 * dt);
    if (step > 0 && roomFor(a, b, dx * step, dy * step)) {
      for (const p of [a, b]) {
        p.x += dx * step;
        p.y += dy * step;
        p.facing = dx;
        p.step += dt * 4;
        p.walking = true;
      }
      plan.length -= step;
      return;
    }
    for (const p of [a, b]) {
      p.plan = null;
      p.cooldown = rand(25, 42);
      p.pause = rand(3, 7);
      p.walking = false;
    }
    a.facing = a.x < b.x ? -1 : 1;
    b.facing = -a.facing;
  }
  function signalFor(a) {
    const plan = a.plan;
    if (!plan) return a.greeting > 0 ? "heart" : null;
    if (plan.time >= plan.wait) return null;
    if (plan.time < 1.6) return a === plan.a ? (plan.dx ? "arrow" : "chat") : null;
    return a === plan.b ? "yes" : null;
  }

  // Probe in every direction, shortening a walk at the first obstacle.
  // A slight preference for continuing forward keeps turns unhurried.
  function chooseWalk(a) {
    // Occasionally seek out an available neighbour instead of passing by.
    if (a.cooldown <= 0 && Math.random() < 0.3) {
      const near = crew.find((b) => b !== a && !b.canvas.hidden && !b.plan && b.cooldown <= 0 && distance(a, b) < 190 && Math.abs(a.x - b.x) > 52);
      if (near) {
        a.goal = { x: near.x, y: near.y };
        a.facing = Math.sign(near.x - a.x);
        a.speed = rand(12, 17);
        return;
      }
    }
    let best = -Infinity;
    const heading = rand(0, Math.PI * 2);
    for (let i = 0; i < 24; i++) {
      const angle = heading + (i * Math.PI) / 12;
      const dx = Math.cos(angle),
        dy = Math.sin(angle);
      const limit = rand(65, 180);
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
    a.speed = rand(12, 17);
    if (!a.goal) a.pause = rand(1, 3);
    else if (Math.abs(a.goal.x - a.x) > 5) a.facing = Math.sign(a.goal.x - a.x);
  }
  function walk(a, dt) {
    a.walking = false;
    a.cooldown -= dt;
    a.pause -= dt;
    if (a.pause > 0) return;
    if (!a.goal) chooseWalk(a);
    if (!a.goal) return;
    const d = distance(a, a.goal);
    const step = d ? Math.min(1, (a.speed * dt) / d) : 1;
    const next = { x: a.x + (a.goal.x - a.x) * step, y: a.y + (a.goal.y - a.y) * step };
    const other = crew.find((b) => b !== a && !b.canvas.hidden && distance(next, b) < 48 && distance(next, b) < distance(a, b));
    if (other) {
      if (!meet(a, other)) {
        a.goal = null;
        a.facing = a.x < other.x ? -1 : 1;
        a.pause = rand(0.6, 1.6);
      }
      return;
    }
    if (canWalk(next.x, next.y)) {
      a.x = next.x;
      a.y = next.y;
      a.step += dt * 4;
      a.walking = true;
      if (step < 1) return;
    }
    a.goal = null;
    a.pause = rand(3, 7);
    // Occasionally acknowledge the resting cat without adding another walker.
    const bench = settings[0];
    if (a.cooldown <= 0 && !bench.canvas.hidden && distance(a, bench) < 75 && isFree(a.x, a.y - 16)) {
      a.facing = bench.x > a.x ? 1 : -1;
      a.greeting = 1.6;
      a.cooldown = 40;
    }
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
    const visible = crew.filter((a) => !a.canvas.hidden && top + a.y >= -60 && top + a.y <= innerHeight + 60);
    if (!reduced.matches) {
      const plans = new Set();
      for (const a of visible) {
        if (a.greeting > 0) a.greeting -= dt;
        if (!a.plan) walk(a, dt);
        if (a.plan) plans.add(a.plan);
      }
      plans.forEach((plan) => followPlan(plan, dt));
    }
    for (const a of crew) {
      if (a.canvas.hidden || (!reflow && !a.plan && !visible.includes(a))) continue;
      a.signal = signalFor(a);
      place(a, 18, 33);
      paint(a.canvas, a);
    }
    if (!reduced.matches && visible.length) timer = setTimeout(requestDraw, 40);
  }
  setupPaperTabs();
  const projects = [...home.querySelectorAll("canvas[data-project]")];
  function updateIcons() {
    projects.forEach((c) => paint(c));
    requestDraw();
  }
  updateIcons();
  document.addEventListener("visibilitychange", requestDraw);
  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  reduced.addEventListener("change", invalidate);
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
    if (spinning) window.startPixelGlobe(map, nav, markers, locations, select, current, () => reduced.matches, clamp);
    new MutationObserver(() => select(current)).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  }
  if (new URLSearchParams(location.search).get("view") !== "map") {
    const src = new URL("pixel-globe.js?v=2", document.currentScript.src);
    const script = document.createElement("script");
    script.src = src.href;
    script.onload = script.onerror = setupAtlas;
    document.head.appendChild(script);
  } else setupAtlas();
})();
