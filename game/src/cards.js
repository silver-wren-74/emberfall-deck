// Emberfall Deck — the 30-card pool. Every card is data: cost, kind, rarity,
// target and an effect list the combat engine interprets, so combos come from
// stacking effects (Burn + Vulnerable, Block that turns into damage, draw that
// refunds energy) rather than from one-off scripts.
export const CARD_POOL = [
  // ---- starter kit (in the opening deck) ----
  { id: "slash", name: "Ember Slash", cost: 1, kind: "attack", rarity: "starter", target: "enemy", icon: "sword", hue: 18,
    text: "Deal 6 damage.", fx: [{ t: "dmg", n: 6 }], up: { text: "Deal 9 damage.", fx: [{ t: "dmg", n: 9 }] } },
  { id: "guard", name: "Cinder Guard", cost: 1, kind: "skill", rarity: "starter", target: "self", icon: "shield", hue: 210,
    text: "Gain 5 Block.", fx: [{ t: "block", n: 5 }], up: { text: "Gain 8 Block.", fx: [{ t: "block", n: 8 }] } },
  { id: "spark", name: "Kindle Spark", cost: 0, kind: "attack", rarity: "starter", target: "enemy", icon: "flame", hue: 36,
    text: "Deal 3 damage. Apply 1 Burn.", fx: [{ t: "dmg", n: 3 }, { t: "burn", n: 1 }],
    up: { text: "Deal 4 damage. Apply 2 Burn.", fx: [{ t: "dmg", n: 4 }, { t: "burn", n: 2 }] } },
  // ---- commons: the engine parts ----
  { id: "twinfang", name: "Twin Fang", cost: 1, kind: "attack", rarity: "common", target: "enemy", icon: "fangs", hue: 350,
    text: "Deal 4 damage twice.", fx: [{ t: "dmg", n: 4, hits: 2 }],
    up: { text: "Deal 5 damage twice.", fx: [{ t: "dmg", n: 5, hits: 2 }] } },
  { id: "sweep", name: "Ash Sweep", cost: 1, kind: "attack", rarity: "common", target: "all", icon: "wave", hue: 24,
    text: "Deal 5 damage to ALL enemies.", fx: [{ t: "dmgAll", n: 5 }],
    up: { text: "Deal 7 damage to ALL enemies.", fx: [{ t: "dmgAll", n: 7 }] } },
  { id: "brace", name: "Brace Up", cost: 1, kind: "skill", rarity: "common", target: "self", icon: "shield", hue: 200,
    text: "Gain 7 Block. Draw 1 card.", fx: [{ t: "block", n: 7 }, { t: "draw", n: 1 }],
    up: { text: "Gain 9 Block. Draw 1 card.", fx: [{ t: "block", n: 9 }, { t: "draw", n: 1 }] } },
  { id: "trip", name: "Tripwire", cost: 1, kind: "skill", rarity: "common", target: "enemy", icon: "snare", hue: 150,
    text: "Apply 2 Weak. Gain 4 Block.", fx: [{ t: "weak", n: 2 }, { t: "block", n: 4 }],
    up: { text: "Apply 3 Weak. Gain 5 Block.", fx: [{ t: "weak", n: 3 }, { t: "block", n: 5 }] } },
  { id: "expose", name: "Expose Seam", cost: 1, kind: "skill", rarity: "common", target: "enemy", icon: "eye", hue: 280,
    text: "Apply 2 Vulnerable.", fx: [{ t: "vuln", n: 2 }],
    up: { text: "Apply 3 Vulnerable.", fx: [{ t: "vuln", n: 3 }] } },
  { id: "stoke", name: "Stoke", cost: 0, kind: "skill", rarity: "common", target: "self", icon: "flame", hue: 40,
    text: "Gain 1 Energy. Exhaust.", fx: [{ t: "energy", n: 1 }], exhaust: true,
    up: { text: "Gain 2 Energy. Exhaust.", fx: [{ t: "energy", n: 2 }], exhaust: true } },
  { id: "pommel", name: "Pommel Jab", cost: 1, kind: "attack", rarity: "common", target: "enemy", icon: "fist", hue: 12,
    text: "Deal 7 damage. Draw 1 card.", fx: [{ t: "dmg", n: 7 }, { t: "draw", n: 1 }],
    up: { text: "Deal 9 damage. Draw 1 card.", fx: [{ t: "dmg", n: 9 }, { t: "draw", n: 1 }] } },
  { id: "venomtips", name: "Venom Tips", cost: 1, kind: "skill", rarity: "common", target: "enemy", icon: "drop", hue: 120,
    text: "Apply 4 Poison.", fx: [{ t: "poison", n: 4 }],
    up: { text: "Apply 6 Poison.", fx: [{ t: "poison", n: 6 }] } },
  { id: "shrug", name: "Shrug It Off", cost: 1, kind: "skill", rarity: "common", target: "self", icon: "wind", hue: 190,
    text: "Gain 6 Block. Draw 1 card.", fx: [{ t: "block", n: 6 }, { t: "draw", n: 1 }],
    up: { text: "Gain 8 Block. Draw 1 card.", fx: [{ t: "block", n: 8 }, { t: "draw", n: 1 }] } },
  { id: "heavy", name: "Heavy Maul", cost: 2, kind: "attack", rarity: "common", target: "enemy", icon: "hammer", hue: 8,
    text: "Deal 14 damage.", fx: [{ t: "dmg", n: 14 }],
    up: { text: "Deal 18 damage.", fx: [{ t: "dmg", n: 18 }] } },
  { id: "secondwind", name: "Second Wind", cost: 1, kind: "skill", rarity: "common", target: "self", icon: "wind", hue: 170,
    text: "Heal 4 HP. Exhaust.", fx: [{ t: "heal", n: 4 }], exhaust: true,
    up: { text: "Heal 7 HP. Exhaust.", fx: [{ t: "heal", n: 7 }], exhaust: true } },
  // ---- uncommons: plans start here ----
  { id: "wildfire", name: "Wildfire", cost: 1, kind: "skill", rarity: "uncommon", target: "all", icon: "flame", hue: 28,
    text: "Apply 2 Burn to ALL enemies.", fx: [{ t: "burnAll", n: 2 }],
    up: { text: "Apply 3 Burn to ALL enemies.", fx: [{ t: "burnAll", n: 3 }] } },
  { id: "detonate", name: "Detonate", cost: 1, kind: "attack", rarity: "uncommon", target: "enemy", icon: "burst", hue: 0,
    text: "Deal 3x the target's Burn as damage. Remove its Burn.",
    fx: [{ t: "detonate", n: 3 }],
    up: { text: "Deal 4x the target's Burn as damage. Remove its Burn.", fx: [{ t: "detonate", n: 4 }] } },
  { id: "bulwark", name: "Bulwark Slam", cost: 2, kind: "attack", rarity: "uncommon", target: "enemy", icon: "shield", hue: 220,
    text: "Deal damage equal to your Block.", fx: [{ t: "blockDmg", n: 1 }],
    up: { text: "Gain 5 Block. Deal damage equal to your Block.", fx: [{ t: "block", n: 5 }, { t: "blockDmg", n: 1 }] } },
  { id: "flurry", name: "Flurry of Coals", cost: 1, kind: "attack", rarity: "uncommon", target: "enemy", icon: "fangs", hue: 32,
    text: "Deal 2 damage 4 times.", fx: [{ t: "dmg", n: 2, hits: 4 }],
    up: { text: "Deal 3 damage 4 times.", fx: [{ t: "dmg", n: 3, hits: 4 }] } },
  { id: "adrenaline", name: "Adrenaline", cost: 0, kind: "skill", rarity: "uncommon", target: "self", icon: "bolt", hue: 52,
    text: "Gain 1 Energy. Draw 2 cards. Exhaust.", fx: [{ t: "energy", n: 1 }, { t: "draw", n: 2 }], exhaust: true,
    up: { text: "Gain 2 Energy. Draw 2 cards. Exhaust.", fx: [{ t: "energy", n: 2 }, { t: "draw", n: 2 }], exhaust: true } },
  { id: "ironwill", name: "Iron Will", cost: 1, kind: "power", rarity: "uncommon", target: "self", icon: "shield", hue: 230,
    text: "Power: at the start of your turn, gain 3 Block.", fx: [{ t: "power", id: "ironwill", n: 3 }],
    up: { text: "Power: at the start of your turn, gain 4 Block.", fx: [{ t: "power", id: "ironwill", n: 4 }] } },
  { id: "kindledheart", name: "Kindled Heart", cost: 1, kind: "power", rarity: "uncommon", target: "self", icon: "heart", hue: 340,
    text: "Power: your Burn ticks deal +1 damage.", fx: [{ t: "power", id: "kindledheart", n: 1 }],
    up: { text: "Power: your Burn ticks deal +2 damage.", fx: [{ t: "power", id: "kindledheart", n: 2 }] } },
  { id: "siphon", name: "Siphon Venom", cost: 1, kind: "attack", rarity: "uncommon", target: "enemy", icon: "drop", hue: 100,
    text: "Deal 5 damage. Heal HP equal to half the target's Poison.", fx: [{ t: "dmg", n: 5 }, { t: "siphon", n: 1 }],
    up: { text: "Deal 7 damage. Heal HP equal to half the target's Poison.", fx: [{ t: "dmg", n: 7 }, { t: "siphon", n: 1 }] } },
  { id: "caltrops", name: "Caltrop Field", cost: 1, kind: "power", rarity: "uncommon", target: "self", icon: "spikes", hue: 260,
    text: "Power: whenever an enemy attacks you, it takes 3 damage.", fx: [{ t: "power", id: "caltrops", n: 3 }],
    up: { text: "Power: whenever an enemy attacks you, it takes 5 damage.", fx: [{ t: "power", id: "caltrops", n: 5 }] } },
  { id: "warchant", name: "War Chant", cost: 1, kind: "skill", rarity: "uncommon", target: "self", icon: "horn", hue: 44,
    text: "Gain 2 Strength.", fx: [{ t: "strength", n: 2 }],
    up: { text: "Gain 3 Strength.", fx: [{ t: "strength", n: 3 }] } },
  { id: "feint", name: "Feint and Cut", cost: 1, kind: "attack", rarity: "uncommon", target: "enemy", icon: "sword", hue: 300,
    text: "Deal 6 damage. Apply 1 Weak and 1 Vulnerable.", fx: [{ t: "dmg", n: 6 }, { t: "weak", n: 1 }, { t: "vuln", n: 1 }],
    up: { text: "Deal 8 damage. Apply 1 Weak and 1 Vulnerable.", fx: [{ t: "dmg", n: 8 }, { t: "weak", n: 1 }, { t: "vuln", n: 1 }] } },
  // ---- rares: run-defining ----
  { id: "inferno", name: "Inferno Crown", cost: 2, kind: "power", rarity: "rare", target: "self", icon: "crown", hue: 20,
    text: "Power: at the end of your turn, apply 2 Burn to ALL enemies.", fx: [{ t: "power", id: "inferno", n: 2 }],
    up: { text: "Power: at the end of your turn, apply 3 Burn to ALL enemies.", fx: [{ t: "power", id: "inferno", n: 3 }] } },
  { id: "executioner", name: "Executioner", cost: 2, kind: "attack", rarity: "rare", target: "enemy", icon: "axe", hue: 355,
    text: "Deal 12 damage. Double it if the target is below half HP.", fx: [{ t: "execute", n: 12 }],
    up: { text: "Deal 16 damage. Double it if the target is below half HP.", fx: [{ t: "execute", n: 16 }] } },
  { id: "phoenix", name: "Phoenix Rebirth", cost: 2, kind: "skill", rarity: "rare", target: "self", icon: "phoenix", hue: 16,
    text: "Heal 12 HP. Gain 10 Block. Exhaust.", fx: [{ t: "heal", n: 12 }, { t: "block", n: 10 }], exhaust: true,
    up: { text: "Heal 16 HP. Gain 14 Block. Exhaust.", fx: [{ t: "heal", n: 16 }, { t: "block", n: 14 }], exhaust: true } },
  { id: "timewarp", name: "Borrowed Time", cost: 1, kind: "skill", rarity: "rare", target: "self", icon: "hourglass", hue: 265,
    text: "Draw 3 cards. Gain 1 Energy. Exhaust.", fx: [{ t: "draw", n: 3 }, { t: "energy", n: 1 }], exhaust: true,
    up: { cost: 0, text: "Draw 3 cards. Gain 1 Energy. Exhaust.", fx: [{ t: "draw", n: 3 }, { t: "energy", n: 1 }], exhaust: true } },
  { id: "cataclysm", name: "Cataclysm", cost: 3, kind: "attack", rarity: "rare", target: "all", icon: "burst", hue: 275,
    text: "Deal 18 damage to ALL enemies. Apply 2 Burn to ALL.", fx: [{ t: "dmgAll", n: 18 }, { t: "burnAll", n: 2 }],
    up: { text: "Deal 24 damage to ALL enemies. Apply 3 Burn to ALL.", fx: [{ t: "dmgAll", n: 24 }, { t: "burnAll", n: 3 }] } },
  { id: "mirrorplate", name: "Mirrorplate", cost: 2, kind: "power", rarity: "rare", target: "self", icon: "mirror", hue: 195,
    text: "Power: your Block no longer expires at end of turn.", fx: [{ t: "power", id: "mirrorplate", n: 1 }],
    up: { cost: 1, text: "Power: your Block no longer expires at end of turn.", fx: [{ t: "power", id: "mirrorplate", n: 1 }] } },
];

export const CARD_BY_ID = Object.fromEntries(CARD_POOL.map((c) => [c.id, c]));

// The 12-card opening deck: enough Slash/Guard to learn on, two Sparks so the
// Burn plan is visible from the first fight.
export function starterDeck() {
  const ids = ["slash", "slash", "slash", "slash", "guard", "guard", "guard", "guard",
    "spark", "spark", "heavy", "brace"];
  return ids.map((id, i) => makeCard(id, i));
}

let uidCounter = 1000;
export function makeCard(id, salt = 0) {
  return { uid: ++uidCounter + salt, id, upgraded: false };
}

// Resolve a deck entry into its displayable, playable form (upgrades applied).
export function cardView(entry) {
  const base = CARD_BY_ID[entry.id];
  if (!entry.upgraded) return { ...base, uid: entry.uid, upgraded: false };
  const up = base.up || {};
  return { ...base, ...up, uid: entry.uid, upgraded: true,
    name: base.name + "+", exhaust: up.exhaust ?? base.exhaust };
}

export const RARITY_WEIGHT = { common: 62, uncommon: 30, rare: 8 };
export function rollRewardCards(rng, count = 3, rareBoost = 0) {
  const pool = CARD_POOL.filter((c) => c.rarity !== "starter");
  const picked = [];
  while (picked.length < count) {
    let roll = rng() * 100;
    let rarity = "common";
    if (roll < RARITY_WEIGHT.rare + rareBoost) rarity = "rare";
    else if (roll < RARITY_WEIGHT.rare + rareBoost + RARITY_WEIGHT.uncommon) rarity = "uncommon";
    const options = pool.filter((c) => c.rarity === rarity && !picked.includes(c.id));
    if (!options.length) continue;
    picked.push(options[Math.floor(rng() * options.length)].id);
  }
  return picked;
}
