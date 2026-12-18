// Builds assets/hero-dark.svg and assets/hero-light.svg: the profile header.
import { mkdir, writeFile } from "node:fs/promises";

const THEMES = {
  dark: { bg: "#0d1117", panel: "#161b22", bar: "#1c232c", border: "#30363d", text: "#e6edf3", muted: "#8b949e", grid: "#21262d", dot: "#1b222b", accent: "#3fb27f", glow: "#1f6f43" },
  light: { bg: "#ffffff", panel: "#f6f8fa", bar: "#eef1f4", border: "#d0d7de", text: "#1f2328", muted: "#656d76", grid: "#d8dee4", dot: "#e6eaef", accent: "#1f883d", glow: "#8fd6ab" },
};

const W = 850, H = 300;
const MONO = `ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace`;
const SANS = `-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif`;

// Terminal lines: [y, kind, content, revealDelaySeconds]
const lines = [
  [92, "cmd", "whoami", 0.2],
  [134, "name", "Jahaziel Sison", 0.9],
  [170, "cmd", "cat role.txt", 1.5],
  [196, "out", "Full-stack Web &amp; Mobile Developer", 2.1],
  [232, "cmd", "ls stack/", 2.7],
  [256, "stack", ["angular", "ionic", "node", "php", "python"], 3.3],
];

// Phone mockup: a map screen with a route and a Nas AI card, plus status chips.
const PX = 548, PY = 22, PW = 142, PH = 258; // phone frame
const RX = PX + PW / 2, RY = H / 2; // glow centre
const MAP = {
  dark: { screen: "#0f1a14", road: "#1e2d25", water: "#10283a", park: "#173826", frame: "#2b333d" },
  light: { screen: "#eef6f0", road: "#ffffff", water: "#cfe6f3", park: "#d3ecdb", frame: "#c9d1d9" },
};

function phone(t, m) {
  const sx = PX + 6, sy = PY + 6, sw = PW - 12, sh = PH - 12; // screen
  const route = `M${sx + 22},${sy + 172} C${sx + 30},${sy + 140} ${sx + 58},${sy + 150} ${sx + 64},${sy + 120} S${sx + 92},${sy + 104} ${sx + 100},${sy + 84}`;
  const chips = [
    { text: "OPEN TO WORK", live: true },
    { text: "FULL-STACK" },
    { text: "WEB · MOBILE" },
    { text: "PH · UTC+8" },
  ];
  const cx0 = PX + PW + 18, cw = W - 30 - cx0, chH = 26, gap = 10;
  const cy0 = RY - (chips.length * chH + (chips.length - 1) * gap) / 2;
  const chipSvg = chips
    .map((c, k) => {
      const y = cy0 + k * (chH + gap);
      return `<g class="fade" style="animation-delay:${0.4 + k * 0.15}s">
      <rect x="${cx0}" y="${y}" width="${cw}" height="${chH}" rx="${chH / 2}" fill="${t.panel}" stroke="${c.live ? t.accent : t.border}" stroke-opacity="${c.live ? 0.7 : 1}"/>
      ${c.live ? `<circle cx="${cx0 + 14}" cy="${y + chH / 2}" r="3.5" fill="${t.accent}"><animate attributeName="opacity" values="1;.25;1" dur="1.6s" repeatCount="indefinite"/></circle>` : `<circle cx="${cx0 + 14}" cy="${y + chH / 2}" r="2.5" fill="${t.muted}"/>`}
      <text x="${cx0 + 25}" y="${y + chH / 2 + 4}" class="chip"${c.live ? ` fill="${t.accent}"` : ""}>${c.text}</text>
    </g>`;
    })
    .join("");

  return `
  <clipPath id="screen"><rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="18"/></clipPath>
  <rect x="${PX + 3}" y="${PY + 6}" width="${PW}" height="${PH}" rx="24" fill="#000" opacity="${t === THEMES.dark ? 0.35 : 0.06}"/>
  <rect x="${PX}" y="${PY}" width="${PW}" height="${PH}" rx="24" fill="${m.frame}"/>
  <g clip-path="url(#screen)">
    <rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="${m.screen}"/>
    <path d="M${sx - 5},${sy + 200} C${sx + 30},${sy + 190} ${sx + 40},${sy + 230} ${sx + 80},${sy + 225} S${sx + 130},${sy + 240} ${sx + 140},${sy + 236} V${sy + sh} H${sx - 5} Z" fill="${m.water}"/>
    <ellipse cx="${sx + 98}" cy="${sy + 150}" rx="22" ry="16" fill="${m.park}"/>
    <ellipse cx="${sx + 26}" cy="${sy + 95}" rx="16" ry="12" fill="${m.park}"/>
    <g stroke="${m.road}" stroke-linecap="round" fill="none">
      <path d="M${sx - 5},${sy + 128} L${sx + sw + 5},${sy + 104}" stroke-width="7"/>
      <path d="M${sx + 48},${sy - 5} L${sx + 70},${sy + sh}" stroke-width="7"/>
      <path d="M${sx - 5},${sy + 64} L${sx + sw + 5},${sy + 82}" stroke-width="4"/>
      <path d="M${sx + 108},${sy - 5} L${sx + 92},${sy + sh}" stroke-width="4"/>
      <path d="M${sx - 5},${sy + 172} L${sx + sw + 5},${sy + 182}" stroke-width="4"/>
    </g>
    <path d="${route}" fill="none" stroke="${t.accent}" stroke-opacity="0.25" stroke-width="5" stroke-linecap="round"/>
    <path d="${route}" fill="none" stroke="${t.accent}" stroke-width="3" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100">
      <animate attributeName="stroke-dashoffset" values="100;0;0" keyTimes="0;0.55;1" dur="4s" begin="0.8s" repeatCount="indefinite"/>
    </path>
    <circle cx="${sx + 22}" cy="${sy + 172}" r="5" fill="${m.screen}" stroke="${t.accent}" stroke-width="2.5"/>
    <g transform="translate(${sx + 100} ${sy + 84})">
      <circle r="4" fill="none" stroke="${t.accent}" stroke-width="1.5"><animate attributeName="r" values="4;15" dur="2s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;0" dur="2s" repeatCount="indefinite"/></circle>
      <path d="M0,0 C-7,-9 -9,-12 -9,-17 A9,9 0 0 1 9,-17 C9,-12 7,-9 0,0 Z" fill="${t.accent}"/>
      <circle cy="-17" r="3.2" fill="${m.screen}"/>
    </g>
    <text x="${sx + 14}" y="${sy + 16}" class="ph">9:41</text>
    <rect x="${sx + sw / 2 - 22}" y="${sy + 7}" width="44" height="12" rx="6" fill="#000"/>
    <rect x="${sx + 8}" y="${sy + 26}" width="${sw - 16}" height="22" rx="11" fill="${t.panel}" stroke="${t.border}"/>
    <circle cx="${sx + 20}" cy="${sy + 37}" r="3.5" fill="none" stroke="${t.muted}" stroke-width="1.3"/>
    <text x="${sx + 29}" y="${sy + 40.5}" class="ph" fill="${t.muted}">Where to next?</text>
    <rect x="${sx}" y="${sy + sh - 62}" width="${sw}" height="70" rx="14" fill="${t.panel}"/>
    <rect x="${sx + sw / 2 - 14}" y="${sy + sh - 56}" width="28" height="3" rx="1.5" fill="${t.border}"/>
    <text x="${sx + 12}" y="${sy + sh - 38}" class="nas">✦ Nas AI</text>
    <text x="${sx + 12}" y="${sy + sh - 22}" class="ph">Planning your trip</text>
    ${[0, 1, 2].map((k) => `<circle cx="${sx + 103 + k * 7}" cy="${sy + sh - 25}" r="2" fill="${t.accent}"><animate attributeName="opacity" values=".2;1;.2" dur="1.2s" begin="${k * 0.2}s" repeatCount="indefinite"/></circle>`).join("")}
  </g>
  <rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="18" fill="none" stroke="#000" stroke-opacity="0.25"/>
  ${chipSvg}`;
}

function render(t) {
  const term = lines
    .map(([y, kind, content, delay], i) => {
      let body;
      if (kind === "cmd") {
        body = `<text x="54" y="${y}" class="mono"><tspan fill="${t.accent}">❯</tspan> <tspan fill="${t.muted}">~</tspan> <tspan fill="${t.text}">${content}</tspan></text>`;
      } else if (kind === "name") {
        body = `<text x="54" y="${y}" class="name">${content}</text>`;
      } else if (kind === "out") {
        body = `<text x="54" y="${y}" class="out">${content}</text>`;
      } else {
        let x = 54;
        body = content
          .map((s) => {
            const w = s.length * 7.8 + 16;
            const g = `<rect x="${x}" y="${y - 15}" width="${w}" height="21" rx="5" fill="${t.accent}" fill-opacity="0.12" stroke="${t.accent}" stroke-opacity="0.35"/>
            <text x="${x + w / 2}" y="${y}" text-anchor="middle" class="tag">${s}</text>`;
            x += w + 8;
            return g;
          })
          .join("");
      }
      return `<clipPath id="l${i}"><rect x="40" y="${y - 40}" height="50" width="0"><animate attributeName="width" from="0" to="460" begin="${delay}s" dur="${kind === "name" ? 0.7 : 0.5}s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines="0.4 0 0.2 1"/></rect></clipPath>
      <g clip-path="url(#l${i})">${body}</g>`;
    })
    .join("\n");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d">
  <title id="t">Jahaziel Sison, Full-stack Web and Mobile Developer</title>
  <desc id="d">Terminal-style header. Jahaziel Sison, Full-stack Web and Mobile Developer from the Philippines, working with Angular, Ionic, Node.js, PHP and Python. Open to junior full-stack, web and mobile roles.</desc>
  <defs>
    <pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1.2" fill="${t.dot}"/></pattern>
    <radialGradient id="glow" cx="${RX / W}" cy="${RY / H}" r="0.45">
      <stop offset="0%" stop-color="${t.glow}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="${t.glow}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="sweep" x1="1" y1="0.5" x2="0.6" y2="0">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="${t.accent}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="card"><rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16"/></clipPath>
  </defs>
  <style>
    .mono { font: 500 14px ${MONO}; }
    .name { font: 800 36px ${SANS}; fill: ${t.text}; letter-spacing: -0.5px; }
    .out { font: 500 16px ${SANS}; fill: ${t.text}; }
    .tag { font: 600 12px ${MONO}; fill: ${t.accent}; }
    .title { font: 500 12px ${MONO}; fill: ${t.muted}; }
    .chip { font: 700 9.5px ${MONO}; fill: ${t.text}; letter-spacing: 0.02em; }
    .ph { font: 600 9px ${SANS}; fill: ${t.text}; }
    .nas { font: 700 10px ${SANS}; fill: ${t.accent}; }
    .fade { opacity: 0; animation: in .5s ease forwards; }
    @keyframes in { to { opacity: 1; } }
    .blip { font: 600 12px ${MONO}; fill: ${t.text}; }
    .meta { font: 500 11px ${MONO}; fill: ${t.muted}; letter-spacing: 0.06em; }
    .pill { font: 700 11px ${SANS}; fill: ${t.text}; letter-spacing: 0.08em; }
    .cursor { animation: blink 1s steps(1) infinite; }
    @keyframes blink { 50% { opacity: 0; } }
  </style>

  <g clip-path="url(#card)">
    <rect width="${W}" height="${H}" fill="${t.bg}"/>
    <rect width="${W}" height="${H}" fill="url(#dots)"/>
    <rect width="${W}" height="${H}" fill="url(#glow)"/>
  </g>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16" fill="none" stroke="${t.border}"/>

  <!-- terminal -->
  <rect x="30" y="30" width="480" height="245" rx="12" fill="${t.panel}" stroke="${t.border}"/>
  <path d="M30,62 V42 a12,12 0 0 1 12,-12 H498 a12,12 0 0 1 12,12 V62 Z" fill="${t.bar}"/>
  <line x1="30" x2="510" y1="62" y2="62" stroke="${t.border}"/>
  <circle cx="50" cy="46" r="5.5" fill="#ff5f57"/><circle cx="68" cy="46" r="5.5" fill="#febc2e"/><circle cx="86" cy="46" r="5.5" fill="#28c840"/>
  <text x="270" y="50" text-anchor="middle" class="title">jahaziel@ph: ~/portfolio</text>
  ${term}
  <rect x="${54 + lines[5][2].reduce((s, w) => s + w.length * 7.8 + 24, 0) + 4}" y="242" width="9" height="18" fill="${t.accent}" class="cursor" opacity="0">
    <set attributeName="opacity" to="1" begin="3.8s" fill="freeze"/>
  </rect>

  <!-- phone -->
  ${phone(t, MAP[t === THEMES.dark ? "dark" : "light"])}
</svg>`;
}

await mkdir("assets", { recursive: true });
await writeFile("assets/hero-dark.svg", render(THEMES.dark));
await writeFile("assets/hero-light.svg", render(THEMES.light));
console.log("hero written");
