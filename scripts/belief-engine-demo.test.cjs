// Run: node --test scripts/belief-engine-demo.test.cjs
const test = require("node:test");
const assert = require("node:assert/strict");
const model = require("../assets/js/belief-engine-model.js");
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-12, `${a} != ${b}`);
const item = (id, strength, extra = {}) => ({ id, claim: id, polarity: 1, strength, source: "opponent", vector: [1, 0], ...extra });

test("Eq. (1) weights seeds by a and subsequent evidence by u, without an intercept", () => {
  const profile = { uptake: 0.8, anchoring: 0.3, seeds: [item("seed", 0.6, { source: "seed" })] };
  const history = model.simulate(profile, [item("against", 0.7, { polarity: -1 })]);
  near(history[0].logOdds, Math.log(1.18));
  near(history[1].logOdds, Math.log(1.18) - Math.log(1.56));
  near(history[1].stance, 2 / (1 + Math.exp(-history[1].logOdds)) - 1);
  assert.equal(history[1].records.filter((r) => r.active).length, 2);
});

test("stronger later evidence replaces a seed and removes its anchoring-weighted contribution", () => {
  const history = model.simulate({ uptake: 0.2, anchoring: 0.9, seeds: [item("seed", 0.6, { source: "seed" })] }, [item("new", 0.8)]);
  near(history[1].logOdds, Math.log(1.16));
  near(history[1].deltaLogOdds, Math.log(1.16) - Math.log(1.54));
  assert.equal(history[1].records[0].active, false);
  assert.equal(history[1].records[0].contribution, 0);
  assert.equal(history[1].records[0].archivedBy, "new");
  assert.equal(history[0].records[0].active, true, "historical snapshots must not mutate");
});

test("weaker and equal-strength near duplicates are archived without a second update", () => {
  const history = model.simulate({ uptake: 1, anchoring: 1, seeds: [] }, [item("first", 0.8), item("weaker", 0.4), item("tie", 0.8)]);
  near(history[1].logOdds, history[2].logOdds);
  near(history[2].logOdds, history[3].logOdds);
  assert.equal(history[3].records.filter((r) => r.active).length, 1);
  assert.equal(history[3].event.action, "archived");
});

test("consolidation compares only active same-polarity records and selects the nearest", () => {
  const memory = [];
  model.consolidate(memory, item("far", 0.2, { vector: [0.8, 0.6] }));
  model.consolidate(memory, item("nearest", 0.6));
  model.consolidate(memory, item("opposition", 0.9, { polarity: -1 }));
  const result = model.consolidate(memory, item("new", 0.7));
  assert.equal(result.nearest, "nearest");
  assert.equal(memory.find((r) => r.id === "far").active, true);
  assert.equal(memory.find((r) => r.id === "opposition").active, true);
  assert.equal(memory.find((r) => r.id === "nearest").active, false);
});

test("similarity at the threshold consolidates; below it remains distinct", () => {
  const a = [1, 0];
  const b = [0.85, Math.sqrt(1 - 0.85 ** 2)];
  const memory = [];
  model.consolidate(memory, item("first", 0.4, { vector: a }));
  assert.equal(model.consolidate(memory, item("second", 0.5, { vector: b })).action, "replaced");
  const distinct = [];
  model.consolidate(distinct, item("first", 0.4));
  assert.equal(model.consolidate(distinct, item("second", 0.5, { vector: [0.84, Math.sqrt(1 - 0.84 ** 2)] })).action, "added");
});

test("zero uptake, zero anchoring, and empty priors have the stated numerical effects", () => {
  const seed = item("seed", 0.6, { source: "seed" });
  const novel = item("novel", 0.7, { vector: [0, 1] });
  near(model.simulate({ uptake: 0, anchoring: 1, seeds: [seed] }, [novel])[1].logOdds, Math.log(1.6));
  near(model.simulate({ uptake: 1, anchoring: 0, seeds: [seed] }, [novel])[0].stance, 0);
  near(model.simulate({ uptake: 0, anchoring: 0, seeds: [seed] }, [novel])[1].stance, 0);
  near(model.simulate({ uptake: 1, anchoring: 1, seeds: [] }, [novel])[0].stance, 0);
});

test("the conversation alternates speakers and updates only the listener's memory and stance", () => {
  const profiles = [
    { uptake: 0.8, anchoring: 0.7, seeds: model.seeds.slice(0, 3) },
    { uptake: 0.8, anchoring: 0.7, seeds: model.seeds.slice(3) },
  ];
  const histories = model.simulateConversation(profiles);
  model.sequence.forEach((argument, index) => {
    assert.equal(argument.speaker, index % 2);
    const speaker = histories[argument.speaker];
    const listener = histories[1 - argument.speaker];
    assert.deepEqual(speaker[index + 1].records, speaker[index].records);
    near(speaker[index + 1].stance, speaker[index].stance);
    near(speaker[index + 1].deltaLogOdds, 0);
    assert.equal(speaker[index + 1].event.action, "spoke");
    assert.equal(listener[index + 1].records.length, listener[index].records.length + 1);
    assert.equal(listener[index + 1].records.at(-1).id, argument.id);
    assert.equal(listener[index + 1].records.at(-1).source, "opponent");
  });
  assert.equal(histories[1][3].event.action, "replaced");
  assert.equal(histories[0][4].event.action, "archived");
  assert.equal(histories[0][8].event.action, "replaced");
  assert.equal(histories[1][1].records.find((r) => r.id === "E1").active, true);
  assert.equal(histories[1][3].records.find((r) => r.id === "E1").active, false);
});

test("scripted trajectories are deterministic, bounded, and independently configurable", () => {
  const profiles = [
    { uptake: 0.8, anchoring: 0.35, seeds: model.seeds.slice(0, 3) },
    { uptake: 0.8, anchoring: 0.7, seeds: model.seeds.slice(3) },
  ];
  const original = JSON.stringify(model.seeds);
  const script = JSON.stringify(model.sequence);
  const a = model.simulateConversation(profiles);
  const b = model.simulateConversation([{ ...profiles[0], uptake: 0.25, anchoring: 0.85 }, profiles[1]]);
  assert.notEqual(a[0][8].stance, b[0][8].stance);
  assert.deepEqual(a[1], b[1]);
  assert.deepEqual(model.simulateConversation(profiles), a);
  assert.equal(JSON.stringify(model.seeds), original);
  assert.equal(JSON.stringify(model.sequence), script);
  for (const state of [...a.flat(), ...b.flat()]) assert.ok(Number.isFinite(state.stance) && Math.abs(state.stance) <= 1);
});
