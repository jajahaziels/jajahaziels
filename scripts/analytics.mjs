// Builds assets/analytics-dark.svg and assets/analytics-light.svg from the
// GitHub contribution calendar (private contributions included when the
// profile setting "Include private contributions" is on).
import { mkdir, writeFile } from "node:fs/promises";

const USER = process.env.GH_USER || "jajahaziels";
const TOKEN = process.env.GH_TOKEN;
if (!TOKEN) throw new Error("GH_TOKEN is required");

const query = `query($login:String!){user(login:$login){
  createdAt
  contributionsCollection{
    totalCommitContributions totalPullRequestContributions
    totalIssueContributions restrictedContributionsCount
    contributionCalendar{ totalContributions weeks{ contributionDays{ date contributionCount } } }
  }}}`;

const res = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: { Authorization: `bearer ${TOKEN}`, "Content-Type": "application/json" },
  body: JSON.stringify({ query, variables: { login: USER } }),
});
const json = await res.json();
if (json.errors) throw new Error(JSON.stringify(json.errors));
const cc = json.data.user.contributionsCollection;
const cal = cc.contributionCalendar;

// ---- stats -----------------------------------------------------------------
const days = cal.weeks.flatMap((w) => w.contributionDays);
const today = days[days.length - 1];

let longest = 0, run = 0, longestEnd = null;
for (const d of days) {
  run = d.contributionCount > 0 ? run + 1 : 0;
  if (run > longest) { longest = run; longestEnd = d.date; }
}
// Current streak: today may still be empty, so start counting from yesterday then.
let current = 0;
let i = days.length - 1;
if (days[i].contributionCount === 0) i--;
for (; i >= 0 && days[i].contributionCount > 0; i--) current++;

const best = days.reduce((a, d) => (d.contributionCount > a.contributionCount ? d : a), days[0]);
const activeDays = days.filter((d) => d.contributionCount > 0).length;

const weekdayTotals = Array(7).fill(0);
for (const d of days) weekdayTotals[new Date(d.date + "T00:00:00Z").getUTCDay()] += d.contributionCount;
const WD = ["Sundays", "Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays"];
const busiestWeekday = WD[weekdayTotals.indexOf(Math.max(...weekdayTotals))];

const weekly = cal.weeks.map((w) => ({
  start: w.contributionDays[0].date,
  total: w.contributionDays.reduce((s, d) => s + d.contributionCount, 0),
}));

const fmtDate = (s) =>
  new Date(s + "T00:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

// ---- svg -------------------------------------------------------------------
const THEMES = {
  dark: { bg: "#0d1117", panel: "#161b22", border: "#30363d", text: "#e6edf3", muted: "#8b949e", grid: "#21262d", accent: "#3fb27f", accentSoft: "#2ea043", deep: "#1f6f43" },
  light: { bg: "#ffffff", panel: "#f6f8fa", border: "#d0d7de", text: "#1f2328", muted: "#656d76", grid: "#eaeef2", accent: "#1f883d", accentSoft: "#2da44e", deep: "#1f6f43" },
};

const W = 850, H = 420;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

function render(t) {
  // stat tiles
  const tiles = [
    { label: "Contributions", value: cal.totalContributions.toLocaleString("en-US"), sub: "last 12 months" },
    { label: "Current streak", value: `${current} day${current === 1 ? "" : "s"}`, sub: current ? `through ${fmtDate(today.date)}` : "start one today" },
    { label: "Longest streak", value: `${longest} day${longest === 1 ? "" : "s"}`, sub: longestEnd ? `ended ${fmtDate(longestEnd)}` : "—" },
    { label: "Best day", value: best.contributionCount.toLocaleString("en-US"), sub: fmtDate(best.date) },
  ];
  const tileW = 190, tileH = 86, gap = 13.33, tx0 = 30, ty = 64;
  const tileSvg = tiles
    .map((s, k) => {
      const x = tx0 + k * (tileW + gap);
      return `<g class="fade" style="animation-delay:${k * 120}ms">
      <rect x="${x}" y="${ty}" width="${tileW}" height="${tileH}" rx="10" fill="${t.panel}" stroke="${t.border}"/>
      <rect x="${x}" y="${ty + 18}" width="3" height="${tileH - 36}" rx="1.5" fill="${t.accent}"/>
      <text x="${x + 18}" y="${ty + 26}" class="lbl">${esc(s.label)}</text>
      <text x="${x + 18}" y="${ty + 56}" class="val">${esc(s.value)}</text>
      <text x="${x + 18}" y="${ty + 74}" class="sub">${esc(s.sub)}</text>
    </g>`;
    })
    .join("");

  // weekly area chart
  const cx = 62, cy = 186, cw = W - cx - 30, ch = 170;
  const max = Math.max(1, ...weekly.map((w) => w.total));
  const step = niceStep(max);
  const top = Math.ceil(max / step) * step;
  const xAt = (k) => cx + (k / (weekly.length - 1)) * cw;
  const yAt = (v) => cy + ch - (v / top) * ch;
  const pts = weekly.map((w, k) => [xAt(k), yAt(w.total)]);
  const line = smooth(pts);
  const area = `${line} L${xAt(weekly.length - 1).toFixed(1)},${cy + ch} L${cx},${cy + ch} Z`;

  let grid = "";
  for (let v = 0; v <= top; v += step) {
    grid += `<line x1="${cx}" x2="${cx + cw}" y1="${yAt(v)}" y2="${yAt(v)}" stroke="${t.grid}"/>
    <text x="${cx - 10}" y="${yAt(v) + 4}" text-anchor="end" class="axis">${v}</text>`;
  }
  let months = "", lastMonth = null;
  weekly.forEach((w, k) => {
    const m = new Date(w.start + "T00:00:00Z").getUTCMonth();
    if (m !== lastMonth && k > 0 && k < weekly.length - 2) {
      months += `<text x="${xAt(k)}" y="${cy + ch + 20}" text-anchor="middle" class="axis">${new Date(w.start + "T00:00:00Z").toLocaleDateString("en-US", { month: "short", timeZone: "UTC" })}</text>`;
    }
    lastMonth = m;
  });
  const peakK = weekly.findIndex((w) => w.total === max);
  const [px, py] = pts[peakK];
  const peakLabelX = Math.min(Math.max(px, cx + 50), cx + cw - 50);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="title desc">
  <title id="title">${esc(USER)}'s GitHub analytics</title>
  <desc id="desc">${cal.totalContributions} contributions in the last year, current streak ${current} days, longest streak ${longest} days, most active on ${busiestWeekday}.</desc>
  <defs>
    <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="${t.accent}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="reveal"><rect x="${cx}" y="${cy - 20}" width="0" height="${ch + 40}"><animate attributeName="width" from="0" to="${cw + 10}" dur="1.6s" fill="freeze" calcMode="spline" keySplines="0.25 0.1 0.25 1" keyTimes="0;1"/></rect></clipPath>
  </defs>
  <style>
    text { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; }
    .h { font-size: 17px; font-weight: 600; fill: ${t.text}; }
    .hs { font-size: 12px; fill: ${t.muted}; }
    .lbl { font-size: 12px; fill: ${t.muted}; }
    .val { font-size: 24px; font-weight: 700; fill: ${t.text}; }
    .sub { font-size: 11px; fill: ${t.muted}; }
    .axis { font-size: 11px; fill: ${t.muted}; }
    .peak { font-size: 11px; font-weight: 600; fill: ${t.accent}; }
    .fade { opacity: 0; animation: in .6s ease forwards; }
    @keyframes in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
    @media (prefers-reduced-motion: reduce) { .fade { animation: none; opacity: 1; } }
  </style>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="${t.bg}" stroke="${t.border}"/>
  <circle cx="38" cy="36" r="5" fill="${t.accent}"><animate attributeName="opacity" values="1;.35;1" dur="2.4s" repeatCount="indefinite"/></circle>
  <text x="52" y="41" class="h">Contribution analytics</text>
  <text x="${W - 30}" y="41" text-anchor="end" class="hs">Most active on ${busiestWeekday} · ${activeDays} active days · updated ${fmtDate(today.date)}</text>
  ${tileSvg}
  <text x="${cx - 32}" y="${cy - 10}" class="axis">per week</text>
  ${grid}
  ${months}
  <g clip-path="url(#reveal)">
    <path d="${area}" fill="url(#fill)"/>
    <path d="${line}" fill="none" stroke="${t.accent}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4.5" fill="${t.bg}" stroke="${t.accent}" stroke-width="2.4"/>
    <text x="${peakLabelX.toFixed(1)}" y="${(py - 12).toFixed(1)}" text-anchor="middle" class="peak">peak · ${max} in week of ${fmtDate(weekly[peakK].start)}</text>
  </g>
</svg>`;
}

function niceStep(max) {
  const raw = max / 4;
  const mag = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw);
}

// Monotone-ish smoothing that never overshoots below the baseline.
function smooth(p) {
  let d = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;
  for (let k = 0; k < p.length - 1; k++) {
    const [x0, y0] = p[k], [x1, y1] = p[k + 1];
    const mx = (x0 + x1) / 2;
    d += ` C${mx.toFixed(1)},${y0.toFixed(1)} ${mx.toFixed(1)},${y1.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`;
  }
  return d;
}

await mkdir("assets", { recursive: true });
await writeFile("assets/analytics-dark.svg", render(THEMES.dark));
await writeFile("assets/analytics-light.svg", render(THEMES.light));
console.log(`total=${cal.totalContributions} current=${current} longest=${longest} best=${best.contributionCount}@${best.date}`);
