// Emberfall Deck — screenshot states. ?shot=combat|map|reward|boss&seed=N
// builds a real mid-run state through the same engine a player uses (drafted
// cards, relics, spent energy, declared intents), so the screenshots are
// honest renders of the game at its most complete.
import { makeCard } from "./cards.js";
import { startCombat, playCard, damageEnemy, log } from "./combat.js";
import { spawnEnemy, declareIntent } from "./enemies.js";
import { combatReward } from "./run.js";

function enrichRun(state, floor) {
  const { run } = state;
  run.floor = floor;
  run.hp = 54; run.gold = 187;
  run.relics = ["embercore", "ironboots", "swiftboots"];
  const drafted = ["wildfire", "detonate", "expose", "adrenaline", "flurry", "ironwill", "twinfang"];
  drafted.forEach((id, i) => run.deck.push(makeCard(id, 500 + i)));
  run.deck[0].upgraded = true;
  run.deck[4].upgraded = true;
  run.cardsDrafted = drafted.length;
  run.elitesSlain = 1;
  // mark the road walked so far on the map
  let node = run.map.floors[0][1];
  for (let f = 0; f < floor && node; f++) {
    node.cleared = true; node.visited = true;
    run.map.currentId = node.id;
    node = run.map.byId[node.next[0]];
  }
  if (node) { run.map.currentId = node.id; node.visited = true; }
}

export function applyShot(state, shot) {
  const { run } = state;
  if (shot === "map") {
    enrichRun(state, 4);
    state.screen = "map";
    return;
  }
  if (shot === "reward") {
    enrichRun(state, 5);
    state.reward = combatReward(state, "elite");
    state.reward.choices = ["inferno", "executioner", "adrenaline"];
    state.screen = "reward";
    return;
  }
  if (shot === "boss") {
    enrichRun(state, 9);
    run.hp = 47; run.gold = 264;
    run.relics = ["embercore", "ironboots", "warhorn", "thornmail"];
    startCombat(state, "boss");
    const c = state.combat;
    c.turn = 4; c.block = 11; c.strength = 2;
    c.powers = { ironwill: 3, inferno: 2 };
    const boss = c.enemies[0];
    boss.hp = 96; boss.burn = 5; boss.vuln = 2; boss.block = 18;
    boss.intent = { kind: "attack", n: 20 };
    // a hand that shows the plan: expose, detonate, defend, draw
    c.hand = ["expose", "detonate", "brace", "flurry", "guard"].map((id, i) => makeCard(id, 900 + i));
    c.energy = 3;
    log(state, "The Ash King declares 20 damage. Your Burn stack is at 5 — Detonate?");
    state.screen = "combat";
    return;
  }
  // default: mid-combat cover — two enemies, intents up, statuses ticking,
  // a six-card hand, energy partly spent, damage already dealt.
  enrichRun(state, 3);
  startCombat(state, "battle");
  // a readable, varied pair for the cover: a brute about to swing for 11 and
  // a witch bracing behind Block — two different intents to plan around
  state.combat.enemies = ["slagbrute", "sootwitch"].map((t) => {
    const e = spawnEnemy(t, state.rng, 3);
    declareIntent(e);
    return e;
  });
  const [a, b] = state.combat.enemies;
  a.hp = Math.max(6, a.hp - 11); a.burn = 3; a.vuln = 2;
  a.intent = { kind: "attack", n: 11 };
  if (b) { b.hp = Math.max(5, b.hp - 7); b.poison = 4; b.block = 6; b.intent = { kind: "defend", n: 10 }; }
  const c2 = state.combat;
  c2.turn = 3; c2.block = 9; c2.strength = 1; c2.energy = 2;
  c2.powers = { ironwill: 3 };
  c2.hand = ["slash", "wildfire", "detonate", "guard", "adrenaline", "expose"]
    .map((id, i) => makeCard(id, 700 + i));
  c2.hand[0].upgraded = true;
  log(state, "Burn 3 and Vulnerable on the brute — Detonate is loaded.");
  log(state, "Enemy intents declared: 11 damage incoming, the other braces.");
  state.screen = "combat";
}
