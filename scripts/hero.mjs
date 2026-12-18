// Builds assets/hero-dark.svg and assets/hero-light.svg: a simple text header
// on a transparent background, so it sits directly on the GitHub page.
// Text is pre-converted to outlines (Bricolage Grotesque, OFL) in hero-type.json
// by hero-type.py, so it renders identically everywhere.
import { mkdir, readFile, writeFile } from "node:fs/promises";

const type = JSON.parse(await readFile(new URL("./hero-type.json", import.meta.url)));

const THEMES = {
  dark: { text: "#e6edf3", soft: "#8b949e", accent: "#3fb27f" },
  light: { text: "#1f2328", soft: "#59636e", accent: "#1f883d" },
};

const W = 850, H = 200;
const text = (key, x, y, fill) => `<path transform="translate(${x} ${y})" fill="${fill}" d="${type[key].d}"/>`;

function render(t) {
  const L = 4;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d">
  <title id="t">Jahaziel Sison</title>
  <desc id="d">Student in the Philippines, learning to become a software developer. I enjoy building apps with maps, like trip planners and safer rentals. Open to internships and entry-level developer roles.</desc>
  ${text("name", L, 72, t.text)}
  ${text("line1", L, 116, t.soft)}
  ${text("line2", L, 140, t.soft)}
  <circle cx="${L + 5}" cy="179" r="5" fill="${t.accent}"/>
  ${text("status", L + 18, 184, t.text)}
</svg>`;
}

await mkdir("assets", { recursive: true });
await writeFile("assets/hero-dark.svg", render(THEMES.dark));
await writeFile("assets/hero-light.svg", render(THEMES.light));
console.log("hero written");
