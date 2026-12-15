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
  function paint(canvas, p) {
    const width = canvas.clientWidth,
      height = canvas.clientHeight;
    if (!width || !height) return;
    const scale = width >= 500 ? 2.5 : 2;
    const w = Math.round(width / scale),
      h = Math.round(height / scale);
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    const dark = document.documentElement.dataset.theme === "dark";
    const ink = dark ? "#070d15" : "#132a36",
      paper = dark ? "#252720" : "#fafaf7";
    const mint = dark ? "#83f4c1" : "#158374",
      azure = dark ? "#8fc6ff" : "#3e70b0",
      lilac = dark ? "#dda7ff" : "#8050a2",
      gold = dark ? "#ffcc78" : "#bb6526";
    const base = h - 8,
      mid = Math.floor(w / 2),
      span = Math.min(65, mid - 13);
    function dot(x, y, c, a = 1, b = 1) {
      ctx.fillStyle = c;
      ctx.fillRect(Math.round(x), Math.round(y), a, b);
    }
    function outline(x, y, a, b, c) {
      dot(x, y, c, a, b);
      dot(x + 1, y + 1, paper, a - 2, b - 2);
    }
    function spark(x, y, c) {
      dot(x - 1, y, c, 3);
      dot(x, y - 1, c, 1, 3);
    }
    function tick(x, y, c) {
      for (let i = 0; i < 3; i++) dot(x + i, y + i, c, 1, 2);
      for (let i = 0; i < 6; i++) dot(x + 2 + i, y + 2 - i, c, 1, 2);
    }
    // A stepped horizon and small constellations stay inside this section's divider.
    for (let i = 0; i < mid - 1; i++) {
      const y = base + 2 + Math.round(5 * (i / mid) ** 2);
      ctx.globalAlpha = i > mid * 0.8 ? 0.2 : 0.58;
      for (const sign of [-1, 1]) {
        const x = mid + sign * i;
        if (i % 16 < 13) dot(x, y, i < 34 ? mint : azure);
        if (i % 11 < 5) dot(x, y + 2, azure);
      }
    }
    ctx.globalAlpha = 1;
    for (let j = 0; j < 10; j++) {
      const x = mid + (j % 2 ? 1 : -1) * Math.round((0.52 + 0.09 * Math.floor(j / 2)) * mid);
      const y = 3 + ((j * 13) % Math.max(4, base - 18));
      if (Math.abs(x - mid) < span + 10 && y > base - 25) continue;
      if ((j + Math.floor(p * 9)) % 5 === 0) spark(x, y, mint);
      else dot(x, y, j % 3 ? azure : gold);
    }
    function person(x, flip, color, walking, reach = false) {
      const robot = !!color,
        rows = robot ? bot : human;
      const step = walking ? Math.floor(p * 28) % 4 : 1;
      const bob = Number(walking && step % 2 === 0);
      const y = base - bob;
      const colors = robot
        ? [null, color, dark ? "#467a85" : "#28425a", "#fff6d9", ink, ink]
        : [null, dark ? "#ffd481" : "#ac5726", "#874128", "#ffd59d", ink, dark ? "#ff9342" : "#dc6c2a"];
      dot(x - 6, base, ink, 13, 1);
      for (let side of [-1, 1]) {
        const leg = x + side * (robot ? 2 : 3);
        const foot = leg + side * bob;
        dot(leg, y - 5, colors[2], 1, 5);
        dot(foot - 1, base - Number(step === side + 1), colors[1], 3);
      }
      rows.forEach((r, j) => {
        if (!robot && reach && j >= 12 && j <= 15) r = ["...55151315555", "...51151115...", "..551151115...", "..33.551115..."][j - 12];
        for (let i = 0; i < r.length; i++)
          if (r[i] !== ".") dot(x + (flip ? r.length - 1 - i : i) - 7, y - (robot ? 19 : 22) + j, colors[Number(r[i])]);
      });
    }
    function record(x, y, c) {
      outline(x - 6, y - 8, 13, 17, c);
      dot(x + 3, y - 8, paper, 4, 4);
      dot(x + 2, y - 8, c, 1, 5);
      dot(x + 2, y - 4, c, 5);
      for (let i = 0; i < 4; i++) dot(x - 3, y - 3 + i * 3, c, i % 2 ? 5 : 7);
    }
    const enter = ease(p / 0.29),
      walk = p > 0 && p < 0.29;
    const gap = mix(span, Math.min(32, span - 5), enter);
    if (canvas.dataset.town === "audit") {
      const transfer = ease((p - 0.24) / 0.39);
      person(mid - gap, false, mint, walk);
      person(mid + gap, true, null, walk, p > 0.15 && p < 0.55);
      const x = mix(mid + gap - 16, mid - 7, transfer);
      const y = base - 13 - Math.round(5 * Math.sin(Math.PI * transfer));
      record(x, y, azure);
      if (p > 0.58) {
        const scan = ease((p - 0.58) / 0.27);
        const sx = x - 4,
          sy = y - 5 + Math.round(scan * 7);
        for (let i = -5; i <= 5; i++) {
          const d = Math.round(Math.sqrt(25 - i * i));
          dot(sx + i, sy - d, mint, 2, 2);
          dot(sx + i, sy + d, mint, 2, 2);
        }
        for (let i = 0; i < 6; i++) dot(sx - 4 - i, sy + 4 + i, gold, 2, 2);
      }
      if (p > 0.84) tick(mid + 9, base - 15, mint);
    } else if (canvas.dataset.town === "debate") {
      person(mid - gap, false, azure, walk);
      person(mid + gap, true, lilac, walk);
      const turn = p < 0.59,
        f = ease((p - (turn ? 0.24 : 0.59)) / 0.32),
        dir = turn ? 1 : -1;
      const x = mid + dir * mix(-gap + 13, gap - 13, f);
      const y = base - 15 - Math.round(6 * Math.sin(Math.PI * f));
      const c = turn ? azure : lilac;
      outline(x - 7, y - 5, 15, 10, c);
      dot(x - 4 * dir, y + 5, c, 2, 2);
      for (let i = -1; i <= 1; i++) dot(x + i * 3 - 1, y - 1, c, 2, 2);
      for (let side of [-1, 1]) {
        const cx = mid + side * gap;
        dot(cx - 10, base - 26, side < 0 ? azure : lilac, 21);
        dot(cx + side * mix(7, 2, ease((p - (side < 0 ? 0.81 : 0.46)) / 0.16)) - 1, base - 28, mint, 3, 5);
      }
    } else {
      const hand = ease((p - 0.24) / 0.37),
        drop = ease((p - 0.61) / 0.21);
      person(mid - gap, false, null, walk, p > 0.21 && p < 0.61);
      person(mid + gap, true, mint, walk);
      const x = mix(mid - gap + 13, mid, hand),
        y = base - 14 - Math.round(10 * hand) + Math.round(17 * drop);
      outline(x - 5, y - 5, 11, 11, gold);
      tick(x - 4, y, gold);
      outline(mid - 11, base - 17, 23, 18, azure);
      dot(mid - 13, base - 17, 27, 2, azure);
      for (let i = 0; i < 3; i++) dot(mid - 7 + 5 * i, base - 3 - [4, 7, p > 0.78 ? 10 : 5][i], mint, 3, [4, 7, p > 0.78 ? 10 : 5][i]);
      if (p > 0.82) tick(mid - 4, base - 24, mint);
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
  setMode();
})();
