(() => {
  const appearances = [
    {
      color: "#31595f",
      light: "#46737a",
      skin: "#cf9b77",
      shade: "#b27c59",
      hair: "#282b2d",
      hairLight: "#414747",
      style: "curly",
      pants: "#35424b",
    },
    { color: "#d9a747", light: "#f0c776", skin: "#efbd92", shade: "#d69a74", hair: "#75432d", hairLight: "#9a6240", style: "long", pants: "#49595b" },
    {
      color: "#aa3f2c",
      light: "#ca6851",
      skin: "#b97c58",
      shade: "#9a6246",
      hair: "#242c34",
      hairLight: "#46515b",
      style: "short",
      pants: "#35475c",
    },
    {
      color: "#4b6550",
      light: "#779476",
      skin: "#d9a476",
      shade: "#b57c55",
      hair: "#713e25",
      hairLight: "#ad6334",
      style: "glasses",
      pants: "#373b36",
    },
    { color: "#3c567c", light: "#6380a4", skin: "#9d684d", shade: "#794b3b", hair: "#292529", hairLight: "#4c3d3a", style: "cap", pants: "#354253" },
    { color: "#8a6449", light: "#b68e69", skin: "#b97c58", shade: "#9a6246", hair: "#282b2d", hairLight: "#414747", style: "long", pants: "#35424b" },
    {
      color: "#477c79",
      light: "#74a6a1",
      skin: "#efbd92",
      shade: "#d69a74",
      hair: "#75432d",
      hairLight: "#9a6240",
      style: "short",
      pants: "#49595b",
    },
    {
      color: "#a87943",
      light: "#cba26c",
      skin: "#9d684d",
      shade: "#794b3b",
      hair: "#292529",
      hairLight: "#4c3d3a",
      style: "glasses",
      pants: "#354253",
    },
  ];
  const spriteCache = new Map();
  function personSprite(index, facing, pose, blink) {
    // Keep the face visible, including when a companion walks up the page.
    if (facing === "north") facing = "south";
    const id = `${index}-${facing}-${pose}-${blink}`;
    if (spriteCache.has(id)) return spriteCache.get(id);
    const sprite = document.createElement("canvas");
    sprite.width = 32;
    sprite.height = 40;
    const pen = sprite.getContext("2d"),
      a = appearances[index];
    const ink = "#242526";
    const pixel = (x, y, w, h, color) => {
      pen.fillStyle = color;
      pen.fillRect(x, y, w, h);
    };
    const bands = (rows, color) => rows.forEach(([x, y, w, h]) => pixel(x, y, w, h, color));
    const stride = [0, 1, 0, -1][pose];
    // Short, straight-sided torso; only the limb ends have softened pixel corners.
    if (a.style === "long") {
      bands(
        [
          [7, 10, 18, 17],
          [5, 16, 22, 10],
          [4, 24, 6, 5],
          [22, 24, 6, 5],
          [6, 29, 4, 2],
          [22, 29, 4, 2],
        ],
        ink
      );
      bands(
        [
          [6, 17, 3, 10],
          [23, 17, 3, 10],
          [5, 25, 4, 3],
          [23, 25, 4, 3],
        ],
        a.hair
      );
      bands(
        [
          [7, 18, 1, 8],
          [24, 20, 1, 7],
        ],
        a.hairLight
      );
    }
    bands(
      [
        [9, 26, 14, 1],
        [7, 27, 18, 8],
        [8, 35, 16, 1],
      ],
      ink
    );
    pixel(8, 28, 16, 6, a.color);
    pixel(9, 27, 14, 1, a.color);
    pixel(9, 29, 3, 4, a.light);
    pixel(20, 30, 3, 4, a.color);
    pixel(9, 34, 14, 1, a.pants);
    // A small neckline and seams make the compact block read as clothing.
    if (a.style === "short" || a.style === "glasses") {
      pixel(12, 28, 2, 1, a.light);
      pixel(14, 29, 4, 1, ink);
      pixel(18, 28, 2, 1, a.light);
      pixel(15, 30, 2, 4, ink);
      pixel(10, 31, 3, 1, a.light);
      pixel(19, 31, 3, 1, a.light);
    } else {
      pixel(13, 28, 6, 1, a.light);
    }
    // Two tiny stubs, with one-pixel steps rounding the ends of the shoes.
    for (const [x, lift] of [
      [9, Math.max(0, stride)],
      [18, -Math.min(0, stride)],
    ]) {
      pixel(x, 35 - lift, 6, 3, ink);
      pixel(x + 1, 35 - lift, 4, 2, a.pants);
      pixel(x, 38 - lift, 5, 1, ink);
      pixel(x + 1, 39 - lift, 3, 1, ink);
      pixel(x + 1, 37 - lift, 2, 1, "#96978b");
    }
    // Short sleeves, then small rounded hands, rather than long rectangular arms.
    for (const [x, swing] of [
      [4, Math.sign(stride)],
      [24, -Math.sign(stride)],
    ]) {
      pixel(x + 1, 27 + swing, 3, 1, ink);
      pixel(x, 28 + swing, 4, 5, ink);
      pixel(x + 1, 33 + swing, 2, 1, ink);
      pixel(x + 1, 28 + swing, 3, 2, a.color);
      pixel(x + 1, 28 + swing, 2, 1, a.light);
      pixel(x + 1, 30 + swing, 2, 3, a.skin);
      pixel(x + 1, 32 + swing, 1, 1, a.shade);
    }
    // Each contour narrows in several small steps, rather than a rectangular head.
    pen.save();
    pen.translate(0, -(pose % 2));
    bands(
      [
        [11, 2, 10, 1],
        [8, 3, 16, 2],
        [6, 5, 20, 2],
        [4, 7, 24, 4],
        [3, 11, 26, 8],
        [4, 19, 24, 3],
        [6, 22, 20, 3],
        [9, 25, 14, 2],
        [12, 27, 8, 1],
      ],
      ink
    );
    bands(
      [
        [11, 3, 10, 1],
        [8, 4, 16, 2],
        [6, 6, 20, 2],
        [5, 8, 22, 4],
        [4, 12, 24, 6],
        [5, 18, 22, 3],
        [7, 21, 18, 3],
        [10, 24, 12, 2],
      ],
      a.hair
    );
    if (facing !== "north") {
      const shift = facing === "east" ? 1 : facing === "west" ? -1 : 0;
      bands(
        [
          [9 + shift, 11, 14, 2],
          [7 + shift, 13, 18, 3],
          [6 + shift, 16, 20, 5],
          [7 + shift, 21, 18, 3],
          [9 + shift, 24, 14, 2],
          [12 + shift, 26, 8, 1],
        ],
        a.skin
      );
      bands(
        [
          [6 + shift, 17, 1, 4],
          [7 + shift, 21, 1, 2],
          [8 + shift, 23, 2, 1],
          [10 + shift, 25, 2, 1],
          [22 + shift, 23, 2, 1],
        ],
        a.shade
      );
      // Tiny ears sit low, beside the eyes.
      bands(
        [
          [2, 18, 3, 4],
          [3, 17, 2, 1],
          [27, 18, 3, 4],
          [27, 17, 2, 1],
        ],
        ink
      );
      pixel(3, 18, 2, 3, a.skin);
      pixel(27, 18, 2, 3, a.skin);
      pixel(3, 21, 2, 1, a.shade);
      pixel(27, 21, 2, 1, a.shade);
      // Eyes sit within the face, rather than against its outer contour.
      // Two faces use taller manga eyes; Josh and the cap use simple black eyes.
      const expressive = a.style === "long" || a.style === "short";
      const eyeXs = [10, 19];
      for (const eye of eyeXs) {
        const x = eye + shift;
        if (blink) {
          pixel(x, 22, 3, 1, ink);
          continue;
        }
        if (expressive) {
          pixel(x, 18, 4, 1, ink);
          pixel(x, 19, 4, 5, "#fff3dc");
          pixel(x + 1, 19, 3, 4, ink);
          pixel(x + 1, 22, 2, 2, a.style === "long" ? "#79512e" : "#466252");
          pixel(x + 1, 19, 1, 2, "#fff9e9");
          pixel(x + 1, 24, 2, 1, a.shade);
          if (a.style === "long") pixel(x - 1, 18, 1, 1, ink);
        } else if (a.style !== "glasses") {
          pixel(x + 1, 20, 3, 4, "#202122");
        }
      }
      if (a.style === "glasses") {
        // Smaller lenses gather around the eyes instead of spanning the whole head.
        for (const x of [7, 18]) {
          bands(
            [
              [x + 1, 18, 7, 1],
              [x, 19, 9, 5],
              [x + 1, 24, 7, 1],
            ],
            ink
          );
          pixel(x + 2, 20, 5, 3, "#b7c5b9");
          pixel(x + 2, 20, 2, 2, "#edf0df");
        }
        pixel(16, 20, 2, 2, ink);
      }
    } else {
      bands(
        [
          [6, 13, 20, 7],
          [7, 20, 18, 3],
          [10, 23, 12, 2],
        ],
        a.hair
      );
      bands(
        [
          [7, 14, 2, 6],
          [11, 23, 10, 1],
        ],
        a.hairLight
      );
    }
    // Hair follows the crown's curve; individual locks break up the edge.
    if (a.style === "curly") {
      bands(
        [
          [10, 1, 4, 2],
          [17, 1, 4, 2],
          [5, 5, 4, 3],
          [23, 6, 4, 3],
        ],
        ink
      );
      bands(
        [
          [9, 4, 4, 2],
          [15, 3, 4, 2],
          [21, 5, 3, 2],
          [6, 8, 3, 3],
          [23, 9, 3, 3],
        ],
        a.hairLight
      );
      bands(
        [
          [7, 10, 4, 5],
          [10, 10, 5, 3],
          [14, 10, 4, 4],
          [18, 10, 5, 3],
          [23, 12, 3, 5],
        ],
        a.hair
      );
      bands(
        [
          [10, 11, 3, 1],
          [19, 11, 3, 1],
        ],
        a.hairLight
      );
    } else if (a.style === "cap") {
      bands(
        [
          [10, 2, 12, 1],
          [7, 3, 18, 2],
          [5, 5, 22, 3],
          [4, 8, 24, 6],
          [5, 14, 22, 2],
          [7, 16, 18, 1],
        ],
        ink
      );
      bands(
        [
          [10, 3, 12, 1],
          [7, 4, 18, 2],
          [6, 6, 20, 3],
          [5, 9, 22, 4],
          [7, 13, 18, 2],
        ],
        a.color
      );
      bands(
        [
          [8, 5, 3, 2],
          [7, 7, 3, 4],
          [8, 12, 17, 1],
        ],
        a.light
      );
      pixel(15, 6, 5, 1, "#d8e5dc");
      pixel(14, 7, 2, 3, "#d8e5dc");
      pixel(16, 10, 4, 1, "#d8e5dc");
    } else if (a.style === "long") {
      bands(
        [
          [8, 7, 4, 7],
          [12, 7, 4, 5],
          [16, 7, 4, 6],
          [20, 8, 5, 8],
          [5, 12, 3, 10],
          [24, 15, 3, 9],
        ],
        a.hair
      );
      bands(
        [
          [9, 5, 2, 7],
          [14, 4, 2, 6],
          [20, 6, 2, 7],
          [6, 16, 1, 8],
          [25, 18, 1, 5],
        ],
        a.hairLight
      );
    } else {
      bands(
        [
          [12, 0, 6, 2],
          [10, 2, 10, 2],
        ],
        ink
      );
      pixel(13, 1, 4, 2, a.hairLight);
      bands(
        [
          [7, 8, 5, 5],
          [11, 9, 5, 5],
          [16, 9, 5, 6],
          [21, 9, 4, 5],
          [5, 13, 3, 4],
          [24, 13, 3, 4],
        ],
        a.hair
      );
      bands(
        [
          [8, 7, 2, 4],
          [13, 5, 2, 7],
          [18, 6, 2, 7],
          [23, 9, 1, 3],
        ],
        a.hairLight
      );
    }
    pen.restore();
    spriteCache.set(id, sprite);
    return sprite;
  }

  function paintTree(pen, x, y, scale = 1, dark = false) {
    const pixel = (dx, dy, w, h, color) => {
      pen.fillStyle = color;
      pen.fillRect(Math.round(x + dx * scale), Math.round(y + dy * scale), w * scale, h * scale);
    };
    const edge = dark ? "#254b3b" : "#3e6249";
    const leaf = dark ? "#527b56" : "#668655";
    const light = dark ? "#729364" : "#89a66b";
    pixel(3, 27, 15, 2, dark ? "#233b30" : "#a2b287");
    pixel(8, 18, 5, 10, "#76583e");
    pixel(9, 19, 2, 8, "#ab8153");
    pixel(5, 1, 10, 3, edge);
    pixel(3, 4, 14, 4, edge);
    pixel(1, 8, 18, 10, edge);
    pixel(3, 18, 14, 5, edge);
    pixel(6, 23, 8, 2, edge);
    pixel(5, 3, 9, 5, leaf);
    pixel(3, 8, 13, 10, leaf);
    pixel(6, 17, 10, 4, leaf);
    pixel(6, 4, 5, 3, light);
    pixel(4, 9, 5, 4, light);
    pixel(10, 14, 5, 3, light);
    pixel(3, 16, 3, 2, edge);
    pixel(13, 8, 3, 2, edge);
  }

  const scenes = [...document.querySelectorAll(".town-home canvas[data-town]")];
  const button = document.querySelector(".town-motion");
  if (!button || !scenes.length) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = reduced.matches,
    frame,
    last = 0,
    time = 0;
  // Coordinates are local to each in-flow scene. There is no viewport overlay.
  function draw(canvas) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const pen = canvas.getContext("2d");
    pen.clearRect(0, 0, w, h);
    pen.imageSmoothingEnabled = false;
    const dark = document.documentElement.dataset.theme === "dark";
    const ink = dark ? "#cdd9c4" : "#334941",
      moss = dark ? "#62795c" : "#96aa77",
      gold = "#d29844",
      teal = dark ? "#73dabe" : "#28796f";
    const box = (x, y, width, height, color) => {
      pen.fillStyle = color;
      pen.fillRect(Math.round(x), Math.round(y), width, height);
    };
    if (canvas.dataset.town === "lane") {
      // A desktop footpath outside the reading column, never fixed to the viewport.
      const mid = Math.round(w / 2);
      for (let j = 25; j < h - 16; j += 10) {
        box(mid - 2, j, 3, 2, moss);
        if (j % 30 === 5) box(mid + 3, j + 3, 2, 2, moss);
      }
      paintTree(pen, 0, 32, 1.4, dark);
      paintTree(pen, w - 24, h - 74, 1.1, dark);
      const phase = time % 30;
      const y = 42 + Math.round((h - 94) * Math.min(1, phase / 13, (30 - phase) / 13));
      const walking = phase < 13 || phase > 17;
      pen.drawImage(personSprite(3, "south", walking ? Math.floor(time * 5) % 4 : 0, false), mid - 16, y - 30);
      return;
    }
    const path = h - 15,
      centre = Math.round(w / 2),
      square = canvas.dataset.town === "square";
    for (let x = 4; x < w - 5; x += 7) {
      box(x, path + 1, 5, 2, moss);
      if ((x * 7) % 17 < 5) box(x + 2, path + 6, 3, 1, moss);
      if (x % 31 < 5 && Math.abs(x - centre) > w * 0.31) {
        box(x, path - 5, 2, 5, moss);
        box(x + 3, path - 8, 2, 7, moss);
        box(x + 2, path - 9, 4, 3, gold);
      }
    }
    function cottage(x, roof) {
      const y = path - 29;
      box(x - 21, y, 42, 29, ink);
      box(x - 19, y, 38, 28, "#f6e2b6");
      box(x + 9, y - 17, 6, 12, ink);
      for (let j = 0; j < 8; j++) {
        box(x - 11 - j * 2, y - 16 + 2 * j, 22 + 4 * j, 2, ink);
        if (j) box(x - 8 - j * 2, y - 16 + 2 * j, 16 + 4 * j, 2, j % 2 ? roof : "#b86747");
      }
      box(x - 24, y, 48, 3, ink);
      box(x - 5, y + 11, 10, 18, ink);
      box(x - 3, y + 13, 6, 16, "#945634");
      box(x, y + 20, 2, 2, gold);
      for (const side of [-13, 13]) {
        box(x + side - 4, y + 8, 8, 10, ink);
        box(x + side - 2, y + 10, 4, 6, "#ffcc70");
      }
    }
    if (square) {
      cottage(32, "#d88957");
      paintTree(pen, w - 48, path - 56, 2, dark);
    } else {
      paintTree(pen, 7, path - 56, 2, dark);
      paintTree(pen, w - 35, path - 38, 1.35, dark);
    }
    if (w > 490) {
      if (!square) cottage(w - 90, "#d88957");
      paintTree(pen, 65, path - 39, 1.4, dark);
      if (square) cottage(w - 96, "#c4633f");
    }
    const phase = (time + (square ? 4 : 0)) % 18;
    const f = Math.min(1, phase / 6, (18 - phase) / 6);
    const span = Math.max(34, Math.min(w * 0.27, centre - (w > 490 ? 136 : 70)));
    const dx = Math.round(span + (32 - span) * f);
    const walking = phase < 6 || phase > 12;
    const pose = walking ? Math.floor(time * 5) % 4 : 0;
    function person(x, index, east) {
      box(x - 12, path - 1, 24, 2, moss);
      pen.drawImage(personSprite(index, east ? "east" : "west", pose, false), x - 16, path - 40);
    }
    person(centre - dx, square ? 1 : 0, phase < 12);
    if (square) person(centre + dx, 4, phase >= 12);
    else {
      const x = centre + dx,
        y = path - 35 + (pose % 2) * 2;
      box(x - 2, y - 6, 3, 7, ink);
      box(x - 3, y - 8, 5, 4, gold);
      box(x - 14, y, 28, 19, teal);
      box(x - 11, y + 3, 22, 12, "#173936");
      for (const i of [-6, 4]) box(x + i, y + 6, 3, 5, "#a5f8d4");
      box(x - 8, y + 20, 16, 9, teal);
      box(x - 3, y + 22, 6, 3, "#aeedd4");
      for (const i of [-8, 4]) box(x + i, y + 29, 5, pose % 2 && i < 0 ? 3 : 6, ink);
      box(x - 14, y + 20, 5, 6, teal);
      box(x + 10, y + 20, 5, 6, teal);
    }
    if (phase > 5.8 && phase < 12.2) {
      const x = centre - 16 + Math.round(Math.min(1, (phase - 5.8) / 2.4) * 20),
        y = path - 28;
      box(x, y, 13, 17, teal);
      box(x + 2, y + 2, 9, 13, "#fff6d6");
      for (let n = 0; n < 3; n++) box(x + 3, y + 4 + n * 4, 7, 1, teal);
      if (phase > 8.5) {
        for (let i = 0; i < 3; i++) box(centre - 7 + i * 2, path - 49 + i * 2, 3, 3, teal);
        for (let i = 0; i < 6; i++) box(centre - 2 + i * 2, path - 45 - i * 2, 3, 3, teal);
      }
    }
  }
  function redraw() {
    scenes.forEach(draw);
  }
  const visible = new Set();
  function tick(now) {
    if (now - last >= 80) {
      time += Math.min(120, now - last) / 1000;
      last = now;
      visible.forEach(draw);
    }
    frame = requestAnimationFrame(tick);
  }
  function schedule() {
    cancelAnimationFrame(frame);
    const label = paused ? "Play animations" : "Pause animations";
    button.setAttribute("aria-label", label);
    button.title = label;
    button.dataset.state = paused ? "off" : "on";
    redraw();
    last = performance.now();
    if (!paused && !document.hidden && visible.size) frame = requestAnimationFrame(tick);
  }
  button.hidden = false;
  button.addEventListener("click", () => {
    paused = !paused;
    schedule();
  });
  reduced.addEventListener("change", () => {
    paused = reduced.matches;
    schedule();
  });
  document.addEventListener("visibilitychange", schedule);
  const observer = new IntersectionObserver((entries) => {
    for (const item of entries) {
      if (item.isIntersecting) visible.add(item.target);
      else visible.delete(item.target);
    }
    schedule();
  });
  const sizes = new ResizeObserver(redraw);
  scenes.forEach((canvas) => {
    observer.observe(canvas);
    sizes.observe(canvas);
  });
  new MutationObserver(redraw).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  schedule();
})();
