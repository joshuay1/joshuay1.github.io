(function () {
  "use strict";
  const root = document.getElementById("belief-explorer");
  if (!root || !window.BeliefEngineDemo) return;
  const model = window.BeliefEngineDemo;
  const $ = (selector) => root.querySelector(selector);
  const stanceValue = (value) => `${value < -0.0005 ? "−" : value > 0.0005 ? "+" : ""}${Math.abs(value).toFixed(3)}`;
  // Display-only descriptions; the underlying stance remains continuous.
  const stanceLabel = (value) => {
    const magnitude = Math.abs(value);
    if (magnitude < 0.1) return "Near neutral";
    const direction = value < 0 ? "disagree" : "agree";
    if (magnitude < 0.3) return `Slightly ${direction}`;
    if (magnitude < 0.6) return value < 0 ? "Disagree" : "Agree";
    return `Strongly ${direction}`;
  };
  // Display-only conversational cues. The inspector retains the scored fixtures;
  // these short replies are not themselves evaluated as evidence.
  const dialogue = [
    "Here’s how I see it…",
    "I see your point, but…",
    "What about this?",
    "I agree, but…",
    "There’s another angle…",
    "Let me think about that…",
    "Does that make sense?",
    "I see what you mean…",
  ];
  const defaults = [
    { worldview: "support", uptake: 0.8, anchoring: 1 },
    { worldview: "oppose", uptake: 0.8, anchoring: 1 },
  ];
  const temperamentIcons = {
    open: '<path fill="#e3b64f" d="M6 3h6v2h2v6h-2v3H6v-3H4V5h2z"/><path fill="#fff1a4" d="M7 5h4v5H7z"/><path fill="#376654" d="M6 14h6v2H6zM7 16h4v2H7zM8 0h2v2H8zM0 7h2v2H0zM16 7h2v2h-2zM2 2h2v2H2zM14 2h2v2h-2z"/>',
    stubborn:
      '<path fill="#a56b48" d="M1 4h7v4H1zM10 4h7v4h-7zM0 10h4v4H0zM6 10h6v4H6zM14 10h4v4h-4z"/><path fill="#d3a67d" d="M1 4h7v1H1zM10 4h7v1h-7zM0 10h4v1H0zM6 10h6v1H6zM14 10h4v1h-4z"/>',
    tuning: '<path fill="currentColor" d="M8 1h2v5h5v2h-5v5H8V8H3V6h5zM14 12h2v2h2v2h-2v2h-2v-2h-2v-2h2z"/>',
    custom: '<path fill="currentColor" d="M2 2h2v14H2zM8 2h2v14H8zM14 2h2v14h-2zM0 5h6v4H0zM6 10h6v4H6zM12 3h6v4h-6z"/>',
  };

  function showTemperament(index, kind) {
    const badge = $(`[data-be-temperament="${index}"]`);
    if (badge.dataset.mindset === kind) return;
    const label = { open: "Open to evidence", stubborn: "Stubborn", tuning: "Tuning…", custom: "Your settings" }[kind];
    badge.dataset.mindset = kind;
    badge.innerHTML = `<svg viewBox="0 0 18 18" aria-hidden="true" focusable="false" shape-rendering="crispEdges">${temperamentIcons[kind]}</svg><span>${label}</span>`;
  }
  let histories = [];
  let selectedStep = 0;
  let playing = false;
  let playbackTimer;
  let userPaused = false;
  let figureVisible = false;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const turnDuration = 750;
  const loopPause = 1600;
  const tuningDuration = 1000;
  // Both agents start with strong opposing priors; the scenes swap evidence uptake.
  // Two 8.6-second scenes: tune, replay eight turns, hold, then swap roles.
  const presets = [
    [
      { anchoring: 1, uptake: 1 },
      { anchoring: 1, uptake: 0.1 },
    ],
    [
      { anchoring: 1, uptake: 0.1 },
      { anchoring: 1, uptake: 1 },
    ],
  ];
  let automatic = true;
  let presetIndex = 0;
  let tuning = null;

  function pause() {
    clearTimeout(playbackTimer);
    playing = false;
    playbackStatus();
  }

  function playbackStatus() {
    root.classList.toggle("is-playing", playing);
    $("[data-be-play]").textContent = playing ? "Pause illustration" : "Play illustration";
    $("[data-be-auto]").hidden = automatic;
    root.classList.toggle("is-tuning", Boolean(tuning) && automatic);
  }

  function resumeWhenVisible() {
    if (
      figureVisible &&
      !document.hidden &&
      !userPaused &&
      !reducedMotion.matches &&
      !root.querySelector("[data-be-settings][open], [data-be-memory][open]")
    )
      play();
  }

  function advanceTurn() {
    if (!playing) return;
    if (selectedStep === model.sequence.length && automatic) {
      presetIndex = (presetIndex + 1) % presets.length;
      startTuning();
      return;
    }
    selectedStep = selectedStep === model.sequence.length ? 0 : selectedStep + 1;
    render(false);
    playbackTimer = setTimeout(advanceTurn, selectedStep === model.sequence.length ? loopPause : turnDuration);
  }

  function play() {
    if (playing) return;
    clearTimeout(playbackTimer);
    playing = true;
    if (automatic && tuning) {
      startTuning();
      return;
    }
    render(false);
    playbackTimer = setTimeout(advanceTurn, selectedStep === model.sequence.length ? loopPause : turnDuration);
  }

  function startTuning() {
    tuning = { from: profiles(), started: performance.now() };
    tuneFrame();
  }

  function tuneFrame() {
    if (!playing || !automatic || !tuning) return;
    const progress = Math.min(1, (performance.now() - tuning.started) / tuningDuration);
    const eased = progress * progress * (3 - 2 * progress);
    presets[presetIndex].forEach((profile, index) => {
      ["anchoring", "uptake"].forEach((parameter) => {
        const start = tuning.from[index][parameter];
        $(`#be-${parameter}-${index}`).value = (start + (profile[parameter] - start) * eased).toFixed(2);
      });
    });
    // Recompute with the real update rule as the knobs turn, including the full
    // previous trajectory during transitions. Then replay from the new prior.
    if (progress === 1) {
      tuning = null;
      selectedStep = 0;
    }
    render();
    playbackTimer = setTimeout(progress === 1 ? advanceTurn : tuneFrame, progress === 1 ? turnDuration : 50);
  }

  function takeManualControl() {
    automatic = false;
    tuning = null;
    pause();
  }

  function startAutomaticDemo() {
    pause();
    automatic = true;
    userPaused = false;
    presetIndex = 0;
    selectedStep = 0;
    tuning = {};
    controls();
    render();
    resumeWhenVisible();
  }

  function controls() {
    defaults.forEach((profile, index) => {
      const letter = index ? "B" : "A";
      $(`[data-be-parameters="${index}"]`).innerHTML = [
        ["anchoring", "Prior anchoring", "How much initial arguments contribute", "Prior anchoring", "Flexible", "Anchored"],
        ["uptake", "Evidence uptake", "How much later arguments contribute", "Evidence uptake", "Less open", "More open"],
      ]
        .map(
          ([parameter, label, help, shortLabel, low, high]) => `<div class="be-parameter">
        <label for="be-${parameter}-${index}" title="${label}: ${help}">${shortLabel
          .split(" ")
          .map((word) => `<span>${word}</span>`)
          .join(" ")}</label>
        <div class="be-dial">
          <svg viewBox="0 0 56 56" aria-hidden="true" focusable="false" shape-rendering="crispEdges">
            ${Array.from({ length: 11 }, (_, tick) => {
              const angle = ((-135 + tick * 27) * Math.PI) / 180;
              return `<rect data-be-notch="${tick}" x="${Math.round(27 + 24 * Math.sin(angle))}" y="${Math.round(
                27 - 24 * Math.cos(angle)
              )}" width="3" height="3"/>`;
            }).join("")}
            <path fill="#bbc9c0" d="M19 12h18v4h7v7h4v16h-4v6h-7v4H19v-4h-7v-6H8V23h4v-7h7z"/>
            <path fill="#29433d" d="M18 9h20v4h6v7h4v16h-4v7h-6v4H18v-4h-6v-7H8V20h4v-7h6z"/>
            <path fill="#f5f2dc" d="M20 12h16v4h6v6h3v12h-3v6h-6v4H20v-4h-6v-6h-3V22h3v-6h6z"/>
            <path fill="#ddd9bf" d="M20 37h16v-4h6v-9h3v10h-3v6h-6v4H20v-4h-6v-6h6z"/>
            <g data-be-needle><path fill="currentColor" d="M26 14h4v14h-4z"/></g>
            <path fill="currentColor" d="M25 25h6v6h-6z"/>
          </svg>
          <input id="be-${parameter}-${index}" data-${parameter} type="range" min="0" max="1" step="0.05" value="${
            profile[parameter]
          }" aria-label="Agent ${letter}: ${label}" aria-describedby="be-${parameter}-${index}-hints be-dial-help" title="Drag up or right to increase; use arrow keys for fine adjustments.">
        </div>
        <output for="be-${parameter}-${index}">${profile[parameter].toFixed(2)}</output>
        <div class="be-range-hints" id="be-${parameter}-${index}-hints"><span>${label}</span><span>${low} → ${high}</span></div>
      </div>`
        )
        .join("");
    });
    $("[data-be-controls]").innerHTML = defaults
      .map((profile, index) => {
        const letter = index ? "B" : "A";
        return `<fieldset class="be-agent-${letter.toLowerCase()}" data-agent="${index}">
        <legend>Agent ${letter}</legend>
        <div class="be-worldviews" role="group" aria-label="Agent ${letter}: starting view">
          ${[
            ["support", "Agree"],
            ["oppose", "Disagree"],
            ["mixed", "Mixed"],
            ["empty", "No prior"],
          ]
            .map(
              ([value, label]) => `<label class="be-worldview-choice">
              <input type="radio" name="be-worldview-${index}" data-worldview value="${value}" ${profile.worldview === value ? "checked" : ""}>
              <span>${label}</span></label>`
            )
            .join("")}
        </div>
        <span class="be-custom-view" data-be-custom hidden>Custom starting view</span>
        <details class="be-seed-details"><summary>Edit arguments</summary>
          ${model.seeds
            .map(
              (item, seedIndex) => `<div class="be-seed" role="group" aria-label="Argument ${item.id}">
            <label><input type="checkbox" data-seed="${seedIndex}" ${
              item.polarity > 0 === (profile.worldview === "support") ? "checked" : ""
            }><span>${item.claim}</span></label>
            <div class="be-strength-control"><label for="be-strength-${index}-${seedIndex}">Strength</label>
              <button type="button" data-be-strength-step="-1" aria-label="Agent ${letter}: decrease argument ${item.id} strength">−</button>
              <input id="be-strength-${index}-${seedIndex}" data-strength="${seedIndex}" aria-label="Agent ${letter}, seed ${
                item.id
              } strength" type="number" min="0" max="1" step="0.01" value="${item.strength.toFixed(2)}">
              <button type="button" data-be-strength-step="1" aria-label="Agent ${letter}: increase argument ${item.id} strength">+</button></div>
          </div>`
            )
            .join("")}
        </details>
      </fieldset>`;
      })
      .join("");
  }

  function markCustomView(fieldset) {
    fieldset.querySelectorAll("[data-worldview]").forEach((choice) => {
      choice.checked = false;
    });
    fieldset.querySelector("[data-be-custom]").hidden = false;
  }

  function profiles() {
    return Array.from(root.querySelectorAll("[data-agent]")).map((fieldset, index) => ({
      uptake: Number($(`#be-uptake-${index}`).value),
      anchoring: Number($(`#be-anchoring-${index}`).value),
      seeds: model.seeds
        .filter((_, index) => fieldset.querySelector(`[data-seed="${index}"]`).checked)
        .map((item) => ({ ...item, strength: Number(fieldset.querySelector(`[data-strength="${model.seeds.indexOf(item)}"]`).value) })),
    }));
  }

  function chart() {
    const availableWidth = $("[data-be-chart]").getBoundingClientRect().width;
    const compact = availableWidth < 576;
    const width = compact ? Math.max(280, availableWidth) : 720;
    const left = 96;
    const right = compact ? width - 20 : 648;
    const x = (step) => left + (step * (right - left)) / 8;
    const y = (stance) => 142 - stance * 108;
    $("[data-be-chart]").setAttribute("viewBox", `0 0 ${width} 320`);
    let markup = `<title id="be-chart-title">Stance after each conversation turn</title>
      <desc id="be-chart-description">Agent A uses a solid teal line; Agent B uses a dashed rust line. Select a turn below to inspect belief updates. Inspecting turn ${selectedStep}.</desc>`;
    [-1, 0, 1].forEach((tick) => {
      markup += `<line x1="${left}" x2="${right}" y1="${y(tick)}" y2="${y(tick)}" class="be-grid ${tick === 0 ? "be-zero" : ""}"/>
        <text x="${left - 11}" y="${y(tick) + 5}" text-anchor="end">${tick > 0 ? "Agree +1" : tick < 0 ? "Disagree −1" : "Neutral 0"}</text>`;
    });
    markup += `<text x="${left}" y="19">Stance</text>
      <text x="${(left + right) / 2}" y="310" text-anchor="middle">Turn</text>`;
    for (let step = 0; step <= model.sequence.length; step++) markup += `<text x="${x(step)}" y="278" text-anchor="middle">${step}</text>`;
    histories.forEach((history, index) => {
      const agent = index ? "b" : "a";
      const revealed = history.slice(0, selectedStep + 1);
      markup += `<polyline class="be-line be-line-${agent}" points="${revealed.map((state, step) => `${x(step)},${y(state.stance)}`).join(" ")}"/>`;
      markup += `<text class="be-start-label be-start-label-${agent}" x="${x(0) + 10}" y="${
        y(history[0].stance) + (index ? 22 : -14)
      }">Agent ${agent.toUpperCase()}</text>`;
      revealed.forEach((state, step) => {
        const size = step === selectedStep ? 12 : 6;
        markup += `<rect class="be-point be-point-${agent}" x="${x(step) - size / 2}" y="${
          y(state.stance) - size / 2
        }" width="${size}" height="${size}"><title>Agent ${agent.toUpperCase()}, turn ${step}: ${stanceLabel(state.stance)} (${stanceValue(
          state.stance
        )})</title></rect>`;
      });
    });
    $("[data-be-chart]").innerHTML = markup;
  }

  function eventText(state) {
    const event = state.event;
    if (event.action === "seeded") return "Starting view.";
    if (event.action === "spoke") return "Speaking; belief unchanged.";
    if (event.action === "replaced") return `${event.incoming} replaces the weaker ${event.nearest}.`;
    if (event.action === "archived") return `${event.incoming} is a weaker repeat; belief unchanged.`;
    return `${event.incoming} adds a new argument.`;
  }

  function records(items) {
    if (!items.length) return '<p class="be-note">None yet.</p>';
    return `<ul class="be-records">${items
      .map(
        (item) => `<li>
      <p>${item.claim}</p>
      <span class="be-note">${item.id} · ${item.polarity > 0 ? "For" : "Against"} · Strength ${item.strength.toFixed(2)}${
        item.archivedBy ? ` · Replaced by ${item.archivedBy}` : ""
      }</span>
    </li>`
      )
      .join("")}</ul>`;
  }

  function inspect() {
    $("#be-step").value = selectedStep;
    $("#be-step-value").value = `Turn ${selectedStep} of 8`;
    $("#be-step").setAttribute("aria-valuetext", selectedStep ? `After turn ${selectedStep} of 8` : "Initial seeds, before the conversation");
    const current = selectedStep ? model.sequence[selectedStep - 1] : null;
    [0, 1].forEach((index) => {
      const lastLine = model.sequence
        .slice(0, selectedStep)
        .filter((item) => item.speaker === index)
        .at(-1);
      const speaking = current && current.speaker === index;
      $(`[data-be-speaker-profile="${index}"]`).classList.toggle("is-speaking", Boolean(speaking));
      $(`[data-be-speech="${index}"]`).textContent = lastLine ? dialogue[model.sequence.indexOf(lastLine)] : "…";
    });
    // Preserve disclosure state while updating their contents, including keyboard focus.
    if (!$("[data-be-inspectors]").children.length) {
      $("[data-be-inspectors]").innerHTML = ["A", "B"]
        .map(
          (agent) => `<section class="be-inspector" data-memory="${agent}">
        <h3 class="be-agent-${agent.toLowerCase()}">Agent ${agent}</h3>
        <p data-update-values></p><p class="be-note" data-event></p>
        <details><summary data-active-title>Active arguments</summary><div data-active-records></div></details>
        <details><summary data-archived-title>Archived arguments</summary><div data-archived-records></div></details>
      </section>`
        )
        .join("");
    }
    histories.forEach((history, index) => {
      const state = history[selectedStep];
      const meter = $(`[data-be-live="${index}"]`);
      const previousStance = meter.getAttribute("aria-valuenow");
      const stance = Math.max(-1, Math.min(1, state.stance));
      meter.setAttribute("aria-valuenow", stance);
      meter.setAttribute("aria-valuetext", `${stanceLabel(stance)} (${stanceValue(stance)})`);
      meter.dataset.stance = Math.abs(stance) < 0.0005 ? "neutral" : stance > 0 ? "agree" : "disagree";
      meter.style.setProperty("--stance-position", `${50 + stance * 50}%`);
      meter.style.setProperty("--stance-start", `${50 + Math.min(0, stance) * 50}%`);
      meter.style.setProperty("--stance-width", `${Math.abs(stance) * 50}%`);
      if (previousStance !== String(stance) && selectedStep > 0 && !tuning && !reducedMotion.matches) {
        meter
          .querySelector(".be-stance-marker")
          .animate([{ scale: "1" }, { scale: "1.5", offset: 0.45 }, { scale: "1" }], { duration: 350, easing: "steps(3, end)" });
      }
      $(`[data-be-score="${index}"]`).textContent = stanceValue(state.stance);
      const anchoring = Number($(`#be-anchoring-${index}`).value);
      const uptake = Number($(`#be-uptake-${index}`).value);
      showTemperament(
        index,
        tuning && automatic && tuning.from && tuning.from[index].uptake !== presets[presetIndex][index].uptake
          ? "tuning"
          : uptake >= 0.75
            ? "open"
            : anchoring >= 0.75 && uptake <= 0.3
              ? "stubborn"
              : "custom"
      );
      const inspector = $(`[data-memory="${index ? "B" : "A"}"]`);
      const before = selectedStep ? history[selectedStep - 1] : { stance: 0, logOdds: 0 };
      inspector.querySelector("[data-update-values]").innerHTML = `<strong>${stanceLabel(before.stance)} (${stanceValue(
        before.stance
      )}) → ${stanceLabel(state.stance)} (${stanceValue(state.stance)})</strong>`;
      inspector.querySelector("[data-event]").textContent = eventText(state);
      const active = state.records.filter((item) => item.active);
      const archived = state.records.filter((item) => !item.active);
      inspector.querySelector("[data-active-title]").textContent = `Active arguments (${active.length})`;
      inspector.querySelector("[data-archived-title]").textContent = `Archived arguments (${archived.length})`;
      inspector.querySelector("[data-active-records]").innerHTML = records(active);
      inspector.querySelector("[data-archived-records]").innerHTML = records(archived);
    });
  }

  function render(recompute = true) {
    if (recompute) {
      histories = model.simulateConversation(profiles());
      root.querySelectorAll("[data-be-parameters]").forEach((parameters, index) => {
        parameters.querySelectorAll('input[type="range"]').forEach((input) => {
          const value = Number(input.value);
          $(`output[for="${input.id}"]`).value = value.toFixed(2);
          const dial = input.closest(".be-dial");
          dial.querySelector("[data-be-needle]").setAttribute("transform", `rotate(${-135 + value * 270} 28 28)`);
          dial.querySelectorAll("[data-be-notch]").forEach((notch) => {
            notch.classList.toggle("is-active", Number(notch.dataset.beNotch) <= value * 10);
          });
        });
      });
    }
    root.querySelectorAll("[data-be-parameters]").forEach((parameters, index) => {
      parameters.querySelectorAll('input[type="range"]').forEach((input) => {
        const parameter = input.hasAttribute("data-anchoring") ? "anchoring" : "uptake";
        const start = tuning && tuning.from ? tuning.from[index][parameter] : undefined;
        const target = presets[presetIndex][index][parameter];
        const adjusting = automatic && tuning && start !== undefined && start !== target;
        input.closest(".be-parameter").classList.toggle("is-adjusting", Boolean(adjusting));
        $(`output[for="${input.id}"]`).dataset.direction = adjusting ? (target > start ? "↑" : "↓") : "";
      });
    });
    chart();
    inspect();
    playbackStatus();
  }

  // Keep the native range input for keyboard and assistive technology support.
  // Pointer input uses a mixer-style drag; clicking the rim sets its angle directly.
  let dialDrag = null;
  function setDialValue(input, value) {
    input.value = (Math.round(Math.max(0, Math.min(1, value)) * 20) / 20).toFixed(2);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }
  root.addEventListener("pointerdown", (event) => {
    const input = event.target.closest(".be-dial input");
    if (!input || event.button !== 0 || dialDrag) return;
    takeManualControl();
    render(false);
    event.preventDefault();
    input.focus({ preventScroll: true });
    input.setPointerCapture(event.pointerId);
    dialDrag = { input, id: event.pointerId, x: event.clientX, y: event.clientY, value: Number(input.value), moved: false };
  });
  root.addEventListener("pointermove", (event) => {
    if (!dialDrag || event.pointerId !== dialDrag.id) return;
    const dx = event.clientX - dialDrag.x;
    const dy = dialDrag.y - event.clientY;
    if (Math.abs(dx) + Math.abs(dy) > 4) dialDrag.moved = true;
    if (dialDrag.moved) setDialValue(dialDrag.input, dialDrag.value + (dx + dy) / 140);
  });
  root.addEventListener("pointerup", (event) => {
    if (!dialDrag || event.pointerId !== dialDrag.id) return;
    const { input, moved } = dialDrag;
    if (!moved) {
      const box = input.getBoundingClientRect();
      const dx = event.clientX - box.left - box.width / 2;
      const dy = event.clientY - box.top - box.height / 2;
      if (Math.hypot(dx, dy) > 8) setDialValue(input, ((Math.atan2(dx, -dy) * 180) / Math.PI + 135) / 270);
    }
    input.releasePointerCapture(event.pointerId);
    dialDrag = null;
    resumeWhenVisible();
  });
  root.addEventListener("lostpointercapture", () => {
    dialDrag = null;
  });
  root.addEventListener("pointercancel", () => {
    dialDrag = null;
  });

  root.addEventListener("input", (event) => {
    const target = event.target;
    if (target.id === "be-step") {
      pause();
      selectedStep = Number(target.value);
      render(false);
      return;
    }
    if (target.matches("[data-uptake], [data-anchoring]")) {
      takeManualControl();
      render();
      resumeWhenVisible();
      return;
    }
    if (!target.closest("[data-agent]") || target.matches("[data-worldview]")) return;
    if (target.matches("[data-strength]") && (!target.validity.valid || target.value === "")) return;
    takeManualControl();
    if (target.matches("[data-seed], [data-strength]")) markCustomView(target.closest("fieldset"));
    render();
  });
  root.addEventListener("change", (event) => {
    const target = event.target;
    if (target.matches("[data-worldview]")) {
      takeManualControl();
      const fieldset = target.closest("fieldset");
      fieldset.querySelector("[data-be-custom]").hidden = true;
      fieldset.querySelectorAll("[data-seed]").forEach((checkbox, index) => {
        checkbox.checked =
          target.value === "mixed" ||
          (target.value === "support" && model.seeds[index].polarity > 0) ||
          (target.value === "oppose" && model.seeds[index].polarity < 0);
      });
      render();
    }
    if (target.matches("[data-strength]")) {
      takeManualControl();
      const value = target.value === "" ? model.seeds[Number(target.dataset.strength)].strength : Number(target.value);
      target.value = Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0)).toFixed(2);
      markCustomView(target.closest("fieldset"));
      render();
    }
  });
  root.addEventListener("click", (event) => {
    if (event.target.closest("[data-be-auto]")) startAutomaticDemo();
    const strengthButton = event.target.closest("[data-be-strength-step]");
    if (strengthButton) {
      const input = strengthButton.closest(".be-strength-control").querySelector("[data-strength]");
      const next = Number(input.value) + Number(strengthButton.dataset.beStrengthStep) * 0.05;
      input.value = Math.max(0, Math.min(1, next)).toFixed(2);
      input.dispatchEvent(new Event("change", { bubbles: true }));
    }
    if (event.target.closest("[data-be-play]")) {
      userPaused = playing;
      if (playing) pause();
      else play();
    }
    if (event.target.closest("[data-be-reset]")) {
      startAutomaticDemo();
    }
  });
  root.addEventListener(
    "toggle",
    (event) => {
      if (event.target.open) pause();
      else resumeWhenVisible();
    },
    true
  );
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause();
    else resumeWhenVisible();
  });
  controls();
  if (!reducedMotion.matches) tuning = {};
  render();
  $("[data-be-interactive]").hidden = false;
  chart();
  let lastWidth = root.clientWidth;
  const resizeObserver = new ResizeObserver(() => {
    if (root.clientWidth !== lastWidth) {
      lastWidth = root.clientWidth;
      chart();
    }
  });
  resizeObserver.observe(root);
  // Start when the figure is visible, so the short playback is not missed above the fold.
  const visibilityObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        figureVisible = entry.isIntersecting && entry.intersectionRatio >= 0.25;
        if (figureVisible) resumeWhenVisible();
        else if (playing) pause();
      }
    },
    { threshold: 0.25 }
  );
  visibilityObserver.observe($(".be-figure"));
})();
