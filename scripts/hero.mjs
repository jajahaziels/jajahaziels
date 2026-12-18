// Builds assets/hero-dark.svg and assets/hero-light.svg: a topographic header.
// Text is pre-converted to outlines (Bricolage Grotesque, OFL) in hero-type.json
// by hero-type.py, so it renders identically everywhere.
import { mkdir, readFile, writeFile } from "node:fs/promises";

const type = JSON.parse(await readFile(new URL("./hero-type.json", import.meta.url)));

const THEMES = {
  dark: { bg: "#0f2a20", line: "#24463a", index: "#3a6553", text: "#ece6d6", soft: "#9db8a7", pin: "#e8a33d", pinDot: "#0f2a20", border: "#1d3a2e" },
  light: { bg: "#eef2ec", line: "#d3dfd6", index: "#a9c2b1", text: "#12301f", soft: "#4d6a5a", pin: "#c27f17", pinDot: "#eef2ec", border: "#d3dfd6" },
};

const W = 850, H = 280;
const PEAK = { x: 704, y: 128 };
const LEVELS = 24;

// Closed, smooth contour ring around the peak.
function ring(k) {
  const n = 72, r0 = 10 + k * 15, pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const wob = 1 + 0.13 * Math.sin(3 * a + k * 0.33) + 0.07 * Math.sin(5 * a - k * 0.21 + 1) + 0.035 * Math.sin(9 * a + k * 0.5);
    const r = r0 * wob;
    pts.push([PEAK.x + Math.cos(a) * r * 1.55, PEAK.y + Math.sin(a) * r]);
  }
  // Catmull-Rom to cubic Bezier
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d + "Z";
}

const text = (key, x, y, fill) => `<path transform="translate(${x} ${y})" fill="${fill}" d="${type[key].d}"/>`;

function render(t) {
  const contours = Array.from({ length: LEVELS }, (_, i) => {
    const k = i + 1, major = k % 5 === 0;
    return `<path class="c" pathLength="1" style="animation-delay:${(i * 0.045).toFixed(2)}s" d="${ring(k)}" stroke="${major ? t.index : t.line}" stroke-width="${major ? 1.4 : 0.9}"/>`;
  }).join("\n    ");

  const L = 48;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d">
  <title id="t">Jahaziel Sison</title>
  <desc id="d">Full-stack web and mobile developer in the Philippines. I build apps that read the map: trip plans, safer rentals, flood zones. Open to junior full-stack, web and mobile roles.</desc>
  <defs>
    <clipPath id="card"><rect width="${W}" height="${H}" rx="14"/></clipPath>
    <linearGradient id="fade" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity="0.12"/>
      <stop offset="0.72" stop-color="#fff" stop-opacity="1"/>
    </linearGradient>
    <mask id="m"><rect width="${W}" height="${H}" fill="url(#fade)"/></mask>
  </defs>
  <style>
    .c { fill: none; stroke-dasharray: 1; stroke-dashoffset: 1; animation: draw 1.6s cubic-bezier(.3,.6,.2,1) forwards; }
    .pin { opacity: 0; transform: translateY(-14px); animation: drop .5s cubic-bezier(.3,1.6,.5,1) 1.5s forwards; }
    .lbl { opacity: 0; animation: show .4s ease 1.9s forwards; }
    @keyframes draw { to { stroke-dashoffset: 0; } }
    @keyframes drop { to { opacity: 1; transform: none; } }
    @keyframes show { to { opacity: 1; } }
    @media (prefers-reduced-motion: reduce) {
      .c { animation: none; stroke-dashoffset: 0; }
      .pin, .lbl { animation: none; opacity: 1; transform: none; }
    }
  </style>
  <g clip-path="url(#card)">
    <rect width="${W}" height="${H}" fill="${t.bg}"/>
    <g mask="url(#m)">
    ${contours}
    </g>
  </g>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="${t.border}"/>

  <g class="pin">
    <g transform="translate(${PEAK.x} ${PEAK.y + 4})">
      <path d="M0,0 C-8,-10 -11,-14 -11,-20 A11,11 0 0 1 11,-20 C11,-14 8,-10 0,0 Z" fill="${t.pin}"/>
      <circle cy="-20" r="4" fill="${t.pinDot}"/>
    </g>
  </g>

  ${text("name", L, 112, t.text)}
  ${text("line1", L, 152, t.soft)}
  ${text("line2", L, 176, t.soft)}
  <circle cx="${L + 5}" cy="${227}" r="5" fill="${t.pin}"/>
  ${text("status", L + 18, 232, t.text)}
</svg>`;
}

await mkdir("assets", { recursive: true });
await writeFile("assets/hero-dark.svg", render(THEMES.dark));
await writeFile("assets/hero-light.svg", render(THEMES.light));
console.log("hero written");
