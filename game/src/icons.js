// Emberfall Deck — original inline SVG art: card icons, room icons and the
// creature silhouettes. Drawn from primitives in code, no image files, so
// every enemy, intent and card reads at a glance even shrunk to a thumbnail.
const PATHS = {
  sword: "M14 3l7 7-9.5 9.5a2.1 2.1 0 0 1-3-3L14 3z M5 15l4 4 M3.5 20.5l2-2",
  shield: "M12 3l7 2.5v6c0 4.5-3 7.5-7 9.5C8 19 5 16 5 11.5v-6L12 3z M12 7v9",
  flame: "M12 3c1 3.5-3 5-3 8.5A4.5 4.5 0 0 0 13.5 16 4.5 4.5 0 0 0 18 11.5c0-2-1-3.5-2-5-.3 1.2-1 2-2 2.5C14.5 6.5 13.5 4.5 12 3z M9.5 21h5",
  fangs: "M6 4c.5 6 1.5 10 3.5 13C10.5 12 10 7.5 9 4H6z M18 4c-.5 6-1.5 10-3.5 13C13.5 12 14 7.5 15 4h3z",
  wave: "M3 9c3-3 6-3 9 0s6 3 9 0 M3 15c3-3 6-3 9 0s6 3 9 0",
  snare: "M12 12m-6 0a6 6 0 1 0 12 0a6 6 0 1 0-12 0 M12 6V3 M9 3h6 M12 18v3",
  eye: "M2.5 12C5 6.5 8.5 4.5 12 4.5s7 2 9.5 7.5C19 17.5 15.5 19.5 12 19.5S5 17.5 2.5 12z M12 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0",
  fist: "M7 11V6.5A1.5 1.5 0 0 1 10 6V5a1.5 1.5 0 0 1 3 0v1a1.5 1.5 0 0 1 3 0v6c0 5-2.5 8-6 8S4 16.5 4 13v-1a3 3 0 0 1 3-1z",
  drop: "M12 3.5c3 4.5 6 8 6 11a6 6 0 1 1-12 0c0-3 3-6.5 6-11z",
  wind: "M3 8h10a3 3 0 1 0-3-3 M2 13h14a3 3 0 1 1-3 3 M4 18h7",
  hammer: "M13 4l7 7-2.5 2.5-7-7L13 4z M11 9L4.5 15.5a2 2 0 1 0 3 3L14 12",
  burst: "M12 2v5 M12 17v5 M2 12h5 M17 12h5 M5 5l3.5 3.5 M15.5 15.5L19 19 M19 5l-3.5 3.5 M8.5 15.5L5 19",
  bolt: "M13 2L4.5 13.5H11L9.5 22 19 10h-6.5L13 2z",
  heart: "M12 20.5S4 15.5 4 9.8A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.8c0 5.7-8 10.7-8 10.7z",
  spikes: "M4 20l2-9 3 6 3-11 3 11 3-6 2 9H4z",
  horn: "M4 10v4l11 5V5L4 10z M18 9a4.5 4.5 0 0 1 0 6 M7 14v5a2 2 0 0 0 4 0v-3.5",
  crown: "M3.5 18h17 M4 18L3 8l5.5 4L12 5l3.5 7L21 8l-1 10H4z",
  axe: "M14 4c3.5 1 6 4 6.5 8L14 14.5 11.5 12 14 4z M12 11L4 19a1.8 1.8 0 1 0 2.5 2.5L14.5 14",
  phoenix: "M12 21c-4-2-6-5.5-6-9 2 .5 3.5 0 4.5-1.5C10 7 9.5 4 12 2c2.5 2 2 5 1.5 8.5C14.5 12 16 12.5 18 12c0 3.5-2 7-6 9z",
  hourglass: "M6 3h12 M6 21h12 M7 3c0 5 5 6 5 9s-5 4-5 9 M17 3c0 5-5 6-5 9s5 4 5 9",
  mirror: "M12 3a7 9 0 1 0 0 18 7 9 0 1 0 0-18z M9 8l4 5 M7.5 11l3 3.5",
  skull: "M12 3a8 8 0 0 1 8 8c0 3-1.5 4.5-3 5.5V20h-10v-3.5C5.5 15.5 4 14 4 11a8 8 0 0 1 8-8z M9 12m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0 M15 12m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0",
  campfire: "M5 20l14-5 M19 20L5 15 M12 4c.8 2.8-2.4 4-2.4 6.8A3.6 3.6 0 0 0 13.2 14 3.6 3.6 0 0 0 16.8 10c0-1.6-.8-2.8-1.6-4-.2 1-.8 1.6-1.6 2C14 6 13.2 4.8 12 4z",
  coin: "M12 12m-8.5 0a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0-17 0 M12 7.5v9 M14.8 9.2c-.7-1-4.9-1.2-4.9.8 0 2.3 5.2 1.2 5.2 3.4 0 2.1-4.4 1.9-5.4.7",
  question: "M9.5 9.5A2.8 2.8 0 1 1 12 12.3V15 M12 18.6h.01",
  chest: "M4 10h16v9H4z M4 10c0-3 3.5-5 8-5s8 2 8 5 M4 13.5h16 M10.5 13.5h3v3h-3z",
  arrowup: "M12 20V5 M5.5 11.5L12 5l6.5 6.5",
  hex: "M12 3l7.5 4.5v9L12 21l-7.5-4.5v-9L12 3z M9.5 9.5l5 5 M14.5 9.5l-5 5",
  portal: "M12 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M12 12m-6.5 0a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0-13 0 M12 2.5v3 M12 18.5v3",
  deck: "M7 4h11v16H7z M4 7v13h11",
  discard: "M5 5l14 14 M19 5L5 19 M12 3v4 M12 17v4",
  map: "M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2V6z M9 4v14 M15 6v14",
  energy: "M13 2L4.5 13.5H11L9.5 22 19 10h-6.5L13 2z",
};

export function icon(name, size = 22, color = "currentColor", width = 1.9) {
  const d = PATHS[name] || PATHS.question;
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none"
    stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
}

// Creature portraits: layered shapes (body, horns/ears, eyes, mouth, aura)
// parameterised by shape + hue, so ten enemies share one painter but never
// look like palette swaps of each other.
export function creatureSvg(shape, hue, scale = 1) {
  const body = `hsl(${hue} 55% 42%)`, dark = `hsl(${hue} 60% 26%)`, light = `hsl(${hue} 85% 68%)`;
  const eye = `<circle cx="42" cy="52" r="4.6" fill="#fff7e0"/><circle cx="58" cy="52" r="4.6" fill="#fff7e0"/>
    <circle cx="42" cy="53" r="2.3" fill="#1a0f0a"/><circle cx="58" cy="53" r="2.3" fill="#1a0f0a"/>`;
  const brow = `<path d="M34 44l13 5 M66 44l-13 5" stroke="#1a0f0a" stroke-width="3.4" stroke-linecap="round"/>`;
  const mouth = `<path d="M40 68q10 7 20 0" stroke="#1a0f0a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M44 70l2.4 5 2.4-5 M53 70l2.4 5 2.4-5" fill="#fff7e0"/>`;
  const extras = {
    imp: `<path d="M28 30L18 12l16 8 M72 30l10-18-16 8" fill="${dark}"/><path d="M22 78q-10 6-6 14 M78 78q10 6 6 14" stroke="${dark}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    rat: `<circle cx="30" cy="30" r="10" fill="${dark}"/><circle cx="70" cy="30" r="10" fill="${dark}"/><circle cx="30" cy="30" r="4.5" fill="${light}"/><circle cx="70" cy="30" r="4.5" fill="${light}"/><path d="M78 84q16 2 14-12" stroke="${light}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    brute: `<path d="M24 26h52l-4 12H28z" fill="${dark}"/><circle cx="20" cy="66" r="11" fill="${dark}"/><circle cx="80" cy="66" r="11" fill="${dark}"/>`,
    witch: `<path d="M50 2L30 34h40z" fill="${dark}"/><ellipse cx="50" cy="36" rx="30" ry="6" fill="${dark}"/><circle cx="50" cy="14" r="4" fill="${light}"/>`,
    hound: `<path d="M30 32L24 12l16 12 M70 32l6-20-16 12" fill="${dark}"/><ellipse cx="50" cy="66" rx="11" ry="8" fill="${dark}"/><circle cx="50" cy="62" r="3.4" fill="#1a0f0a"/>`,
    wraith: `<path d="M28 88l6-12 6 12 6-12 6 12 6-12 6 12 6-12 2 12z" fill="${dark}" opacity=".85"/><path d="M34 40q16-10 32 0" stroke="${light}" stroke-width="3" fill="none"/>`,
    golem: `<rect x="24" y="22" width="52" height="14" rx="4" fill="${dark}"/><circle cx="50" cy="29" r="5" fill="${light}"/><rect x="14" y="52" width="14" height="30" rx="6" fill="${dark}"/><rect x="72" y="52" width="14" height="30" rx="6" fill="${dark}"/>`,
    knight: `<path d="M32 34V16h36v18l-8 8H40z" fill="${dark}"/><path d="M50 16V6" stroke="${light}" stroke-width="5" stroke-linecap="round"/><path d="M38 46h24" stroke="${light}" stroke-width="4"/>`,
    serpent: `<path d="M26 88q24-14 48 0" stroke="${dark}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M50 34c-8-14 8-22 0-30 14 8 14 22 0 30z" fill="${light}"/><path d="M44 74q6 6 12 0" stroke="#c0392b" stroke-width="3" fill="none"/>`,
    king: `<path d="M28 30L24 8l14 10L50 4l12 14 14-10-4 22z" fill="hsl(45 90% 55%)"/><circle cx="50" cy="20" r="4.5" fill="#e33"/><path d="M22 84q28 12 56 0l-4 12H26z" fill="${dark}"/>`,
  };
  return `<svg class="creature" viewBox="0 0 100 100" style="transform:scale(${scale})" aria-hidden="true">
    <ellipse cx="50" cy="94" rx="30" ry="5" fill="rgba(0,0,0,.45)"/>
    <path d="M50 26c17 0 27 12 27 30 0 20-12 34-27 34S23 76 23 56c0-18 10-30 27-30z" fill="${body}"/>
    <path d="M50 26c17 0 27 12 27 30 0 4-.6 8-1.7 11.6C66 56 58 48 44 44 34 41 27 42 23.4 44 24.6 33.4 35.4 26 50 26z" fill="${light}" opacity=".35"/>
    ${extras[shape] || ""}
    ${brow}${eye}${shape === "hound" ? "" : mouth}
    <circle cx="50" cy="80" r="4" fill="${light}" opacity=".8"/>
  </svg>`;
}

// The hero: a small ember knight with a round shield and a kindled blade.
export function heroSvg() {
  return `<svg class="creature hero-art" viewBox="0 0 100 100" aria-hidden="true">
    <ellipse cx="50" cy="94" rx="28" ry="5" fill="rgba(0,0,0,.45)"/>
    <path d="M50 22c14 0 23 10 23 26 0 18-10 32-23 32S27 66 27 48c0-16 9-26 23-26z" fill="hsl(24 62% 46%)"/>
    <path d="M34 30q16-12 32 0l-3 10H37z" fill="hsl(220 28% 34%)"/>
    <path d="M50 18c1 5-4 6-4 10a4 4 0 0 0 8 0c0-3-2-4-4-10z" fill="hsl(38 95% 60%)"/>
    <circle cx="42" cy="50" r="4.2" fill="#fff7e0"/><circle cx="58" cy="50" r="4.2" fill="#fff7e0"/>
    <circle cx="42" cy="51" r="2.1" fill="#1a0f0a"/><circle cx="58" cy="51" r="2.1" fill="#1a0f0a"/>
    <path d="M43 64q7 5 14 0" stroke="#1a0f0a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="24" cy="66" r="13" fill="hsl(212 45% 40%)" stroke="hsl(45 80% 60%)" stroke-width="3"/>
    <path d="M24 57c1.4 4-3.4 5.4-3.4 9a3.8 3.8 0 0 0 7.6 0c0-2.6-1.8-3.8-4.2-9z" fill="hsl(38 95% 60%)"/>
    <path d="M74 78L92 44l5 3-14 34z" fill="hsl(210 20% 78%)"/>
    <path d="M92 44c4-6 2-12-2-16 0 6-3 8-6 10 3 1 5 3 8 6z" fill="hsl(28 95% 58%)"/>
    <path d="M38 80h24l3 12H35z" fill="hsl(220 28% 30%)"/>
  </svg>`;
}
