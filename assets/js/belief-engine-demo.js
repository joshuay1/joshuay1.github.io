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
  const defaults = [
    { worldview: "support", uptake: 0.8, anchoring: 0.7 },
    { worldview: "oppose", uptake: 0.8, anchoring: 0.7 },
  ];
  let histories = [];
  let selectedStep = 0;
  let playing = false;
  let playbackTimer;
  let userPaused = false;
  let figureVisible = false;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const turnDuration = 2500;
  const loopPause = 3000;

  function pause() {
    clearTimeout(playbackTimer);
    playing = false;
    playbackStatus();
  }

  function playbackStatus() {
    root.classList.toggle("is-playing", playing);
    $("[data-be-play]").textContent = playing ? "Pause illustration" : "Play illustration";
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
    selectedStep = selectedStep === model.sequence.length ? 0 : selectedStep + 1;
    render(false);
    playbackTimer = setTimeout(advanceTurn, selectedStep === model.sequence.length ? loopPause : turnDuration);
  }

  function play() {
    clearTimeout(playbackTimer);
    if (selectedStep === model.sequence.length) selectedStep = 0;
    playing = true;
    render(false);
    playbackTimer = setTimeout(advanceTurn, turnDuration);
  }

  function controls() {
    defaults.forEach((profile, index) => {
      const letter = index ? "B" : "A";
      $(`[data-be-parameters="${index}"]`).innerHTML = [
        ["anchoring", "Prior anchoring", "How much initial arguments contribute", "a", "Flexible", "Anchored"],
        ["uptake", "Evidence uptake", "How much later arguments contribute", "u", "Less open", "More open"],
      ]
        .map(
          ([parameter, label, help, symbol, low, high]) => `<div class="be-parameter">
        <label for="be-${parameter}-${index}" title="${help}">${label} <em>${symbol}</em><output for="be-${parameter}-${index}">${profile[
          parameter
        ].toFixed(2)}</output></label>
        <input id="be-${parameter}-${index}" data-${parameter} type="range" min="0" max="1" step="0.05" value="${
          profile[parameter]
        }" aria-label="Agent ${letter}: ${label}" aria-describedby="be-${parameter}-${index}-hints" title="${help}">
        <div class="be-range-hints" id="be-${parameter}-${index}-hints"><span>${low}</span><span>${high}</span></div>
      </div>`
        )
        .join("");
    });
    $("[data-be-controls]").innerHTML = defaults
      .map((profile, index) => {
        const letter = index ? "B" : "A";
        return `<fieldset class="be-agent-${letter.toLowerCase()}" data-agent="${index}">
        <legend>Agent ${letter}</legend>
        <label for="be-worldview-${index}">Starting view</label>
        <select id="be-worldview-${index}" data-worldview>
          <option value="support" ${profile.worldview === "support" ? "selected" : ""}>Supportive</option>
          <option value="oppose" ${profile.worldview === "oppose" ? "selected" : ""}>Opposed</option>
          <option value="mixed">Mixed</option>
          <option value="empty">Uncommitted</option>
          <option value="custom" disabled>Custom</option>
        </select>
        <details class="be-seed-details"><summary>Edit arguments</summary>
          ${model.seeds
            .map(
              (item, seedIndex) => `<div class="be-seed">
            <label><input type="checkbox" data-seed="${seedIndex}" ${item.polarity > 0 === (profile.worldview === "support") ? "checked" : ""}> ${
              item.claim
            }</label>
            <div><label for="be-strength-${index}-${seedIndex}">Strength</label>
              <input id="be-strength-${index}-${seedIndex}" data-strength="${seedIndex}" aria-label="Agent ${letter}, seed ${
                item.id
              } strength" type="number" min="0" max="1" step="0.01" value="${item.strength.toFixed(2)}"></div>
          </div>`
            )
            .join("")}
        </details>
      </fieldset>`;
      })
      .join("");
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
      $(`[data-be-speech="${index}"]`).textContent = lastLine ? lastLine.claim : "…";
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
      $(`[data-be-live="${index}"]`).textContent = stanceLabel(state.stance);
      $(`[data-be-live="${index}"]`).dataset.stance = Math.abs(state.stance) < 0.1 ? "neutral" : state.stance > 0 ? "agree" : "disagree";
      $(`[data-be-score="${index}"]`).textContent = stanceValue(state.stance);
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
          $(`output[for="${input.id}"]`).value = Number(input.value).toFixed(2);
        });
      });
    }
    chart();
    inspect();
    playbackStatus();
  }

  root.addEventListener("input", (event) => {
    const target = event.target;
    if (target.id === "be-step") {
      pause();
      selectedStep = Number(target.value);
      render(false);
      return;
    }
    if (target.matches("[data-uptake], [data-anchoring]")) {
      render();
      return;
    }
    if (!target.closest("[data-agent]") || target.matches("select")) return;
    if (target.matches("[data-strength]") && (!target.validity.valid || target.value === "")) return;
    pause();
    if (target.matches("[data-seed], [data-strength]")) target.closest("fieldset").querySelector("select").value = "custom";
    render();
  });
  root.addEventListener("change", (event) => {
    const target = event.target;
    if (target.matches("[data-worldview]")) {
      pause();
      const fieldset = target.closest("fieldset");
      fieldset.querySelectorAll("[data-seed]").forEach((checkbox, index) => {
        checkbox.checked =
          target.value === "mixed" ||
          (target.value === "support" && model.seeds[index].polarity > 0) ||
          (target.value === "oppose" && model.seeds[index].polarity < 0);
      });
      render();
    }
    if (target.matches("[data-strength]")) {
      pause();
      const value = target.value === "" ? model.seeds[Number(target.dataset.strength)].strength : Number(target.value);
      target.value = Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0)).toFixed(2);
      target.closest("fieldset").querySelector("select").value = "custom";
      render();
    }
  });
  root.addEventListener("click", (event) => {
    if (event.target.closest("[data-be-play]")) {
      userPaused = playing;
      if (playing) pause();
      else play();
    }
    if (event.target.closest("[data-be-reset]")) {
      pause();
      selectedStep = 0;
      controls();
      render();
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
