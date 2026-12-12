// Emberfall Deck — relics: small passive rules that bend a run. Elites and
// treasure rooms drop them; the shop sells them. Each one is checked by name
// in combat.js / run.js so the outline reads like a rulebook.
export const RELICS = [
  { id: "embercore", name: "Ember Core", icon: "flame", hue: 24, price: 150,
    text: "Start each combat with 2 Burn on ALL enemies." },
  { id: "ironboots", name: "Iron Boots", icon: "shield", hue: 215, price: 130,
    text: "Start each combat with 8 Block." },
  { id: "warhorn", name: "War Horn", icon: "horn", hue: 44, price: 160,
    text: "Start each combat with 1 Strength." },
  { id: "deeppockets", name: "Deep Pockets", icon: "coin", hue: 48, price: 120,
    text: "Gain 25% more gold from battles." },
  { id: "bloodvial", name: "Blood Vial", icon: "drop", hue: 350, price: 140,
    text: "Heal 2 HP at the start of each combat." },
  { id: "swiftboots", name: "Swift Boots", icon: "wind", hue: 170, price: 170,
    text: "Draw 1 extra card on the first turn of each combat." },
  { id: "thornmail", name: "Thornmail", icon: "spikes", hue: 260, price: 150,
    text: "Attackers take 2 damage whenever they hit you." },
  { id: "luckycoin", name: "Lucky Coin", icon: "coin", hue: 52, price: 110,
    text: "Card rewards offer a 4th card." },
  { id: "anvil", name: "Pocket Anvil", icon: "hammer", hue: 210, price: 180,
    text: "Resting also upgrades a random card." },
  { id: "phoenixfeather", name: "Phoenix Feather", icon: "phoenix", hue: 16, price: 220,
    text: "The first time you would die, revive at 30% HP instead." },
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export function rollRelic(rng, owned) {
  const options = RELICS.filter((r) => !owned.includes(r.id));
  if (!options.length) return null;
  return options[Math.floor(rng() * options.length)];
}
