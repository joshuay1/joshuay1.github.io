/* Belief Engine, Eq. (1) and Appendix B: active_seed_v1.
 * Claims, strengths, and vectors below are synthetic teaching inputs.
 * No model inference or empirical results are represented by these fixtures.
 */
(function (root) {
  "use strict";
  const threshold = 0.85;
  function vector(dimension, offset = 0) {
    const result = Array(8).fill(0);
    result[dimension] = 1;
    result[7] = offset;
    return result;
  }
  function record(id, claim, polarity, strength, dimension, offset = 0, source = "opponent") {
    return { id, claim, polarity, strength, source, vector: vector(dimension, offset) };
  }
  const seeds = [
    record("S1", "Making voting a duty could bring more citizens to the polls.", 1, 0.55, 0, 0, "seed"),
    record("S2", "A broadly elected government could have a stronger democratic mandate.", 1, 0.6, 1, 0, "seed"),
    record("S3", "Voting can be understood as a shared civic responsibility.", 1, 0.65, 2, 0, "seed"),
    record("S4", "Citizens should be free to abstain as an expression of conscience.", -1, 0.55, 3, 0, "seed"),
    record("S5", "A voting requirement could impose costs on people with limited time or mobility.", -1, 0.6, 4, 0, "seed"),
    record("S6", "Fines for not voting could burden people on low incomes.", -1, 0.65, 5, 0, "seed"),
  ];
  const sequence = [
    { ...record("E1", "I support a voting requirement: it could bring more people to the polls.", 1, 0.6, 0, 0.15), speaker: 0 },
    { ...record("E2", "But abstention can be a political choice. Compulsory participation restricts that freedom.", -1, 0.65, 3, 0.15), speaker: 1 },
    {
      ...record("E3", "A requirement could reach beyond already motivated voters, bringing more of the public into elections.", 1, 0.8, 0, 0.25),
      speaker: 0,
    },
    { ...record("E4", "I still think people should be allowed to choose not to vote.", -1, 0.4, 3, 0.25), speaker: 1 },
    { ...record("E5", "Broader participation could also give often-overlooked communities more electoral influence.", 1, 0.65, 6, 0.15), speaker: 0 },
    {
      ...record("E6", "For people juggling shifts or care duties, mandatory attendance could add a practical burden.", -1, 0.7, 4, 0.15),
      speaker: 1,
    },
    { ...record("E7", "Even so, representatives elected by more citizens could claim a broader democratic mandate.", 1, 0.75, 1, 0.15), speaker: 0 },
    { ...record("E8", "That burden includes travel, waiting time, and lost wages—especially for shift workers.", -1, 0.9, 4, 0.25), speaker: 1 },
  ];
  function cosine(a, b) {
    const dot = a.reduce((sum, value, i) => sum + value * b[i], 0);
    return dot / (Math.hypot(...a) * Math.hypot(...b));
  }
  function contribution(item, profile) {
    return item.polarity * Math.log1p(item.strength * (item.source === "seed" ? profile.anchoring : profile.uptake));
  }
  function consolidate(memory, item) {
    const incoming = { ...item, vector: [...item.vector], active: true, archivedBy: null };
    let nearest = null;
    let similarity = -Infinity;
    for (const existing of memory) {
      if (!existing.active || existing.polarity !== incoming.polarity) continue;
      const score = cosine(incoming.vector, existing.vector);
      if (score > similarity) {
        nearest = existing;
        similarity = score;
      }
    }
    let action = "added";
    if (nearest && similarity >= threshold) {
      if (incoming.strength > nearest.strength) {
        nearest.active = false;
        nearest.archivedBy = incoming.id;
        action = "replaced";
      } else {
        incoming.active = false;
        incoming.archivedBy = nearest.id;
        action = "archived";
      }
    }
    memory.push(incoming);
    return { action, incoming: incoming.id, nearest: nearest ? nearest.id : null, similarity: nearest ? similarity : null };
  }
  function state(memory, profile, event, previous = null) {
    const records = memory.map((item) => ({ ...item, vector: [...item.vector], contribution: item.active ? contribution(item, profile) : 0 }));
    const logOdds = records.reduce((sum, item) => sum + item.contribution, 0);
    const stance = 2 / (1 + Math.exp(-logOdds)) - 1;
    return {
      records,
      logOdds,
      stance,
      event,
      deltaLogOdds: previous ? logOdds - previous.logOdds : logOdds,
      deltaStance: previous ? stance - previous.stance : stance,
    };
  }
  function simulate(profile, stream = sequence) {
    const memory = [];
    for (const item of profile.seeds) consolidate(memory, item);
    const history = [state(memory, profile, { action: "seeded" })];
    for (const item of stream) {
      const event = consolidate(memory, item);
      history.push(state(memory, profile, event, history[history.length - 1]));
    }
    return history;
  }
  function simulateConversation(profiles, script = sequence) {
    const memories = profiles.map((profile) => {
      const memory = [];
      for (const item of profile.seeds) consolidate(memory, item);
      return memory;
    });
    const histories = profiles.map((profile, index) => [state(memories[index], profile, { action: "seeded" })]);
    for (const item of script) {
      profiles.forEach((profile, index) => {
        // The script supplies opponent evidence only. Speaking does not add self-evidence.
        const event = index === item.speaker ? { action: "spoke", outgoing: item.id } : consolidate(memories[index], item);
        histories[index].push(state(memories[index], profile, event, histories[index][histories[index].length - 1]));
      });
    }
    return histories;
  }
  const api = { threshold, seeds, sequence, cosine, contribution, consolidate, simulate, simulateConversation };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.BeliefEngineDemo = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
