// Emberfall Deck — wiring: screens, mouse + keyboard input, room entry,
// reward/shop/rest/event flow, and the run summary. The engine lives in
// combat.js, the run in run.js, the painting in render.js.
import { cardView } from "./cards.js";
import { startCombat, playCard, endTurn, log } from "./combat.js";
import { newRun, combatReward, draftCard, rollShop, treasureReward, EVENTS } from "./run.js";
import { render } from "./render.js";
import { playSfxQueue } from "./audio.js";
import { applyShot } from "./shots.js";

const root = document.getElementById("stage");
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed")) || Math.floor(Math.random() * 1e9);

const state = {
  screen: "title", run: null, rng: null, combat: null,
  reward: null, shop: null, event: null, treasure: null,
  selectedUid: null, showDeck: false, showHelp: false,
  log: [], floaters: [], floaterSeq: 0, sfx: [],
  shopMsg: "", eventResult: "", restPicking: false, lastPlayed: null,
};

function freshRun(newSeed) {
  state.run = newRun(newSeed);
  state.rng = state.run.rng;
  state.combat = null; state.reward = null; state.shop = null;
  state.selectedUid = null; state.log = []; state.floaters = [];
  state.shopMsg = ""; state.eventResult = ""; state.restPicking = false;
}

freshRun(seed);
const shot = params.get("shot");
if (shot) applyShot(state, shot);

function paint() {
  render(state, root);
  playSfxQueue(state);
  fitStage();
}

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  root.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
window.addEventListener("resize", fitStage);

// Floaters and enemy flashes are timed; repaint while any are alive so
// damage numbers rise and fade without a full animation loop.
setInterval(() => {
  const now = performance.now();
  const before = state.floaters.length;
  state.floaters = state.floaters.filter((f) => now - f.born < 1400);
  let flashed = false;
  if (state.combat) for (const e of state.combat.enemies) if (e.flash) { e.flash = 0; flashed = true; }
  if (before || flashed) paint();
}, 700);

function enterRoom(nodeId) {
  const { run } = state;
  const node = run.map.byId[nodeId];
  run.map.currentId = nodeId;
  run.floor = node.floor;
  run.roomKind = node.kind;
  node.visited = true;
  state.sfx.push("step");
  if (node.kind === "battle" || node.kind === "elite" || node.kind === "boss") {
    startCombat(state, node.kind);
    state.screen = "combat";
  } else if (node.kind === "shop") {
    state.shop = rollShop(state); state.shopMsg = ""; state.screen = "shop";
  } else if (node.kind === "rest") {
    state.restPicking = false; state.screen = "rest";
  } else if (node.kind === "event") {
    state.event = EVENTS[Math.floor(state.rng() * EVENTS.length)];
    state.eventResult = ""; state.screen = "event";
  } else if (node.kind === "treasure") {
    state.treasure = treasureReward(state);
    state.sfx.push("coin"); state.screen = "treasure";
  }
  paint();
}

function roomCleared() {
  const { run } = state;
  const node = run.map.byId[run.map.currentId];
  if (node) node.cleared = true;
  state.screen = "map";
  paint();
}

function afterCombat() {
  const { run, combat: c } = state;
  state.selectedUid = null;
  if (!c.won) {
    run.over = true; run.victory = false;
    state.sfx.push("defeat"); state.screen = "summary"; paint(); return;
  }
  run.kills += c.enemies.length;
  if (c.kind === "elite") run.elitesSlain += 1;
  if (c.kind === "boss") {
    run.over = true; run.victory = true;
    state.sfx.push("victory"); state.screen = "summary"; paint(); return;
  }
  state.reward = combatReward(state, c.kind);
  state.sfx.push("coin");
  state.screen = "reward";
  paint();
}

function tryPlay(uid, targetIdx) {
  const entry = state.combat.hand.find((e) => e.uid === uid);
  if (!entry) return;
  const view = cardView(entry);
  if (view.cost > state.combat.energy) {
    log(state, `Not enough energy for ${view.name} (needs ${view.cost}, have ${state.combat.energy}).`);
    state.sfx.push("deny"); paint(); return;
  }
  if (view.target === "enemy" && targetIdx == null) {
    const living = state.combat.enemies.filter((e) => !e.dead);
    if (living.length === 1) targetIdx = state.combat.enemies.indexOf(living[0]);
    else { state.selectedUid = uid; state.sfx.push("card"); paint(); return; }
  }
  state.selectedUid = null;
  state.sfx.push("card");
  if (playCard(state, uid, targetIdx) && state.combat.over) {
    paint();
    setTimeout(afterCombat, 900);
    return;
  }
  paint();
}

const actions = {
  "start-run"() { freshRun(Math.floor(Math.random() * 1e9)); state.screen = "map"; paint(); },
  "room"(el) { enterRoom(el.dataset.id); },
  "card"(el) { tryPlay(Number(el.dataset.uid), null); },
  "enemy"(el) {
    if (state.selectedUid != null) tryPlay(state.selectedUid, Number(el.dataset.idx));
  },
  "end-turn"() {
    state.selectedUid = null;
    endTurn(state);
    paint();
    if (state.combat.over) setTimeout(afterCombat, 900);
  },
  "draft"(el) { draftCard(state, el.dataset.card); state.sfx.push("card"); roomCleared(); },
  "skip-draft"() { roomCleared(); },
  "buy-card"(el) {
    const item = state.shop.cards[Number(el.dataset.card)];
    if (!item || item.sold || state.run.gold < item.price) { state.sfx.push("deny"); paint(); return; }
    state.run.gold -= item.price; item.sold = true;
    draftCard(state, item.id);
    state.shopMsg = `Bought ${cardView({ uid: 0, id: item.id }).name} for ${item.price}g. Deck: ${state.run.deck.length} cards.`;
    state.sfx.push("coin"); paint();
  },
  "buy-relic"() {
    const relic = state.shop.relic;
    if (!relic || relic.sold || state.run.gold < relic.price) { state.sfx.push("deny"); paint(); return; }
    state.run.gold -= relic.price; relic.sold = true;
    state.run.relics.push(relic.id);
    state.shopMsg = `${relic.name} claimed — ${relic.text}`;
    state.sfx.push("power"); paint();
  },
  "shop-remove"() {
    if (state.shop.removeUsed || state.run.gold < state.shop.removePrice) return;
    // remove the weakest starter first: an un-upgraded Guard, else any starter
    let idx = state.run.deck.findIndex((c) => c.id === "guard" && !c.upgraded);
    if (idx < 0) idx = state.run.deck.findIndex((c) => !c.upgraded);
    if (idx < 0) { state.shopMsg = "Nothing left worth removing."; paint(); return; }
    const [removed] = state.run.deck.splice(idx, 1);
    state.run.gold -= state.shop.removePrice;
    state.shop.removeUsed = true;
    state.shopMsg = `Removed ${cardView(removed).name}. A leaner deck draws its best cards more often.`;
    state.sfx.push("coin"); paint();
  },
  "shop-heal"() {
    if (state.shop.healUsed || state.run.gold < state.shop.healPrice) return;
    state.run.gold -= state.shop.healPrice;
    state.shop.healUsed = true;
    state.run.hp = Math.min(state.run.maxHp, state.run.hp + 20);
    state.shopMsg = `Patched up. HP ${state.run.hp}/${state.run.maxHp}.`;
    state.sfx.push("heal"); paint();
  },
  "leave-room"() { roomCleared(); },
  "rest-heal"() {
    const heal = Math.ceil(state.run.maxHp * 0.3);
    state.run.hp = Math.min(state.run.maxHp, state.run.hp + heal);
    if (state.run.relics.includes("anvil")) {
      const options = state.run.deck.filter((c) => !c.upgraded);
      if (options.length) options[Math.floor(state.rng() * options.length)].upgraded = true;
    }
    state.sfx.push("heal"); roomCleared();
  },
  "rest-upgrade"() { state.restPicking = true; paint(); },
  "rest-upgrade-pick"(el) {
    const entry = state.run.deck.find((c) => c.uid === Number(el.dataset.uid));
    if (entry) entry.upgraded = true;
    state.sfx.push("power"); roomCleared();
  },
  "event-choice"(el) {
    const choice = state.event.choices[Number(el.dataset.idx)];
    state.eventResult = choice.apply(state);
    state.sfx.push("coin"); paint();
  },
  "toggle-deck"() { state.showDeck = !state.showDeck; paint(); },
  "toggle-help"() { state.showHelp = !state.showHelp; paint(); },
};

root.addEventListener("click", (event) => {
  const el = event.target.closest("[data-action]");
  if (!el || el.disabled) return;
  const fn = actions[el.dataset.action];
  if (fn) fn(el);
});

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === "escape") {
    state.selectedUid = null; state.showDeck = false; state.showHelp = false; paint(); return;
  }
  if (key === "d") { actions["toggle-deck"](); return; }
  if (key === "h") { actions["toggle-help"](); return; }
  if (key === "enter" && (state.screen === "title" || state.screen === "summary")) {
    actions["start-run"](); return;
  }
  if (state.screen !== "combat" || state.showDeck || state.showHelp) return;
  if (key === " " || key === "e") { event.preventDefault(); actions["end-turn"](); return; }
  const n = Number(key);
  if (n >= 1 && n <= 9) {
    const entry = state.combat.hand[n - 1];
    if (entry) tryPlay(entry.uid, null);
  }
});

paint();
