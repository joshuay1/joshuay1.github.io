window.startPixelGlobe = function globePreview(map, nav, markers, locations, select, initial, reduced, clamp) {
  const globe = document.createElement("canvas");
  globe.width = globe.height = 144;
  globe.setAttribute("aria-hidden", "true");
  const caption = nav.querySelector("[aria-live]");
  map.tabIndex = 0;
  map.setAttribute("role", "group");
  map.setAttribute("aria-label", "Globe. Use the arrows to change places and Space to pause or resume.");
  map.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      fly(active + (e.key === "ArrowRight" ? 1 : -1));
    } else if (e.target === map && e.key === " ") {
      e.preventDefault();
      if (!e.repeat) toggleTour();
    }
  });
  map.classList.add("orbit");
  map.querySelector("canvas").hidden = true;
  map.prepend(globe);
  const g = globe.getContext("2d");
  const frame = g.createImageData(144, 144),
    pixels = new Uint32Array(frame.data.buffer);
  const rad = Math.PI / 180,
    size = 72,
    R = 59;
  let lon = locations[initial][0],
    lat = locations[initial][1],
    active = initial,
    raf = 0,
    drag = null,
    block = false;
  const offsets = [
    [20, -5],
    [17, -11],
    [-15, -5],
    [-14, 16],
    [11, -13],
    [-14, -8],
    [-9, 15],
    [-16, -5],
    [-10, -10],
  ];
  const wrap = (x) => x - 360 * Math.floor((x + 180) / 360);
  // Orthographic projection. Precompute the visible hemisphere and sunlight.
  const sea = [0x10213d, 0x163356, 0x1b4770, 0x225982, 0x306e96],
    soil = [0x195054, 0x248074, 0x3aa889, 0x65caa0, 0x97dfab];
  function color(n) {
    return (0xff000000 | ((n & 255) << 16) | (n & 65280) | (n >> 16)) >>> 0;
  }
  const globePixels = [];
  for (let j = 0; j < 144; j++)
    for (let i = 0; i < 144; i++) {
      const x = (i + 0.5 - size) / R,
        y = (size - j - 0.5) / R,
        d = x * x + y * y,
        k = j * 144 + i;
      if (d > 1) {
        if (d < 1.045) pixels[k] = color(0x49859a);
        else if ((i * 337 + j * 761 + i * j * 3) % 493 === 1) pixels[k] = color(0x7babc0);
        continue;
      }
      const z = Math.sqrt(1 - d),
        light = -0.46 * x + 0.61 * y + 0.69 * z;
      const band = Math.min(4, Math.max(0, Math.floor(1.55 + light * 3)));
      globePixels.push({ x, y, z, k, water: color(z < 0.16 ? 0x65b9c9 : sea[band]), land: color(z < 0.16 ? 0x89d9b4 : soil[band]) });
    }
  // Natural Earth 110m land, sampled at one degree per pixel.
  const mask = atob(
    "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//gAAD//4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB//////Hf///8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf/////////////AAAAAAAAAAAAAAAAAHAAAAAAAAAAAAAAAAAAAAAAAAAAAB/////////////wAAAAX/8AAP8AAAAAAfwAAAAAAAAAAAAAAAAAAAAAAAAAOB////g////////AAAAD//wAAAAAAAAAAH/gAAAAAAAAAAAAAAAAAAAAAAAeP3vv/7////////+AAAAB//AAAAAAAAAAAAf8AAAAAAAAAAAAAAAAAAAAAA8+AL4f/g////////+AAAAAfvgAAAAAAAAAAAF+AAAAAAAAAAAAAAAAAAAAAH/3R////gP////////AAAAAHAAAAAAAf4AAAHP//AAAA8AAAAAAAAAAAAAAACP/5///8AAAf/////+AAAAAAAAAAAAf+AAAH////gAAD//gAAAAAAAAAAAAAf4+AN//+AAAP/////+AAAAAAAAAAAAeAAAAP///4AAAA/nAAAAAAAAAAAAAAf/B8///3wAAH/////8AAAAAAAAAAAB4AEAP//////H4AfAAAAAAAAAAAAAAA//+5/9//4AAD/////wAAAAAAAAAAAHwAHt////////8Af/AAAAA4AABgAAAA///8f8///AAD/////wAAAAAAAiAAAHwA//////////8///gQAADwAA//+gAOYf//1+///+AB/////4AAAAAAH/wAAB8A/v/////////////8AIDAAD///+P/////v/j///AB////+AAAAAAAf//gAAA+/////////////////P+4Af//////////H/z4f/AAf///4AAAAAAD///4eB//////////////////////AH/////////////45/wA///8AAAAAAAP////e///////////////////////4f/////////////gD/+A///wAycAAAAf//////////////////////////////////////////7g/+4Af//AB/+AAAA/+f+f///////////////////////jwf/////////////9//oAf/wAA/8AAAD/8//////////////////////////APH////////////PcB/wAP/gAAfgAAAP/3/////////////////////////+ACP////////////A///gAD/AAAAAAAB//H//////////////////////////AAf///////////wAG/5AAD/AAAAAAAD//H/////////////////////////gAA////////////wAA/4QAB+AAAAAAAB//n//////////////////////D/+AAAb/zwn///////wAA/44AAAAAAAAAAB//D//////////////////////D6IAAAAv4AA///////4AB//8AAAAAAAAA4B5/B///////////////////4AYPgAAAAAH8AAD///////AAf/8AAAAAAAAA+AP+H///////////////////gAA/wAAAAAfQAAB///////wAf/+AAAAAAAAB8AO8H///////////////////AAB/wAAAAD8AAAA////////x///gAAAAAAAD8AP4H//////////////////+AAB/AAAAAGAAAAD////////z///4AAAAAAAH/AP////////////////////+yAB/gAAAAAAAAADP///////x///+AAAAAAAPfj//////////////////////+AB+AAAAAAAAAABv///////5///+AAAAAAAPfz///////////////////////AA4AAAAAAAAAAAD///////////+AAAAAAAM/////////////////////////AA4AAAAAAAAAAAH///////////MAAAAAAAA////////////////////////7AAAAAAAAAAAAAAH//////////+fgAAAAAAAj///////////////////////7AAAAAAAAAAAAAAA//////////w/wAAAAAAAf///////////////////////+gAAAAAAAAAAAAAAf/////////x/wAAAAAAAf////////7//////////////yAAAAAAAAAAAAAAAf/////////9DgAAAAAAAD////////g//////////////nAAAAAAAAAAAAAAAP//////////gAAAAAAAAD/////P/+A/////////////+GAAAAAAAAAAAAAAAP/////////4AAAAAAAAAD/////Hf8D/////////////8HQAAAAAAAAAAAAAAf////////5gAAAAAAAAP//3z/+AH+D/////////////8PwAAAAAAAAAAAAAAf////////wAAAAAAAAAH/4P5/8HB+A////////////+wfgAAAAAAAAAAAAAAf////////4AAAAAAAAAP/8M+f//n/Af///////////8AdAAAAAAAAAAAAAAAf////////gAAAAAAAAAH/gMP/////gf///////////8AcAAAAAAAAAAAAAAAP///////8AAAAAAAAAAP/AMH/P///g///////////fwAMAAAAAAAAAAAAAAAP///////8AAAAAAAAAAP/gI/Pv///A//////////+T4AYAAAAAAAAAAAAAAAH///////4AAAAAAAAAAH/A3+Hn///g///////////78C4AAAAAAAAAAAAAAAD///////4AAAAAAAAAAH8//MHH///w///////////48D4AAAAAAAAAAAAAAAB///////4AAAAAAAAAAB//+AB4P//////////////A8/4AAAAAAAAAAAAAAAB///////wAAAAAAAAAAB//+AAgP//////////////g7/gAAAAAAAAAAAAAAAAf//////AAAAAAAAAAAH///AAAB//////////////gH8AAAAAAAAAAAAAAAAAP/////8AAAAAAAAAAAP///8PAD//////////////wHwAAAAAAAAAAAAAAAAAH/////4AAAAAAAAAAAP///+f/7//////////////wDAAAAAAAAAAAAAAAAAAH/////4AAAAAAAAAAAP/////////////////////wAAAAAAAAAAAAAAAAAAAD////i8AAAAAAAAAAAf/////////////////////4AAAAAAAAAAAAAAAAAAAB///gAcAAAAAAAAAAB//////////v///////////wAAAAAAAAAAAAAAAAAAAD//+AAcgAAAAAAAAAD//////////3///////////gAAAAAAAAAAAAAAAAAAAA7/+AAdwAAAAAAAAAH///////+//9///////////AAAAAAAAAAAAAAAAAAAAAf/+AANgAAAAAAAAAH///////+//8f//////////QAAAAAAAAAAAAAAAAAAAAc/+AABgAAAAAAAAAP///////+f//4Af///////+wAAAAAAAAAAAAAAAAAAAAGf+AAcgAAAAAAAAAf////////P//+Af///////8wAAAAAAAAAAAAIAAAAAAAGf+AB/gAAAAAAAAAf////////n///AH///////wwAAAAAAAAAAAAPAAAAAAAAP+A9H4AAAAAAAAA/////////3///AD///v//8AgAAAAAAAAAAAABgAAAAAAAP+B8B8AAAAAAAAA/////////n//+AD//8P/+YAAAAAAAAAAAAAABwAAAAAAAP/B4A/4AAAAAAAAf////////z//8AA//wH/88AAAAAAAAAAAAAAAgAAAAAAAD//4B3/gAAAAAAAf////////x//8AAf/AD/+4A4AAAAAAAAAAAAAAAAAAAAAB//wAwjgAAAAAAAf////////5//4AAf/AD/+AA4AAAAAAAAAAAAAAAAAAAAAAP/0AAAAAAAAAAAf////////4//gAAf+AD//gB4AAAAAAAAAAAAAAAAAAAAAADP/gAAAAAAAAAAf////////8/+AAAf4ADf/gBwAAAAAAAAAAAAAAAAAAAAAAAH/gAAAAAAAAAA///////////wAAAP4AAf/gA4AAAAAAAAAAAAAAAAAAAAAAAD/gAAAAAAAAAAf//////////gAAAP4AAP/wA8AAAAAAAAAAAAAAAAAAAAAAAAPgAoAAAAAAAAf/////////8MAAAPwAAP/wAzAAAAAAAAAAAAAAAAAAAAAAAAHgH8AAAAAAAAf/////////x8AAAHwAAMfwBfAAAAAAAAAAAAAAAAAAAAAAAADgP//AAAAAAAH//////////8AAADwAAMfADfAAAAAAAAAAAAAAAAAAAAAAAAD/f//AAAAAAAH//////////4AAAD4AAMOAGNgAAAAAAAAAAAAAAAAAAAAAAAA////gAAAAAAD//////////4AAAD8AAOEAEPgAAAAAAAAAAAAAAAAAAAAAAAAN///wAAAAAAB//////////wAAABcAAOAAAfgAAAAAAAAAAAAAAAAAAAAAAAAA///6AAAAAAA//////////wAAAAcAAHgAMPgAAAAAAAAAAAAAAAAAAAAAAAAA////wAAAAAAP/x///////gAAAAIABzgAfBAAAAAAAAAAAAAAAAAAAAAAAAAA////4AAAAAAPuB///////AAAAAAAB7wA+AAAAAAAAAAAAAAAAAAAAAAAAAAA////4AAAAAAAAAP/////+AAAAAAAA/wD8AAAAAAAAAAAAAAAAAAAAAAAAAAB////4AAAAAAAAAH/////+AAAAAAAAfwX+AQAAAAAAAAAAAAAAAAAAAAAAAAB////+AAAAAAAAAH/////4AAAAAAAAP4f8xYAAAAAAAAAAAAAAAAAAAAAAAAH////8AAAAAAAAAH/////wAAAAAAAAHw//+YAAAAAAAAAAAAAAAAAAAAAAAAH/////wAAAAAAAAP/////gAAAAAAAADwf98bwAAAAAAAAAAAAAAAAAAAAAAAH/////8AAAAAAAAP/////AAAAAAAAAD4f58D5gAAAAAAAAAAAAAAAAAAAAAAH//////4AAAAAAAH////+AAAAAAAAAD8P7wN78AwAAAAAAAAAAAAAAAAAAAAH//////8AAAAAAAB////+AAAAAAAAAA+H55+//gcAAAAAAAAAAAAAAAAAAAAP//////+AAAAAAAB////8AAAAAAAAAA8Ap8A3/wcAAAAAAAAAAAAAAAAAAAAH///////gAAAAAAB////4AAAAAAAAAAfABsAJ/zzAAAAAAAAAAAAAAAAAAAAP///////wAAAAAAA////8AAAAAAAAAAH+AAAI//hgAAAAAAAAAAAAAAAAAAAD///////wAAAAAAA////8AAAAAAAAAAD/gAAA/8A4AAAAAAAAAAAAAAAAAAAD///////gAAAAAAA////8AAAAAAAAAAAP37wB/OAGAAAAAAAAAAAAAAAAAAAB///////gAAAAAAA////8AAAAAAAAAAAAPnAAGHgHAAAAAAAAAAAAAAAAAAAB///////AAAAAAAAf///+AAAAAAAAAAAAAmAACHgBgAAAAAAAAAAAAAAAAAAA//////+AAAAAAAAf///+AAAAAAAAAAAAAAB+HAAAAAAAAAAAAAAAAAAAAAAA//////+AAAAAAAAf///+AwAAAAAAAAAAAAD+HAAAAAAAAAAAAAAAAAAAAAAAf/////8AAAAAAAA////+B4AAAAAAAAAAAA3+HAAAAAAAAAAAAAAAAAAAAAAAf/////8AAAAAAAA////+B4AAAAAAAAAAAB/8HwAADAAAAAAAAAAAAAAAAAAAP/////8AAAAAAAB////+H4AAAAAAAAAAAD//HwAADAAgAAAAAAAAAAAAAAAAD/////4AAAAAAAB////+P4AAAAAAAAAAAH//nwAABADAAAAAAAAAAAAAAAAAA/////4AAAAAAAB////4fwAAAAAAAAAAAP///4AAAAGAAAAAAAAAAAAAAAAAAf////4AAAAAAAB////gPwAAAAAAAAAAAf///4AAAAGAAAAAAAAAAAAAAAAAAf////4AAAAAAAA////APwAAAAAAAAAAB////+AAAAAAAAAAAAAAAAAAAAAAAf////wAAAAAAAAf//+AfgAAAAAAAAAAP////+AAMAAAAAAAAAAAAAAAAAAAAf////wAAAAAAAAf///AfAAAAAAAAAAA//////AAOAAAAAAAAAAAAAAAAAAAAf////gAAAAAAAAP///AfAAAAAAAAAAB//////gADAAAAAAAAAAAAAAAAAAAAf///8AAAAAAAAAP///AfAAAAAAAAAAB//////gAAAAAAAAAAAAAAAAAAAAAAf///wAAAAAAAAAP///AfAAAAAAAAAAB//////4AAAAAAAAAAAAAAAAAAAAAAf///AAAAAAAAAAP//8AOAAAAAAAAAAB//////4AAAAAAAAAAAAAAAAAAAAAAf///AAAAAAAAAAP//4AAAAAAAAAAAAB//////8AAAAAAAAAAAAAAAAAAAAAAf///AAAAAAAAAAH//4AAAAAAAAAAAAA//////8AAAAAAAAAAAAAAAAAAAAAA////AAAAAAAAAAD//4AAAAAAAAAAAAA//////8AAAAAAAAAAAAAAAAAAAAAA///+AAAAAAAAAAB//wAAAAAAAAAAAAAf/////8AAAAAAAAAAAAAAAAAAAAAA///8AAAAAAAAAAB//gAAAAAAAAAAAAA//////8AAAAAAAAAAAAAAAAAAAAAA///4AAAAAAAAAAA//gAAAAAAAAAAAAAf/////4AAAAAAAAAAAAAAAAAAAAAA///wAAAAAAAAAAB/+AAAAAAAAAAAAAAf/w///4AAAAAAAAAAAAAAAAAAAAAA///wAAAAAAAAAAA/8AAAAAAAAAAAAAAf+AP//wAAAAAAAAAAAAAAAAAAAAAA///gAAAAAAAAAAA8AAAAAAAAAAAAAAAfIAH//wAADAAAAAAAAAAAAAAAAAAB//4AAAAAAAAAAAAAAAAAAAAAAAAAAAAOAAD//gAABgAAAAAAAAAAAAAAAAAB//8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf/gAABwAAAAAAAAAAAAAAAAAD//4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf/AAAA+AAAAAAAAAAAAAAAAAD//4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAAA+AAAAAAAAAAAAAAAAAD/8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAB8AAAAAAAAAAAAAAAAAD/8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA2AAADYAAAAAAAAAAAAAAAAAH/sAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+AAAH4AAAAAAAAAAAAAAAAAH/4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAeAAAHAAAAAAAAAAAAAAAAAAH/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAA/AAAAAAAAAAAAAAAAAAH/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8AAAAAAAAAAAAAAAAAAH/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4AAAAAAAAAAAAAAAAAAP+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADwAAAAAAAAAAAAAAAAAAP/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/gAAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP+AAAAAAAAAAAAAAAAAAAAAAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8D4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH8BgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8AAAAAAAAAAAAAAAAAAB4AAAAAAA4BAAAEAAAAAAAAAAAAAAAAAAAAAAAAAD8AAAAAAAAAAAAAAAAAAP8AAAAGAD//8f///wAAAAAAAAAAAAAAAAAAAAAAADwAAAAAAAAAAAAAAAAAH//34AP//////////4AAAAAAAAAAAAAAAAAAAAAAAT4AAAAAAAAAAAAAAAGD////8A/////////////AAAAAAAAAAAAAAAAAAAAAA/8AAAAAAAAAAAQRwA//////8f/////////////8AAAAAAAAAAAAAAAAAAAAA/+AAAAAAAABAH//////////8f///////////////gAAAAAAAAAAAAAB9AAAP/+AAAAAAAA/////////////5////////////////8AAAAAAAAAAAAAD/AgAH/+AAAAAAAH//////////////////////////////8AAAAAAAAAD3wgD///////AAAAAAAf//////////////////////////////wAAAAAAAB/////H//////+AAAAAAAf//////////////////////////////AAAAAAAH/////////////wAAAAAAP//////////////////////////////4AAAAAGAf////////////8AAAAAAf///////////////////////////////wAAAAAH/////////////+AAAAQAP////////////////////////////////4AAAAD3/////////////8AAAD+A/////////////////////////////////+AAAAB4/////////////wADAP+A/////////////////////////////////wAAAAAAAP////////////h/h/+Af///////////////////////////////+AAAAAAB///////////////5AH9//////////////////////////////////AAAAAAAP////////////////////////////////////////////////////8AAACAAP/////////////////////////////////////////////////////wA//8AB///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////"
  );
  const places = locations.map(([lng, phi], i) => ({ i, lng, c: Math.cos(phi * rad), s: Math.sin(phi * rad) }));
  function draw() {
    const c = Math.cos(lat * rad),
      s = Math.sin(lat * rad);
    for (const p of globePixels) {
      const a = Math.atan2(p.x, p.z * c - p.y * s) / rad;
      const b = Math.asin(p.y * c + p.z * s) / rad;
      const index = Math.floor(90 - b) * 360 + Math.floor(wrap(lon + a) + 180);
      const shift = index % 8;
      pixels[p.k] = mask.charCodeAt(index >> 3) & (128 >> shift) ? p.land : p.water;
    }
    g.putImageData(frame, 0, 0);
    const visible = [];
    const scale = 144 / map.clientWidth,
      dist = Math.max(17, 46 * scale);
    let near = -1,
      best = -2;
    for (const { i, lng, c: cc, s: ss } of places) {
      const t = (lng - lon) * rad,
        depth = cc * Math.cos(t) * c + ss * s;
      const button = markers[i];
      button.hidden = depth <= 0.16;

      if (depth > best) {
        near = i;
        best = depth;
      }
      if (button.hidden) continue;
      const x = size + R * cc * Math.sin(t),
        y = size - R * (ss * c - cc * Math.cos(t) * s);
      visible.push({ i, x, y, u: x + offsets[i][0], v: y + offsets[i][1] });
    }
    // Keep nearby agents apart, using short tethers to preserve actual geography.
    for (let n = 0; n < 16; n++) {
      for (const [j, a] of visible.entries()) {
        for (let k = j + 1; k < visible.length; k++) {
          const b = visible[k],
            dx = a.u - b.u,
            dy = a.v - b.v;
          if (Math.abs(dx) >= dist || Math.abs(dy) >= dist) continue;
          const key = Math.abs(dx) > Math.abs(dy) ? "u" : "v";
          const delta = a[key] - b[key],
            step = (dist - Math.abs(delta)) * 0.51 * (delta < 0 ? -1 : 1);
          a[key] += step;
          b[key] -= step;
        }
        const margin = 23 * scale;
        a.u = Math.max(margin, Math.min(144 - margin, a.u));
        a.v = Math.max(margin, Math.min(144 - margin, a.v));
      }
    }
    for (const { i, x, y, u, v } of visible) {
      const button = markers[i];
      button.style.left = u / 1.44 + "%";
      button.style.top = v / 1.44 + "%";
      g.fillStyle = "#09223b";
      g.fillRect(Math.round(x) - 2, Math.round(y) - 2, 5, 5);
      g.fillStyle = locations[i][4];
      const steps = Math.ceil(Math.hypot(u - x, v - y));
      for (let k = 0; k < steps; k++) g.fillRect(Math.round(x + ((u - x) * k) / steps), Math.round(y + ((v - y) * k) / steps), 1, 1);
      g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3);
    }
    return near;
  }
  // Spread nearby camera centres a little. The pins stay on their real coordinates.
  const east = [...places].sort((a, b) => a.lng - b.lng);
  const route = east.map(({ i, lng }, j) => {
    const before = wrap(lng - east[(j + east.length - 1) % east.length].lng);
    const after = wrap(east[(j + 1) % east.length].lng - lng);
    return { i, center: lng + Math.max(-9, Math.min(9, (after - before) / 8)) };
  });
  let visible = false,
    paused = false,
    keyboard = false,
    flight = null,
    speed = 0,
    last = 0,
    resumeAt = 0,
    timer = 0;

  function change(i) {
    if (i === active) return;
    active = i;
    select(i);
  }
  function move(i, center, auto) {
    const dx = wrap(center - lon),
      dy = locations[i][1] - lat;
    const duration = auto ? 3400 + Math.hypot(dx, dy) * 13 : Math.min(970, 320 + Math.abs(dx) * 4.2);
    flight = { i, auto, dx, dy, from: lon, base: lat, duration, time: 0 };
  }
  function schedule() {
    cancelAnimationFrame(raf);
    clearTimeout(timer);
    last = 0;
    if (!visible || document.hidden || reduced.matches || drag) return;
    if (!speed && (!flight || flight.auto)) {
      if (paused || keyboard) return;
      const delay = resumeAt - performance.now();
      if (delay > 0) {
        timer = setTimeout(schedule, delay);
        return;
      }
      caption.setAttribute("aria-live", "off");
    }
    raf = requestAnimationFrame(tick);
  }
  function tick(now) {
    const dt = last ? Math.min(64, now - last) : 0;
    // The projection is computed per pixel. Limit automatic rotation to about 30 fps.
    if (last && dt < 32 && flight && flight.auto) {
      raf = requestAnimationFrame(tick);
      return;
    }
    last = now;
    if (speed) {
      lon += dt * speed;
      speed *= Math.exp(-dt / 205);
      follow();
      if (Math.abs(speed) < 0.012) {
        speed = 0;
        schedule();
        return;
      }
    } else {
      if (!flight) {
        const next = route[(route.findIndex((stop) => stop.i === active) + 1) % route.length];
        move(next.i, next.center, true);
      }
      const f = flight;
      f.time += dt;
      const t = clamp(f.time / f.duration);
      // Ease through the crossing and keep turning slowly as each place comes into view.
      const u = f.auto ? clamp((t - 0.2) / 0.6) : t;
      const ease = u * u * (3 - 2 * u);
      const drift = f.auto ? Math.max(-10, Math.min(10, f.dx)) : 0;
      lon = wrap(f.from + drift * t + (f.dx - drift) * ease);
      lat = f.base + f.dy * ease;
      if (t >= 0.5) change(f.i);
      draw();
      if (t === 1) {
        flight = null;
        if (!f.auto) {
          schedule();
          return;
        }
      }
    }
    raf = requestAnimationFrame(tick);
  }
  function interrupt() {
    cancelAnimationFrame(raf);
    clearTimeout(timer);
    flight = null;
    speed = 0;
    caption.setAttribute("aria-live", "polite");
  }
  function fly(index) {
    interrupt();
    const i = (index + locations.length) % locations.length;
    change(i);
    resumeAt = performance.now() + 6500;
    if (reduced.matches) {
      [lon, lat] = locations[i];
      draw();
    } else {
      move(i, locations[i][0], false);
      schedule();
    }
  }
  function toggleTour() {
    if (reduced.matches) return;
    paused = !paused && !keyboard;
    keyboard = false;
    resumeAt = 0;
    schedule();
  }
  map.addEventListener("pointerdown", (e) => {
    if (drag || e.button !== 0) return;
    interrupt();
    block = false;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, l: lon, b: lat, time: e.timeStamp, speed: 0 };
  });
  map.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (!block && Math.hypot(dx, dy) < 5) return;
    if (!block) {
      map.setPointerCapture(e.pointerId);
      block = true;
    }
    const factor = 185 / map.clientWidth;
    const next = drag.l - dx * factor;
    drag.speed = 0.5 * drag.speed + (0.5 * (next - lon)) / Math.max(8, e.timeStamp - drag.time);
    drag.time = e.timeStamp;
    lon = next;
    lat = Math.max(-72, Math.min(72, drag.b + dy * factor));
    follow();
  });
  function follow() {
    const nearest = draw();
    if (nearest !== active) change(nearest);
  }
  function finish(e) {
    if (!drag || drag.id !== e.pointerId) return;
    if (block && !reduced.matches && e.timeStamp - drag.time <= 85) speed = Math.max(-0.55, Math.min(0.55, drag.speed));
    drag = null;
    resumeAt = performance.now() + 6500;
    schedule();
  }
  window.addEventListener("pointerup", finish);
  window.addEventListener("pointercancel", finish);
  map.addEventListener("click", (e) => {
    if (!block && !e.target.closest("button")) toggleTour();
  });
  markers.forEach((b, i) =>
    b.addEventListener("click", (e) => {
      if (!block || !e.detail) fly(i);
    })
  );
  nav.querySelectorAll("button").forEach((b, i) => b.addEventListener("click", () => fly(active + (i ? 1 : -1))));
  const atlas = map.parentElement;
  atlas.addEventListener("focusin", (e) => {
    keyboard = e.target.matches(":focus-visible");
    schedule();
  });
  atlas.addEventListener("focusout", (e) => {
    if (!atlas.contains(e.relatedTarget)) {
      keyboard = false;
      schedule();
    }
  });
  document.addEventListener("visibilitychange", schedule);
  reduced.addEventListener("change", () => {
    interrupt();
    if (reduced.matches) {
      [lon, lat] = locations[active];
      draw();
    }
    schedule();
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(map);
  new ResizeObserver(draw).observe(map);
  draw();
};
