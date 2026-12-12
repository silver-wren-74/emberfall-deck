// Emberfall Deck — the combat engine. Energy, hand, draw/discard/exhaust
// piles, Block, Burn/Poison ticks, Weak/Vulnerable, Strength, powers and
// declared enemy intents. Pure state transitions: render.js draws the result,
// audio.js plays the queued sounds, floaters carry the damage numbers.
import { cardView } from "./cards.js";
import { encounterFor, spawnEnemy, declareIntent } from "./enemies.js";

export function shuffle(rng, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function startCombat(state, kind) {
  const { run, rng } = state;
  const enemies = encounterFor(run.floor, kind, rng).map((t) => spawnEnemy(t, rng, run.floor));
  enemies.forEach(declareIntent);
  const combat = {
    kind, enemies, turn: 1, energy: 3, maxEnergy: 3,
    drawPile: shuffle(rng, run.deck), hand: [], discardPile: [], exhaustPile: [],
    block: 0, strength: 0, weak: 0, vuln: 0, powers: {},
    over: false, won: false, cardsPlayed: 0,
  };
  state.combat = combat;
  // relic openers
  if (run.relics.includes("ironboots")) combat.block += 8;
  if (run.relics.includes("warhorn")) combat.strength += 1;
  if (run.relics.includes("bloodvial")) run.hp = Math.min(run.maxHp, run.hp + 2);
  if (run.relics.includes("embercore")) enemies.forEach((e) => { e.burn += 2; });
  drawCards(state, 5 + (run.relics.includes("swiftboots") ? 1 : 0));
  log(state, kind === "boss" ? "The Ash King rises. End the run — or he ends it."
    : kind === "elite" ? "An elite blocks the way. It carries a relic."
    : "Enemies ahead. Their intents are declared above their heads.");
  return combat;
}

export function log(state, text) {
  state.log.unshift(text);
  state.log = state.log.slice(0, 6);
}

export function floater(state, anchor, text, hue = 45, big = false) {
  state.floaters.push({ id: ++state.floaterSeq, anchor, text, hue, big, born: performance.now() });
}

export function drawCards(state, n) {
  const c = state.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discardPile.length) return;
      c.drawPile = shuffle(state.rng, c.discardPile);
      c.discardPile = [];
      log(state, "Discard pile shuffled back into the deck.");
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}

// Damage to an enemy: Strength and Vulnerable multiply, Block absorbs first.
export function damageEnemy(state, enemy, base, opts = {}) {
  const c = state.combat;
  let n = base + (opts.noStrength ? 0 : c.strength);
  if (enemy.vuln > 0 && !opts.raw) n = Math.floor(n * 1.5);
  n = Math.max(0, n);
  const blocked = Math.min(enemy.block, n);
  enemy.block -= blocked;
  const dealt = n - blocked;
  enemy.hp -= dealt;
  enemy.flash = 1; enemy.shake = 1;
  const idx = c.enemies.indexOf(enemy);
  floater(state, `enemy${idx}`, blocked && !dealt ? `Blocked ${blocked}` : `-${dealt}`, dealt >= 14 ? 0 : 42, dealt >= 14);
  state.sfx.push(dealt >= 14 ? "bigHit" : "hit");
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true; enemy.hp = 0;
    floater(state, `enemy${idx}`, "SLAIN", 130, true);
    log(state, `${enemy.name} crumbles to ash.`);
    state.sfx.push("kill");
  }
  checkCombatEnd(state);
  return dealt;
}

export function damagePlayer(state, base, attacker) {
  const { run } = state; const c = state.combat;
  let n = base;
  if (attacker && attacker.weak > 0) n = Math.floor(n * 0.75);
  if (c.vuln > 0) n = Math.floor(n * 1.5);
  const blocked = Math.min(c.block, n);
  c.block -= blocked;
  const dealt = n - blocked;
  run.hp -= dealt;
  floater(state, "hero", blocked && !dealt ? `Blocked ${blocked}` : `-${dealt}`, 0, dealt >= 12);
  state.sfx.push(dealt ? "hurt" : "block");
  // thorns: Caltrop Field power + Thornmail relic
  const thorns = (c.powers.caltrops || 0) + (run.relics.includes("thornmail") ? 2 : 0);
  if (attacker && thorns && !attacker.dead) damageEnemy(state, attacker, thorns, { noStrength: true, raw: true });
  if (run.hp <= 0) {
    if (run.relics.includes("phoenixfeather") && !run.featherUsed) {
      run.featherUsed = true;
      run.hp = Math.ceil(run.maxHp * 0.3);
      floater(state, "hero", "REBORN!", 36, true);
      log(state, "The Phoenix Feather burns — you rise at 30% HP.");
      state.sfx.push("heal");
    } else {
      run.hp = 0; c.over = true; c.won = false;
    }
  }
  return dealt;
}

function applyFx(state, fx, target) {
  const { run } = state; const c = state.combat;
  const living = c.enemies.filter((e) => !e.dead);
  switch (fx.t) {
    case "dmg": for (let h = 0; h < (fx.hits || 1); h++) if (target && !target.dead) damageEnemy(state, target, fx.n); break;
    case "dmgAll": living.forEach((e) => damageEnemy(state, e, fx.n)); break;
    case "execute": if (target) damageEnemy(state, target, target.hp * 2 <= target.maxHp ? fx.n * 2 : fx.n); break;
    case "blockDmg": if (target) damageEnemy(state, target, c.block, { noStrength: true }); break;
    case "detonate": if (target) { const burn = target.burn; target.burn = 0; damageEnemy(state, target, burn * fx.n, { noStrength: true }); } break;
    case "block": c.block += fx.n; floater(state, "hero", `+${fx.n} Block`, 210); state.sfx.push("block"); break;
    case "draw": drawCards(state, fx.n); break;
    case "energy": c.energy += fx.n; floater(state, "energy", `+${fx.n} Energy`, 48); state.sfx.push("energy"); break;
    case "heal": run.hp = Math.min(run.maxHp, run.hp + fx.n); floater(state, "hero", `+${fx.n} HP`, 130); state.sfx.push("heal"); break;
    case "strength": c.strength += fx.n; floater(state, "hero", `+${fx.n} Strength`, 20); break;
    case "burn": if (target) { target.burn += fx.n; floater(state, `enemy${c.enemies.indexOf(target)}`, `Burn ${target.burn}`, 24); } break;
    case "burnAll": living.forEach((e) => { e.burn += fx.n; }); floater(state, "enemy0", `Burn +${fx.n} ALL`, 24); break;
    case "poison": if (target) { target.poison += fx.n; floater(state, `enemy${c.enemies.indexOf(target)}`, `Poison ${target.poison}`, 120); } break;
    case "weak": if (target) { target.weak += fx.n; floater(state, `enemy${c.enemies.indexOf(target)}`, `Weak ${fx.n}`, 150); } break;
    case "vuln": if (target) { target.vuln += fx.n; floater(state, `enemy${c.enemies.indexOf(target)}`, `Vulnerable ${fx.n}`, 280); } break;
    case "siphon": if (target) { const heal = Math.floor(target.poison / 2); if (heal) { run.hp = Math.min(run.maxHp, run.hp + heal); floater(state, "hero", `+${heal} HP`, 130); } } break;
    case "power": c.powers[fx.id] = (c.powers[fx.id] || 0) + fx.n; floater(state, "hero", "Power!", 265, true); state.sfx.push("power"); break;
  }
}

export function canPlay(state, entry) {
  const view = cardView(entry);
  return !state.combat.over && view.cost <= state.combat.energy;
}

// Play a card from hand. Targeted cards need a living enemy index; the UI
// selects the card first, then the enemy — or keys 1-9 then a click.
export function playCard(state, uid, targetIdx) {
  const c = state.combat;
  const handIdx = c.hand.findIndex((e) => e.uid === uid);
  if (handIdx < 0 || c.over) return false;
  const entry = c.hand[handIdx];
  const view = cardView(entry);
  if (view.cost > c.energy) { log(state, `Not enough energy for ${view.name} (needs ${view.cost}).`); state.sfx.push("deny"); return false; }
  let target = null;
  if (view.target === "enemy") {
    target = c.enemies[targetIdx];
    if (!target || target.dead) return false;
  }
  c.energy -= view.cost;
  c.hand.splice(handIdx, 1);
  c.cardsPlayed += 1;
  state.lastPlayed = { uid, name: view.name, at: performance.now() };
  for (const fx of view.fx) applyFx(state, fx, target);
  if (view.kind === "power") { /* powers leave the deck for this combat */ }
  else if (view.exhaust) c.exhaustPile.push(entry);
  else c.discardPile.push(entry);
  log(state, `Played ${view.name}${target ? ` on ${target.name}` : ""}.`);
  checkCombatEnd(state);
  return true;
}

function tickStatuses(state, enemy) {
  const c = state.combat;
  if (enemy.burn > 0 && !enemy.dead) {
    const dmg = enemy.burn + (c.powers.kindledheart || 0);
    enemy.burn = Math.max(0, enemy.burn - 1);
    floater(state, `enemy${c.enemies.indexOf(enemy)}`, `Burn -${dmg}`, 24);
    damageEnemy(state, enemy, dmg, { noStrength: true, raw: true });
  }
  if (enemy.poison > 0 && !enemy.dead) {
    const dmg = enemy.poison;
    enemy.poison = Math.max(0, enemy.poison - 1);
    floater(state, `enemy${c.enemies.indexOf(enemy)}`, `Poison -${dmg}`, 120);
    damageEnemy(state, enemy, dmg, { noStrength: true, raw: true });
  }
  if (enemy.weak > 0) enemy.weak -= 1;
  if (enemy.vuln > 0) enemy.vuln -= 1;
}

// End turn: Inferno Crown burns, hand discards, enemies act on their declared
// intents one by one, then a fresh hand and full energy.
export function endTurn(state) {
  const c = state.combat;
  if (c.over) return;
  if (c.powers.inferno) c.enemies.filter((e) => !e.dead).forEach((e) => { e.burn += c.powers.inferno; });
  c.discardPile.push(...c.hand);
  c.hand = [];
  if (!c.powers.mirrorplate) c.block = 0;
  if (c.weak > 0) c.weak -= 1;
  if (c.vuln > 0) c.vuln -= 1;
  state.sfx.push("endTurn");
  for (const enemy of c.enemies) {
    if (enemy.dead || c.over) continue;
    tickStatuses(state, enemy);
    if (enemy.dead || c.over) continue;
    enemy.block = 0;
    const intent = enemy.intent;
    if (intent.kind === "attack") {
      for (let h = 0; h < (intent.hits || 1); h++) {
        if (c.over || enemy.dead) break;
        damagePlayer(state, intent.n, enemy);
      }
      log(state, `${enemy.name} attacks for ${intent.n}${intent.hits ? `x${intent.hits}` : ""}.`);
    } else if (intent.kind === "defend") {
      enemy.block += intent.n;
      floater(state, `enemy${c.enemies.indexOf(enemy)}`, `+${intent.n} Block`, 210);
      log(state, `${enemy.name} braces behind ${intent.n} Block.`);
    } else if (intent.kind === "buff") {
      enemy.strength += intent.n;
      floater(state, `enemy${c.enemies.indexOf(enemy)}`, `+${intent.n} Strength`, 20);
      log(state, `${enemy.name} grows stronger (+${intent.n} Strength).`);
    } else if (intent.kind === "debuff") {
      if (intent.weak) c.weak += intent.weak;
      if (intent.vuln) c.vuln += intent.vuln;
      floater(state, "hero", intent.label || "Hexed", 280);
      log(state, `${enemy.name} hexes you: ${intent.label}.`);
    } else if (intent.kind === "summon") {
      if (c.enemies.filter((e) => !e.dead).length < 3) {
        const imp = spawnEnemy("ashimp", state.rng, state.run.floor);
        declareIntent(imp);
        c.enemies.push(imp);
        floater(state, `enemy${c.enemies.length - 1}`, "Summoned!", 345);
        log(state, `${enemy.name} summons an Ash Imp.`);
      } else log(state, `${enemy.name} tries to summon, but the room is full.`);
    }
    declareIntent(enemy);
  }
  if (c.over) return;
  c.turn += 1;
  c.energy = c.maxEnergy;
  if (c.powers.ironwill) c.block += c.powers.ironwill;
  drawCards(state, 5);
  log(state, `Turn ${c.turn}. Energy refilled, 5 cards drawn.`);
}

export function checkCombatEnd(state) {
  const c = state.combat;
  if (!c || c.over) return;
  if (c.enemies.every((e) => e.dead)) { c.over = true; c.won = true; }
}
