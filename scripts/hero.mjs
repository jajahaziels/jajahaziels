// Builds assets/hero-dark.svg and assets/hero-light.svg: the profile header,
// with an animated illustration of a girl coding on a laptop.
// Text is pre-converted to outlines (Bricolage Grotesque, OFL) in hero-type.json
// by hero-type.py, so it renders identically everywhere.
import { mkdir, readFile, writeFile } from "node:fs/promises";

const type = JSON.parse(await readFile(new URL("./hero-type.json", import.meta.url)));

const THEMES = {
  dark: { bg: "#0f2a20", blob: "#173a2c", desk: "#1d4334", deskEdge: "#2a5543", text: "#ece6d6", soft: "#9db8a7", accent: "#e8a33d", border: "#1d3a2e", glow: "#7fe0b0" },
  light: { bg: "#eef2ec", blob: "#dde8e0", desk: "#cfdfd4", deskEdge: "#b8cdbf", text: "#12301f", soft: "#4d6a5a", accent: "#c27f17", border: "#d3dfd6", glow: "#3fb27f" },
};
const C = { skin: "#c98d64", skinShade: "#a96f4b", hair: "#2a1a15", hairHi: "#4a2e24", shirt: "#e8a33d", shirtShade: "#c9882a", laptop: "#ece6d6", laptopEdge: "#c9c2b0", mug: "#9db8a7", blush: "#e58f7a", glasses: "#2a1a15" };

const W = 850, H = 280;
const X = 680; // illustration centre

const text = (key, x, y, fill) => `<path transform="translate(${x} ${y})" fill="${fill}" d="${type[key].d}"/>`;

function girl(t) {
  return `
  <circle cx="${X}" cy="150" r="118" fill="${t.blob}"/>

  <!-- floating code symbols -->
  <g class="float" style="animation-delay:0s"><text x="${X - 104}" y="92" class="sym" fill="${t.glow}">&lt;/&gt;</text></g>
  <g class="float" style="animation-delay:1.3s"><text x="${X + 78}" y="80" class="sym" fill="${t.accent}">{ }</text></g>
  <g class="float" style="animation-delay:2.6s"><text x="${X - 92}" y="150" class="sym" fill="${t.glow}">;</text></g>

  <!-- body -->
  <g class="breathe">
    <path d="M${X - 92},236 C${X - 90},178 ${X - 62},160 ${X},158 C${X + 62},160 ${X + 90},178 ${X + 92},236 Z" fill="${C.shirt}"/>
    <path d="M${X - 14},158 Q${X},172 ${X + 14},158 Z" fill="${C.shirtShade}"/>
    <rect x="${X - 10}" y="136" width="20" height="26" rx="8" fill="${C.skinShade}"/>

    <!-- back hair -->
    <path d="M${X - 44},92 C${X - 52},130 ${X - 50},170 ${X - 36},196 L${X + 36},196 C${X + 50},170 ${X + 52},130 ${X + 44},92 Z" fill="${C.hair}"/>

    <g class="nod">
      <!-- bun -->
      <circle cx="${X + 4}" cy="50" r="17" fill="${C.hair}"/>
      <path d="M${X - 6},44 q8,-8 18,0" stroke="${C.hairHi}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <!-- ears and face -->
      <ellipse cx="${X - 35}" cy="104" rx="6" ry="8" fill="${C.skinShade}"/>
      <ellipse cx="${X + 35}" cy="104" rx="6" ry="8" fill="${C.skinShade}"/>
      <ellipse cx="${X}" cy="100" rx="35" ry="40" fill="${C.skin}"/>
      <!-- hair cap and side-swept fringe -->
      <path d="M${X - 36},98 C${X - 42},50 ${X + 42},50 ${X + 36},98 C${X + 32},80 ${X + 16},70 ${X + 4},80 C${X - 8},70 ${X - 26},76 ${X - 36},98 Z" fill="${C.hair}"/>
      <!-- eyes looking down at the screen -->
      <g class="blink">
        <ellipse cx="${X - 13}" cy="108" rx="3.4" ry="4" fill="${C.glasses}"/>
        <ellipse cx="${X + 13}" cy="108" rx="3.4" ry="4" fill="${C.glasses}"/>
      </g>
      <!-- glasses -->
      <g fill="none" stroke="${C.glasses}" stroke-width="2">
        <circle cx="${X - 13}" cy="106" r="10"/>
        <circle cx="${X + 13}" cy="106" r="10"/>
        <path d="M${X - 3},105 q3,-3 6,0"/>
      </g>
      <path d="M${X - 18},100 l4,-4" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="${X - 24}" cy="121" rx="5" ry="3" fill="${C.blush}" opacity=".55"/>
      <ellipse cx="${X + 24}" cy="121" rx="5" ry="3" fill="${C.blush}" opacity=".55"/>
      <path d="M${X - 5},126 q5,4 10,0" stroke="${C.skinShade}" stroke-width="2" fill="none" stroke-linecap="round"/>
    </g>

    <!-- arms reaching to the keyboard -->
    <g class="typeL"><path d="M${X - 78},200 C${X - 74},222 ${X - 60},232 ${X - 40},234" stroke="${C.shirt}" stroke-width="20" fill="none" stroke-linecap="round"/><circle cx="${X - 38}" cy="233" r="8" fill="${C.skin}"/></g>
    <g class="typeR"><path d="M${X + 78},200 C${X + 74},222 ${X + 60},232 ${X + 40},234" stroke="${C.shirt}" stroke-width="20" fill="none" stroke-linecap="round"/><circle cx="${X + 38}" cy="233" r="8" fill="${C.skin}"/></g>
  </g>

  <!-- desk -->
  <rect x="${X - 190}" y="236" width="${W - X + 190}" height="60" rx="6" fill="${t.desk}"/>
  <rect x="${X - 190}" y="236" width="${W - X + 190}" height="4" rx="2" fill="${t.deskEdge}"/>

  <!-- laptop (lid facing us) -->
  <rect x="${X - 74}" y="160" width="148" height="78" rx="8" fill="${C.laptop}"/>
  <rect x="${X - 86}" y="234" width="172" height="7" rx="3.5" fill="${C.laptopEdge}"/>
  <text x="${X}" y="205" text-anchor="middle" class="logo" fill="#0f2a20">&lt;/&gt;</text>

  <!-- mug -->
  <g transform="translate(${X + 98} 206)">
    <rect width="26" height="30" rx="5" fill="${C.mug}"/>
    <path d="M26,8 q11,0 11,10 q0,10 -11,10" stroke="${C.mug}" stroke-width="4" fill="none"/>
    <path class="steam" d="M8,-6 q-5,-7 0,-14 q5,-7 0,-14" stroke="${t.soft}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path class="steam" style="animation-delay:.9s" d="M17,-6 q-5,-7 0,-14 q5,-7 0,-14" stroke="${t.soft}" stroke-width="2" fill="none" stroke-linecap="round"/>
  </g>`;
}

function render(t) {
  const L = 48;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d">
  <title id="t">Jahaziel Sison</title>
  <desc id="d">Full-stack web and mobile developer in the Philippines. I build apps that read the map: trip plans, safer rentals, flood zones. Open to junior full-stack, web and mobile roles. An illustration shows a girl with glasses coding on a laptop.</desc>
  <defs><clipPath id="card"><rect width="${W}" height="${H}" rx="14"/></clipPath></defs>
  <style>
    .sym { font: 700 20px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
    .logo { font: 800 16px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; opacity: .35; }
    .nod { transform-box: view-box; transform-origin: ${X}px 140px; animation: nod 4s ease-in-out infinite; }
    .breathe { animation: breathe 4s ease-in-out infinite; }
    .blink { transform-box: fill-box; transform-origin: center; animation: blink 4.5s infinite; }
    .typeL { animation: type .32s ease-in-out infinite alternate; }
    .typeR { animation: type .32s ease-in-out .16s infinite alternate; }
    .float { opacity: 0; animation: float 4s ease-out infinite; }
    .steam { opacity: 0; animation: steam 2.4s ease-out infinite; }
    @keyframes nod { 0%,100% { transform: rotate(-2deg); } 50% { transform: rotate(2deg); } }
    @keyframes breathe { 0%,100% { transform: translateY(0); } 50% { transform: translateY(1.5px); } }
    @keyframes blink { 0%,92%,100% { transform: scaleY(1); } 95% { transform: scaleY(.1); } }
    @keyframes type { to { transform: translateY(-3px); } }
    @keyframes float { 0% { opacity: 0; transform: translateY(10px); } 25% { opacity: 1; } 100% { opacity: 0; transform: translateY(-26px); } }
    @keyframes steam { 0% { opacity: 0; transform: translateY(4px); } 40% { opacity: .8; } 100% { opacity: 0; transform: translateY(-8px); } }
    @media (prefers-reduced-motion: reduce) {
      .nod, .breathe, .blink, .typeL, .typeR { animation: none; }
      .float, .steam { animation: none; opacity: .7; }
    }
  </style>
  <g clip-path="url(#card)">
    <rect width="${W}" height="${H}" fill="${t.bg}"/>
    ${girl(t)}
  </g>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="${t.border}"/>

  ${text("name", L, 112, t.text)}
  ${text("line1", L, 152, t.soft)}
  ${text("line2", L, 176, t.soft)}
  <circle cx="${L + 5}" cy="227" r="5" fill="${t.accent}"/>
  ${text("status", L + 18, 232, t.text)}
</svg>`;
}

await mkdir("assets", { recursive: true });
await writeFile("assets/hero-dark.svg", render(THEMES.dark));
await writeFile("assets/hero-light.svg", render(THEMES.light));
console.log("hero written");
