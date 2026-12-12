// Emberfall Deck — rendering. One stage, every screen: title, the branching
// map, combat (deck / hand / energy / intents all on screen at once), reward
// draft, shop, rest, event, treasure and the run summary. Cards are DOM so
// text stays crisp; creatures are the SVG art from icons.js.
import { cardView, CARD_BY_ID } from "./cards.js";
import { intentLabel, INTENT_ICON } from "./enemies.js";
import { ROOM_KINDS, reachableRooms } from "./map.js";
import { RELIC_BY_ID } from "./relics.js";
import { icon, creatureSvg, heroSvg } from "./icons.js";
import { runScore } from "./run.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function cardHtml(view, opts = {}) {
  const kindLabel = { attack: "ATTACK", skill: "SKILL", power: "POWER" }[view.kind];
  const rarity = view.rarity.toUpperCase();
  return `<button class="card kind-${view.kind} rarity-${view.rarity} ${opts.selected ? "selected" : ""}
      ${opts.disabled ? "unplayable" : ""} ${opts.small ? "small" : ""}"
      ${opts.action ? `data-action="${opts.action}"` : ""} ${opts.uid ? `data-uid="${opts.uid}"` : ""}
      ${opts.cardId ? `data-card="${opts.cardId}"` : ""} style="--hue:${view.hue}"
      title="${esc(view.name)} — ${esc(view.text)}">
    <span class="card-cost">${view.cost}</span>
    <span class="card-name">${esc(view.name)}</span>
    <span class="card-art">${icon(view.icon, opts.small ? 34 : 46, `hsl(${view.hue} 90% 72%)`, 1.7)}</span>
    <span class="card-kind">${kindLabel} · ${rarity}${view.exhaust ? " · EXHAUST" : ""}</span>
    <span class="card-text">${esc(view.text)}</span>
    ${opts.key ? `<span class="card-key">${opts.key}</span>` : ""}
    ${opts.price != null ? `<span class="card-price">${icon("coin", 15)} ${opts.price}g</span>` : ""}
  </button>`;
}

function floatersHtml(state, anchor) {
  const now = performance.now();
  return state.floaters
    .filter((f) => f.anchor === anchor && now - f.born < 1400)
    .map((f, i) => `<span class="floater ${f.big ? "big" : ""}" style="color:hsl(${f.hue} 95% 72%);--i:${i}">${esc(f.text)}</span>`)
    .join("");
}

function statusPips(state, e) {
  const pips = [];
  if (e.block) pips.push(`<span class="pip block">${icon("shield", 14)} ${e.block}</span>`);
  if (e.burn) pips.push(`<span class="pip burn">${icon("flame", 14)} Burn ${e.burn}</span>`);
  if (e.poison) pips.push(`<span class="pip poison">${icon("drop", 14)} Poison ${e.poison}</span>`);
  if (e.weak) pips.push(`<span class="pip weak">Weak ${e.weak}</span>`);
  if (e.vuln) pips.push(`<span class="pip vuln">Vuln ${e.vuln}</span>`);
  if (e.strength) pips.push(`<span class="pip str">Str +${e.strength}</span>`);
  return pips.length ? `<div class="pips">${pips.join("")}</div>` : "";
}

function topBar(state) {
  const { run } = state;
  const relics = run.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return `<span class="relic" title="${esc(r.name)} — ${esc(r.text)}">${icon(r.icon, 18, `hsl(${r.hue} 90% 70%)`)}</span>`;
  }).join("");
  return `<header class="topbar">
    <span class="brand">${icon("flame", 20, "hsl(28 95% 62%)")} EMBERFALL DECK</span>
    <span class="stat hp">${icon("heart", 18, "#ff7a7a")} ${run.hp}/${run.maxHp} HP</span>
    <span class="stat gold">${icon("coin", 18, "#ffd34d")} ${run.gold} gold</span>
    <span class="stat">${icon("map", 18, "#9fd0ff")} Floor ${run.floor + 1}/10</span>
    <span class="stat">${icon("deck", 18, "#c9b8ff")} Deck ${run.deck.length} cards</span>
    <span class="relics">${relics}</span>
    <button class="mini-btn" data-action="toggle-deck">View deck (D)</button>
    <button class="mini-btn" data-action="toggle-help">Help (H)</button>
  </header>`;
}

function combatHtml(state) {
  const { run, combat: c } = state;
  const selected = c.hand.find((e) => e.uid === state.selectedUid);
  const selectedView = selected ? cardView(selected) : null;
  const targeting = selectedView && selectedView.target === "enemy";
  const enemies = c.enemies.map((e, i) => `
    <div class="enemy ${e.dead ? "dead" : ""} ${targeting && !e.dead ? "targetable" : ""} ${e.flash ? "flash" : ""}"
         data-action="enemy" data-idx="${i}">
      <div class="intent intent-${e.intent ? e.intent.kind : "none"}" title="Intent: ${e.intent ? e.intent.kind : ""}">
        ${e.dead ? "" : `${icon(INTENT_ICON[e.intent.kind], 22)}<b>${esc(intentLabel(e.intent))}</b>
        <small>${e.intent.kind === "attack" ? "attacks you" : e.intent.kind}</small>`}
      </div>
      <div class="creature-wrap">${creatureSvg(e.shape, e.hue, e.scale)}${floatersHtml(state, `enemy${i}`)}</div>
      <div class="enemy-name">${esc(e.name)}${e.elite ? " · ELITE" : ""}${e.boss ? " · BOSS" : ""}</div>
      <div class="hpbar"><span style="width:${Math.max(0, (e.hp / e.maxHp) * 100)}%"></span><b>${e.hp}/${e.maxHp}</b></div>
      ${statusPips(state, e)}
    </div>`).join("");
  const hand = c.hand.map((entry, i) => {
    const view = cardView(entry);
    return cardHtml(view, {
      uid: entry.uid, action: "card", key: i + 1,
      selected: entry.uid === state.selectedUid,
      disabled: view.cost > c.energy,
    });
  }).join("");
  const POWER_NAMES = { ironwill: "Iron Will", kindledheart: "Kindled Heart",
    caltrops: "Caltrop Field", inferno: "Inferno Crown", mirrorplate: "Mirrorplate" };
  const powers = Object.entries(c.powers).map(([id, n]) =>
    `<span class="pip power">${esc(POWER_NAMES[id] || id)} ${n}</span>`).join("");
  return `<section class="screen combat">
    <div class="arena">
      <div class="hero-side">
        <div class="creature-wrap hero-wrap">${heroSvg()}${floatersHtml(state, "hero")}</div>
        <div class="enemy-name">You — Ember Knight</div>
        <div class="hpbar hero-hp"><span style="width:${(run.hp / run.maxHp) * 100}%"></span><b>${run.hp}/${run.maxHp}</b></div>
        <div class="pips">
          ${c.block ? `<span class="pip block">${icon("shield", 14)} Block ${c.block}</span>` : ""}
          ${c.strength ? `<span class="pip str">Str +${c.strength}</span>` : ""}
          ${c.weak ? `<span class="pip weak">Weak ${c.weak}</span>` : ""}
          ${c.vuln ? `<span class="pip vuln">Vuln ${c.vuln}</span>` : ""}
          ${powers}
        </div>
      </div>
      <div class="enemies">${enemies}</div>
    </div>
    <div class="combat-log">${state.log.slice(0, 3).map((l) => `<div>${esc(l)}</div>`).join("")}</div>
    <div class="hand-row">
      <div class="pile" title="Draw pile">${icon("deck", 30, "#c9b8ff")}<b>${c.drawPile.length}</b><small>DECK</small></div>
      <div class="energy-orb" title="Energy">${icon("energy", 26, "#ffe27a")}<b>${c.energy}/${c.maxEnergy}</b><small>ENERGY</small>${floatersHtml(state, "energy")}</div>
      <div class="hand">${hand || `<div class="empty-hand">Hand empty — end your turn.</div>`}</div>
      <div class="turn-box">
        <div class="turn-label">TURN ${c.turn}</div>
        <button class="end-turn" data-action="end-turn">END TURN<br><small>Space</small></button>
        <div class="pile small-pile" title="Discard / exhaust">${icon("discard", 20, "#8fa3bf")}<b>${c.discardPile.length}</b><small>DISCARD</small></div>
      </div>
    </div>
    ${targeting ? `<div class="target-hint">Choose a target for ${esc(selectedView.name)} — click an enemy (Esc cancels)</div>` : ""}
  </section>`;
}

function mapHtml(state) {
  const { run } = state;
  const reachable = reachableRooms(run.map);
  const W = 1120, H = 588;
  const pos = (n) => ({ x: 56 + n.x * (W - 112), y: H - 34 - n.y * (H - 78) });
  const edges = run.map.nodes.flatMap((n) => n.next.map((id) => {
    const a = pos(n), b = pos(run.map.byId[id]);
    const live = reachable.includes(id) && (run.map.currentId === n.id || !run.map.currentId);
    return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="edge ${live ? "live" : ""} ${n.cleared ? "walked" : ""}"/>`;
  })).join("");
  const nodes = run.map.nodes.map((n) => {
    const p = pos(n);
    const kind = ROOM_KINDS[n.kind];
    const stateCls = n.id === run.map.currentId ? "current" : reachable.includes(n.id) ? "reachable"
      : n.cleared ? "cleared" : "locked";
    return `<button class="map-node ${stateCls} kind-${n.kind}" style="left:${p.x}px;top:${p.y}px;--hue:${kind.hue}"
        data-action="room" data-id="${n.id}" ${stateCls !== "reachable" ? "disabled" : ""}
        title="${kind.label} — floor ${n.floor + 1}">
      ${icon(kind.icon, n.kind === "boss" ? 34 : 24, `hsl(${kind.hue} 90% 72%)`)}
      <small>${kind.label}</small>
    </button>`;
  }).join("");
  return `<section class="screen map-screen">
    <h2>Choose your road — 10 floors to the Ash King</h2>
    <p class="sub">Glowing rooms are reachable. Elites drop relics, rests heal or upgrade,
      shops sell cards, events gamble. The crown at the top ends the run.</p>
    <div class="map-board" style="width:${W}px;height:${H}px">
      <svg class="map-edges" width="${W}" height="${H}">${edges}</svg>${nodes}
    </div>
  </section>`;
}

function rewardHtml(state) {
  const r = state.reward;
  const cards = r.choices.map((id) => cardHtml(cardView({ uid: 0, id, upgraded: false }),
    { action: "draft", cardId: id })).join("");
  return `<section class="screen center-screen">
    <h2>Victory! +${r.gold} gold</h2>
    ${r.relic ? `<p class="relic-banner">${icon(r.relic.icon, 24, `hsl(${r.relic.hue} 90% 70%)`)}
      Relic claimed: <b>${esc(r.relic.name)}</b> — ${esc(r.relic.text)}</p>` : ""}
    <p class="sub">Draft 1 card into your deck (${state.run.deck.length} cards), or skip to keep it lean.</p>
    <div class="draft-row">${cards}</div>
    <button class="big-btn ghost" data-action="skip-draft">Skip — keep the deck lean</button>
    <p class="sub">Combos to hunt: stack Burn, then Detonate it · Expose Seam before a Heavy Maul ·
      Block up, then Bulwark Slam · Adrenaline into a full hand.</p>
  </section>`;
}

function shopHtml(state) {
  const s = state.shop;
  const cards = s.cards.map((item, i) => item.sold
    ? `<div class="sold-slot">SOLD</div>`
    : cardHtml(cardView({ uid: 0, id: item.id, upgraded: false }),
        { action: "buy-card", cardId: String(i), price: item.price, disabled: state.run.gold < item.price })).join("");
  return `<section class="screen center-screen">
    <h2>The Ember Market — you hold ${state.run.gold} gold</h2>
    <p class="sub">Buy cards, claim a relic, thin the deck, or patch your wounds.</p>
    <div class="draft-row">${cards}
      ${s.relic && !s.relic.sold ? `<button class="relic-card" data-action="buy-relic">
        ${icon(s.relic.icon, 44, `hsl(${s.relic.hue} 90% 70%)`)}
        <b>${esc(s.relic.name)}</b><span>${esc(s.relic.text)}</span>
        <span class="card-price">${icon("coin", 15)} ${s.relic.price}g</span></button>`
      : `<div class="sold-slot">${s.relic ? "SOLD" : "No relic"}</div>`}
    </div>
    <div class="choice-row">
      <button class="big-btn" data-action="shop-remove" ${s.removeUsed || state.run.gold < s.removePrice ? "disabled" : ""}>
        Remove a card — ${s.removePrice}g</button>
      <button class="big-btn" data-action="shop-heal" ${s.healUsed || state.run.gold < s.healPrice ? "disabled" : ""}>
        Heal 20 HP — ${s.healPrice}g</button>
      <button class="big-btn ghost" data-action="leave-room">Leave shop</button>
    </div>
    ${state.shopMsg ? `<p class="event-result">${esc(state.shopMsg)}</p>` : ""}
  </section>`;
}

function restHtml(state) {
  const upgradable = state.run.deck.filter((c) => !c.upgraded);
  return `<section class="screen center-screen">
    <h2>${icon("campfire", 30, "#8be08b")} Rest by the coals</h2>
    <p class="sub">HP ${state.run.hp}/${state.run.maxHp}. Heal, or hammer one card into its stronger + form.</p>
    <div class="choice-row">
      <button class="big-btn" data-action="rest-heal">Heal ${Math.ceil(state.run.maxHp * 0.3)} HP</button>
      <button class="big-btn" data-action="rest-upgrade" ${upgradable.length ? "" : "disabled"}>Upgrade a card</button>
    </div>
    ${state.restPicking ? `<div class="deck-grid">${upgradable.map((entry) =>
      cardHtml(cardView(entry), { action: "rest-upgrade-pick", uid: entry.uid, small: true })).join("")}</div>` : ""}
  </section>`;
}

function eventHtml(state) {
  const ev = state.event;
  return `<section class="screen center-screen">
    <h2>${icon("question", 30, "#c9a8ff")} ${esc(ev.title)}</h2>
    <p class="event-text">${esc(ev.text)}</p>
    ${state.eventResult
      ? `<p class="event-result">${esc(state.eventResult)}</p>
         <button class="big-btn" data-action="leave-room">Continue up the map</button>`
      : `<div class="choice-col">${ev.choices.map((ch, i) =>
          `<button class="big-btn choice" data-action="event-choice" data-idx="${i}">${esc(ch.label)}</button>`).join("")}</div>`}
  </section>`;
}

function treasureHtml(state) {
  const t = state.treasure;
  return `<section class="screen center-screen">
    <h2>${icon("chest", 34, "#ffd34d")} Treasure room</h2>
    <p class="event-text">+${t.gold} gold${t.relic ? ` and the <b>${esc(t.relic.name)}</b> — ${esc(t.relic.text)}` : ""}.</p>
    <button class="big-btn" data-action="leave-room">Pocket it and climb</button>
  </section>`;
}

function titleHtml(state) {
  return `<section class="screen title-screen">
    <div class="title-art">${heroSvg()}${creatureSvg("king", 0, 1.35)}</div>
    <h1>EMBERFALL<br>DECK</h1>
    <p class="tagline">A roguelike deckbuilder: draft 30 cards into combos, read enemy
      intents, and climb a branching 10-floor map to kill the Ash King — or burn trying.</p>
    <div class="title-rules">
      <span>${icon("energy", 18, "#ffe27a")} 3 energy a turn</span>
      <span>${icon("deck", 18, "#c9b8ff")} draw 5, draft 1 of 3</span>
      <span>${icon("sword", 18, "#ff9a7a")} intents declared a turn ahead</span>
      <span>${icon("map", 18, "#9fd0ff")} elites · shops · rests · events</span>
    </div>
    <button class="big-btn start-btn" data-action="start-run">Begin the climb (Enter)</button>
    <p class="controls">Mouse: click a card, then its target · Keys 1-9 play cards ·
      Space ends turn · D deck · M map · H help · Seed ${state.run.seed}</p>
  </section>`;
}

function summaryHtml(state) {
  const { run } = state;
  return `<section class="screen center-screen summary">
    <h2 class="${run.victory ? "win" : "lose"}">${run.victory ? "THE ASH KING FALLS" : "THE EMBER DIES"}</h2>
    <p class="event-text">${run.victory
      ? "Ten floors, one deck, a crown in the cinders. The run is yours."
      : `You fell on floor ${run.floor + 1}. The deck remembers; shuffle and climb again.`}</p>
    <div class="score-grid">
      <span>Score<b>${runScore(run)}</b></span>
      <span>Floors<b>${run.floor + 1}/10</b></span>
      <span>Elites slain<b>${run.elitesSlain}</b></span>
      <span>Cards drafted<b>${run.cardsDrafted}</b></span>
      <span>Deck size<b>${run.deck.length}</b></span>
      <span>Relics<b>${run.relics.length}</b></span>
      <span>Gold kept<b>${run.gold}</b></span>
      <span>HP left<b>${run.hp}/${run.maxHp}</b></span>
    </div>
    <button class="big-btn start-btn" data-action="start-run">New run — new seed (Enter)</button>
  </section>`;
}

function deckOverlayHtml(state) {
  const counts = {};
  for (const entry of state.run.deck) {
    const view = cardView(entry);
    counts[view.name] = counts[view.name] || { view, n: 0 };
    counts[view.name].n += 1;
  }
  const cards = Object.values(counts)
    .sort((a, b) => a.view.cost - b.view.cost || a.view.name.localeCompare(b.view.name))
    .map(({ view, n }) => `<div class="deck-cell">${cardHtml(view, { small: true })}<span class="deck-count">x${n}</span></div>`)
    .join("");
  return `<div class="overlay"><div class="overlay-box">
    <h2>Your deck — ${state.run.deck.length} cards</h2>
    <div class="deck-grid">${cards}</div>
    <button class="big-btn" data-action="toggle-deck">Close (D / Esc)</button>
  </div></div>`;
}

function helpOverlayHtml() {
  return `<div class="overlay"><div class="overlay-box help-box">
    <h2>How to play Emberfall Deck</h2>
    <ul>
      <li><b>Goal:</b> climb 10 floors of branching rooms and kill the Ash King at the top.</li>
      <li><b>Combat:</b> 3 energy per turn, draw 5 cards. Click a card (or press 1-9), then click its target enemy. Space ends the turn.</li>
      <li><b>Intents:</b> the bubble over each enemy declares its next move — attack damage, Block, buff, hex or summon. Plan around it.</li>
      <li><b>Statuses:</b> Burn ticks at the enemy's turn start and fades; Poison ticks and fades slower; Weak cuts attack damage 25%; Vulnerable adds 50% damage taken; Block absorbs damage and expires.</li>
      <li><b>Combos:</b> stack Burn then Detonate it; gain Block then Bulwark Slam; Expose Seam before a Heavy Maul; Adrenaline into a full hand.</li>
      <li><b>Drafting:</b> after each fight pick 1 of 3 cards (or skip). Elites drop relics. Rests heal or upgrade. Shops sell and thin. Events gamble.</li>
      <li><b>Keys:</b> 1-9 cards · Space end turn · D deck · H help · Esc cancel/close.</li>
    </ul>
    <button class="big-btn" data-action="toggle-help">Close (H / Esc)</button>
  </div></div>`;
}

export function render(state, root) {
  let body = "";
  switch (state.screen) {
    case "title": body = titleHtml(state); break;
    case "map": body = mapHtml(state); break;
    case "combat": body = combatHtml(state); break;
    case "reward": body = rewardHtml(state); break;
    case "shop": body = shopHtml(state); break;
    case "rest": body = restHtml(state); break;
    case "event": body = eventHtml(state); break;
    case "treasure": body = treasureHtml(state); break;
    case "summary": body = summaryHtml(state); break;
    default: body = titleHtml(state);
  }
  root.innerHTML = `${state.screen === "title" ? "" : topBar(state)}${body}
    ${state.showDeck ? deckOverlayHtml(state) : ""}
    ${state.showHelp ? helpOverlayHtml() : ""}`;
}
