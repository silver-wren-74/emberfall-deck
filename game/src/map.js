// Emberfall Deck — the branching map of rooms. Ten floors of choices
// (battle / elite / rest / shop / event / treasure) that converge on the
// Ash King: the road you pick IS the run, and it visibly ends.
export const ROOM_KINDS = {
  battle:   { label: "Battle",   icon: "sword",   hue: 14 },
  elite:    { label: "Elite",    icon: "skull",   hue: 350 },
  rest:     { label: "Rest",     icon: "campfire", hue: 130 },
  shop:     { label: "Shop",     icon: "coin",    hue: 46 },
  event:    { label: "Event",    icon: "question", hue: 275 },
  treasure: { label: "Treasure", icon: "chest",   hue: 38 },
  boss:     { label: "The Ash King", icon: "crown", hue: 0 },
};

const FLOOR_PLAN = [
  ["battle", "battle", "battle"],
  ["battle", "event", "battle", "shop"],
  ["battle", "rest", "battle", "elite"],
  ["event", "battle", "shop", "battle"],
  ["elite", "battle", "treasure", "battle"],
  ["battle", "event", "battle", "rest"],
  ["shop", "battle", "elite", "battle"],
  ["battle", "treasure", "battle", "event"],
  ["rest", "battle", "rest"],
  ["boss"],
];

// Build nodes with x/y in a 0..1 box (y=0 bottom) and edges to the floor
// above, each node reaching its nearest neighbours so routes braid.
export function generateMap(rng) {
  const floors = FLOOR_PLAN.map((kinds, f) => {
    const shuffled = [...kinds];
    if (f > 0 && f < FLOOR_PLAN.length - 1) {
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
    }
    return shuffled.map((kind, i) => ({
      id: `f${f}n${i}`, floor: f, kind,
      x: shuffled.length === 1 ? 0.5 : 0.14 + (0.72 * i) / (shuffled.length - 1) + (rng() - 0.5) * 0.05,
      y: f / (FLOOR_PLAN.length - 1),
      next: [], visited: false, cleared: false,
    }));
  });
  for (let f = 0; f < floors.length - 1; f++) {
    for (const node of floors[f]) {
      const above = [...floors[f + 1]].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(above[0].id);
      if (above[1] && Math.abs(above[1].x - node.x) < 0.34 && rng() < 0.75) node.next.push(above[1].id);
    }
    // guarantee every node above is reachable from somewhere
    for (const target of floors[f + 1]) {
      if (!floors[f].some((n) => n.next.includes(target.id))) {
        const nearest = [...floors[f]].sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target.id);
      }
    }
  }
  const nodes = floors.flat();
  return { floors, nodes, byId: Object.fromEntries(nodes.map((n) => [n.id, n])), currentId: null };
}

// Which rooms can be entered right now: floor 0 at the start, then only the
// edges out of the room you stand in.
export function reachableRooms(map) {
  if (!map.currentId) return map.floors[0].map((n) => n.id);
  return map.byId[map.currentId].next;
}
