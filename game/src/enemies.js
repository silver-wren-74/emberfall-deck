// Emberfall Deck — enemies and their intent cycles. An intent is always
// declared a turn ahead (attack for N, defend, buff, debuff, summon) so the
// player plans around it: that readable promise is the heart of the game.
export const ENEMY_TYPES = {
  ashimp: { name: "Ash Imp", hp: [24, 30], hue: 18, shape: "imp", scale: 0.92,
    cycle: [{ kind: "attack", n: 6 }, { kind: "attack", n: 6 }, { kind: "buff", n: 2, label: "+2 Str" }] },
  cinderrat: { name: "Cinder Rat", hp: [18, 24], hue: 32, shape: "rat", scale: 0.8,
    cycle: [{ kind: "attack", n: 4, hits: 2 }, { kind: "debuff", label: "Weak", weak: 1 }, { kind: "attack", n: 7 }] },
  slagbrute: { name: "Slag Brute", hp: [44, 52], hue: 8, shape: "brute", scale: 1.18,
    cycle: [{ kind: "attack", n: 11 }, { kind: "defend", n: 10 }, { kind: "attack", n: 14 }] },
  sootwitch: { name: "Soot Witch", hp: [30, 36], hue: 275, shape: "witch", scale: 1.0,
    cycle: [{ kind: "debuff", label: "Vuln", vuln: 2 }, { kind: "attack", n: 8 }, { kind: "defend", n: 8 }] },
  emberhound: { name: "Ember Hound", hp: [28, 34], hue: 26, shape: "hound", scale: 0.98,
    cycle: [{ kind: "attack", n: 5, hits: 2 }, { kind: "attack", n: 9 }, { kind: "buff", n: 1, label: "+1 Str" }] },
  glasswraith: { name: "Glass Wraith", hp: [34, 40], hue: 195, shape: "wraith", scale: 1.05,
    cycle: [{ kind: "attack", n: 9 }, { kind: "defend", n: 12 }, { kind: "attack", n: 6, hits: 2 }] },
  kilngolem: { name: "Kiln Golem", hp: [58, 66], hue: 40, shape: "golem", scale: 1.28,
    cycle: [{ kind: "defend", n: 14 }, { kind: "attack", n: 13 }, { kind: "attack", n: 13 }, { kind: "buff", n: 2, label: "+2 Str" }] },
  pyremother: { name: "Pyre Mother", hp: [40, 46], hue: 345, shape: "witch", scale: 1.12,
    cycle: [{ kind: "summon", label: "Summon" }, { kind: "attack", n: 8 }, { kind: "defend", n: 10 }] },
  // elites: bigger, meaner cycles, drop a relic
  forgeknight: { name: "Forge Knight", hp: [86, 94], hue: 220, shape: "knight", scale: 1.12, elite: true,
    cycle: [{ kind: "attack", n: 12 }, { kind: "defend", n: 16 }, { kind: "attack", n: 7, hits: 3 }, { kind: "buff", n: 2, label: "+2 Str" }] },
  stormserpent: { name: "Storm Serpent", hp: [78, 86], hue: 160, shape: "serpent", scale: 1.12, elite: true,
    cycle: [{ kind: "attack", n: 6, hits: 3 }, { kind: "debuff", label: "Weak+Vuln", weak: 1, vuln: 1 }, { kind: "attack", n: 16 }] },
  // the run-ender at the top of the map
  ashking: { name: "The Ash King", hp: [150, 150], hue: 0, shape: "king", scale: 1.22, boss: true,
    cycle: [{ kind: "attack", n: 14 }, { kind: "summon", label: "Summon" }, { kind: "defend", n: 18 },
      { kind: "attack", n: 9, hits: 2 }, { kind: "buff", n: 3, label: "+3 Str" }, { kind: "attack", n: 20 }] },
};

export function spawnEnemy(typeId, rng, floor) {
  const def = ENEMY_TYPES[typeId];
  const hp = Math.round(def.hp[0] + rng() * (def.hp[1] - def.hp[0]) + floor * 1.2);
  return {
    typeId, name: def.name, hue: def.hue, shape: def.shape, scale: def.scale,
    elite: !!def.elite, boss: !!def.boss,
    maxHp: hp, hp, block: 0, strength: 0,
    burn: 0, poison: 0, weak: 0, vuln: 0,
    cycle: def.cycle, step: Math.floor(rng() * def.cycle.length),
    intent: null, flash: 0, shake: 0, dead: false,
  };
}

// Pick the next declared intent. Attack numbers include Strength so the
// bubble never lies about what is coming.
export function declareIntent(enemy) {
  const move = enemy.cycle[enemy.step % enemy.cycle.length];
  enemy.step += 1;
  const intent = { ...move };
  if (intent.kind === "attack") intent.n = move.n + enemy.strength;
  enemy.intent = intent;
  return intent;
}

export function intentLabel(intent) {
  if (!intent) return "?";
  switch (intent.kind) {
    case "attack": return intent.hits ? `${intent.n}x${intent.hits}` : `${intent.n}`;
    case "defend": return `${intent.n}`;
    case "buff": return intent.label || "Buff";
    case "debuff": return intent.label || "Hex";
    case "summon": return "Summon";
    default: return intent.kind;
  }
}

export const INTENT_ICON = { attack: "sword", defend: "shield", buff: "arrowup", debuff: "hex", summon: "portal" };

// Encounter tables by depth: early floors teach, late floors combine.
export function encounterFor(floor, kind, rng) {
  if (kind === "boss") return ["ashking"];
  if (kind === "elite") return [rng() < 0.5 ? "forgeknight" : "stormserpent"];
  const early = [["ashimp"], ["cinderrat", "cinderrat"], ["emberhound"], ["ashimp", "cinderrat"]];
  const mid = [["slagbrute"], ["sootwitch", "ashimp"], ["emberhound", "emberhound"], ["glasswraith"], ["pyremother"]];
  const late = [["kilngolem"], ["slagbrute", "sootwitch"], ["glasswraith", "emberhound"], ["pyremother", "ashimp"], ["slagbrute", "glasswraith"]];
  const table = floor <= 2 ? early : floor <= 5 ? mid : late;
  return table[Math.floor(rng() * table.length)];
}
