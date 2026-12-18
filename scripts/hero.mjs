// Builds assets/hero-dark.svg and assets/hero-light.svg: the profile header.
// Text is pre-converted to outlines (Bricolage Grotesque, OFL) in hero-type.json
// by hero-type.py, so it renders identically everywhere.
// Illustration: "Coding Genius" by mihaicristiancondrea on LottieFiles
// (https://lottiefiles.com/animations/coding-genius-HskXVQOjrD), free under the
// Lottie Simple License; its white background was swapped for each theme colour.
import { mkdir, readFile, writeFile } from "node:fs/promises";

const type = JSON.parse(await readFile(new URL("./hero-type.json", import.meta.url)));

const THEMES = {
  dark: { name: "dark", bg: "#0f2a20", text: "#ece6d6", soft: "#9db8a7", accent: "#e8a33d", border: "#1d3a2e" },
  light: { name: "light", bg: "#eef2ec", text: "#12301f", soft: "#4d6a5a", accent: "#c27f17", border: "#d3dfd6" },
};

const W = 850, H = 280;
const GIF = { w: 282, h: 240 };

const text = (key, x, y, fill) => `<path transform="translate(${x} ${y})" fill="${fill}" d="${type[key].d}"/>`;

async function render(t) {
  const gif = (await readFile(new URL(`../assets/illustration/girl-${t.name}.gif`, import.meta.url))).toString("base64");
  const L = 48;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d">
  <title id="t">Jahaziel Sison</title>
  <desc id="d">Student in the Philippines, learning to become a software developer. I enjoy building apps with maps, like trip planners and safer rentals. Open to internships and entry-level developer roles. An animation shows a girl with glasses coding on a laptop.</desc>
  <defs><clipPath id="card"><rect width="${W}" height="${H}" rx="14"/></clipPath></defs>
  <g clip-path="url(#card)">
    <rect width="${W}" height="${H}" fill="${t.bg}"/>
    <image x="${W - GIF.w - 20}" y="${H - GIF.h}" width="${GIF.w}" height="${GIF.h}" href="data:image/gif;base64,${gif}"/>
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
await writeFile("assets/hero-dark.svg", await render(THEMES.dark));
await writeFile("assets/hero-light.svg", await render(THEMES.light));
console.log("hero written");
