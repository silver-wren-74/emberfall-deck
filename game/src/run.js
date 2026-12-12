// Emberfall Deck — one run: HP, gold, deck, relics, the map, and what each
// room pays out. A run ends in victory over the Ash King or in ash; the
// score counts floors climbed, elites slain, cards drafted and gold kept.
import { starterDeck, rollRewardCards, makeCard } from "./cards.js";
import { generateMap } from "./map.js";
import { rollRelic, RELICS } from "./relics.js";

// Deterministic seeded RNG so ?seed= replays the same run (and screenshots
// are stable renders of real states).
export function seededRng(seed) {
  let a = seed >>> 0 || 1;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function newRun(seed) {
  const rng = seededRng(seed);
  return {
    seed, rng,
    hp: 72, maxHp: 72, gold: 99,
    deck: starterDeck(), relics: [],
    map: generateMap(rng), floor: 0, roomKind: null,
    kills: 0, elitesSlain: 0, cardsDrafted: 0, featherUsed: false,
    over: false, victory: false,
  };
}

export function runScore(run) {
  return run.floor * 100 + run.elitesSlain * 150 + run.cardsDrafted * 25
    + run.kills * 10 + run.gold + (run.victory ? 1000 + run.hp * 5 : 0);
}

// What a won fight pays: gold always, a card draft, a relic from elites.
export function combatReward(state, kind) {
  const { run, rng } = state;
  let gold = kind === "boss" ? 0 : kind === "elite" ? 55 + Math.floor(rng() * 30)
    : 18 + Math.floor(rng() * 22) + run.floor * 2;
  if (run.relics.includes("deeppockets")) gold = Math.round(gold * 1.25);
  run.gold += gold;
  const choices = kind === "boss" ? [] : rollRewardCards(rng,
    3 + (run.relics.includes("luckycoin") ? 1 : 0), kind === "elite" ? 18 : 0);
  const relic = kind === "elite" ? rollRelic(rng, run.relics) : null;
  if (relic) run.relics.push(relic.id);
  return { gold, choices, relic };
}

export function draftCard(state, cardId) {
  state.run.deck.push(makeCard(cardId, state.run.deck.length));
  state.run.cardsDrafted += 1;
}

// Shop stock: three cards, one relic, a card-removal service, a heal.
export function rollShop(state) {
  const { run, rng } = state;
  const cards = rollRewardCards(rng, 3, 10).map((id) => ({
    id, price: 45 + Math.floor(rng() * 55), sold: false,
  }));
  const relic = rollRelic(rng, run.relics);
  return {
    cards,
    relic: relic ? { ...relic, sold: false } : null,
    removePrice: 75, removeUsed: false,
    healPrice: 40, healUsed: false,
  };
}

export const EVENTS = [
  { id: "shrine", title: "Shrine of Coals",
    text: "A brazier still burns in the ruin. The coals whisper: feed us, and be fed.",
    choices: [
      { label: "Offer 8 HP — gain a relic", apply(state) {
          state.run.hp = Math.max(1, state.run.hp - 8);
          const relic = rollRelic(state.rng, state.run.relics);
          if (relic) { state.run.relics.push(relic.id); return `The coals flare. You gain ${relic.name}.`; }
          state.run.gold += 60; return "The coals flare. You gain 60 gold.";
        } },
      { label: "Warm your hands — heal 14 HP", apply(state) {
          state.run.hp = Math.min(state.run.maxHp, state.run.hp + 14);
          return "Warmth knits your wounds. +14 HP.";
        } },
      { label: "Walk away", apply() { return "The whispering fades behind you."; } },
    ] },
  { id: "gambler", title: "The Ash Gambler",
    text: "A hooded figure shuffles a deck of burnt cards. \"One draw. Double or ash.\"",
    choices: [
      { label: "Wager 50 gold — 50% to win 120", apply(state) {
          if (state.run.gold < 50) return "You cannot cover the wager.";
          state.run.gold -= 50;
          if (state.rng() < 0.5) { state.run.gold += 120; return "A phoenix card! You win 120 gold."; }
          return "A blank card. The figure pockets your 50 gold.";
        } },
      { label: "Refuse and leave", apply() { return "\"Coward,\" the figure sighs, shuffling on."; } },
    ] },
  { id: "forge", title: "Abandoned Forge",
    text: "The anvil is cold but true. One card could be reforged here, free.",
    choices: [
      { label: "Reforge a random card (upgrade it)", apply(state) {
          const options = state.run.deck.filter((c) => !c.upgraded);
          if (!options.length) return "Every card already gleams.";
          const pick = options[Math.floor(state.rng() * options.length)];
          pick.upgraded = true;
          return "Hammer rings. One card is upgraded (+).";
        } },
      { label: "Melt scrap — gain 70 gold", apply(state) {
          state.run.gold += 70; return "You melt the scrap down. +70 gold.";
        } },
    ] },
  { id: "library", title: "Sunken Library",
    text: "Shelves of singed tomes. One still holds a technique worth learning.",
    choices: [
      { label: "Study — draft a rare card", apply(state) {
          const [id] = rollRewardCards(state.rng, 1, 100);
          draftCard(state, id);
          return "You memorise the technique. A rare card joins your deck.";
        } },
      { label: "Rest among the stacks — heal 10 HP", apply(state) {
          state.run.hp = Math.min(state.run.maxHp, state.run.hp + 10);
          return "Quiet, dust, rest. +10 HP.";
        } },
    ] },
];

export function treasureReward(state) {
  const { run, rng } = state;
  const gold = 60 + Math.floor(rng() * 60);
  run.gold += gold;
  const relic = rollRelic(rng, run.relics);
  if (relic) run.relics.push(relic.id);
  return { gold, relic };
}

export { RELICS };
