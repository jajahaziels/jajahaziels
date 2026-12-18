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

// Radar
const RX = 672, RY = 140, RR = 84;
const blips = [
  { name: "WanderNas", angle: -35, dist: 0.62, delay: 0 },
  { name: "Tahanan", angle: 150, dist: 0.7, delay: 1.3 },
];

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

  const rings = [0.33, 0.66, 1]
    .map((f) => `<circle cx="${RX}" cy="${RY}" r="${RR * f}" fill="none" stroke="${t.grid}"/>`)
    .join("");
  const ticks = Array.from({ length: 36 }, (_, k) => {
    const a = (k * 10 * Math.PI) / 180, l = k % 9 === 0 ? 8 : 4;
    return `<line x1="${RX + Math.cos(a) * RR}" y1="${RY + Math.sin(a) * RR}" x2="${RX + Math.cos(a) * (RR + l)}" y2="${RY + Math.sin(a) * (RR + l)}" stroke="${t.grid}"/>`;
  }).join("");

  const a0 = (-45 * Math.PI) / 180;
  const sweep = `M${RX},${RY} L${RX + RR},${RY} A${RR},${RR} 0 0 0 ${(RX + Math.cos(a0) * RR).toFixed(1)},${(RY + Math.sin(a0) * RR).toFixed(1)} Z`;

  const blipSvg = blips
    .map((b) => {
      const a = (b.angle * Math.PI) / 180;
      const x = RX + Math.cos(a) * RR * b.dist, y = RY + Math.sin(a) * RR * b.dist;
      const right = Math.cos(a) >= 0;
      return `<g>
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="${t.accent}"/>
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="none" stroke="${t.accent}" stroke-width="1.5">
          <animate attributeName="r" values="4;16" dur="2.6s" begin="${b.delay}s" repeatCount="indefinite"/>
          <animate attributeName="opacity" values="0.9;0" dur="2.6s" begin="${b.delay}s" repeatCount="indefinite"/>
        </circle>
        <line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x + (right ? 22 : -22)).toFixed(1)}" y2="${(y - 14).toFixed(1)}" stroke="${t.muted}" stroke-opacity="0.6"/>
        <text x="${(x + (right ? 26 : -26)).toFixed(1)}" y="${(y - 12).toFixed(1)}" text-anchor="${right ? "start" : "end"}" class="blip">${b.name}</text>
      </g>`;
    })
    .join("");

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

  <!-- radar -->
  <text x="${W - 30}" y="30" text-anchor="end" class="meta">PH · UTC+8 · 12.88°N 121.77°E</text>
  ${rings}${ticks}
  <line x1="${RX - RR}" x2="${RX + RR}" y1="${RY}" y2="${RY}" stroke="${t.grid}"/>
  <line x1="${RX}" x2="${RX}" y1="${RY - RR}" y2="${RY + RR}" stroke="${t.grid}"/>
  <path d="${sweep}" fill="url(#sweep)">
    <animateTransform attributeName="transform" type="rotate" from="0 ${RX} ${RY}" to="360 ${RX} ${RY}" dur="5s" repeatCount="indefinite"/>
  </path>
  ${blipSvg}
  <circle cx="${RX}" cy="${RY}" r="5" fill="${t.bg}" stroke="${t.accent}" stroke-width="2.5"/>

  <!-- status pill -->
  <rect x="${RX - 150}" y="246" width="300" height="28" rx="14" fill="${t.panel}" stroke="${t.accent}" stroke-opacity="0.5"/>
  <circle cx="${RX - 130}" cy="260" r="4" fill="${t.accent}"><animate attributeName="opacity" values="1;0.3;1" dur="1.8s" repeatCount="indefinite"/></circle>
  <text x="${RX - 118}" y="264" class="pill">OPEN TO WORK · JUNIOR FULL-STACK</text>
</svg>`;
}

await mkdir("assets", { recursive: true });
await writeFile("assets/hero-dark.svg", render(THEMES.dark));
await writeFile("assets/hero-light.svg", render(THEMES.light));
console.log("hero written");
