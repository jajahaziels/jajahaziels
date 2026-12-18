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

const monthMap = new Map();
for (const d of days) monthMap.set(d.date.slice(0, 7), (monthMap.get(d.date.slice(0, 7)) || 0) + d.contributionCount);
const monthly = [...monthMap.values()].slice(-12);

const weekly = cal.weeks.map((w) => ({
  start: w.contributionDays[0].date,
  total: w.contributionDays.reduce((s, d) => s + d.contributionCount, 0),
}));

const fmtDate = (s) =>
  new Date(s + "T00:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

// ---- svg -------------------------------------------------------------------
const THEMES = {
  dark: { bg: "#faf7f2", panel: "#f1ebe1", border: "#e5dccd", text: "#2e2a25", muted: "#8a8176", grid: "#ece5d9", accent: "#a8835f", accentSoft: "#c9a27e", deep: "#6f5238" },
  light: { bg: "#faf7f2", panel: "#f1ebe1", border: "#e5dccd", text: "#2e2a25", muted: "#8a8176", grid: "#ece5d9", accent: "#a8835f", accentSoft: "#c9a27e", deep: "#6f5238" },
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
  // One panel split into four columns; each column carries a small visual.
  const px0 = 30, ty = 62, pw = W - 60, ph = 96, colW = pw / 4;
  const vx = (x) => x + colW - 22; // right edge of a column's visual
  const vis = [
    // 1. monthly bars, latest month highlighted
    (x) => {
      const mx = Math.max(1, ...monthly);
      return monthly
        .map((v, k) => {
          const h = Math.max(2, (v / mx) * 34);
          const bx = vx(x) - (monthly.length - k) * 6 + 1;
          return `<rect x="${bx}" y="${ty + 62 - h}" width="4" height="${h}" rx="1.5" fill="${t.accent}" opacity="${k === monthly.length - 1 ? 1 : 0.4}"/>`;
        })
        .join("");
    },
    // 2. last 14 days as a 2x7 dot grid
    (x) =>
      days
        .slice(-14)
        .map((d, k) => {
          const c = k % 7, r = Math.floor(k / 7);
          const on = d.contributionCount > 0;
          return `<rect x="${vx(x) - 7 * 9 + c * 9 + 1}" y="${ty + 42 + r * 10}" width="7" height="7" rx="2" fill="${on ? t.accent : t.grid}"${on ? "" : ` stroke="${t.border}"`}/>`;
        })
        .join(""),
    // 3. ring: current streak as a share of the longest
    (x) => {
      const r = 17, cxr = vx(x) - r - 2, cyr = ty + 47, C = 2 * Math.PI * r;
      const p = longest ? Math.min(1, current / longest) : 0;
      return `<circle cx="${cxr}" cy="${cyr}" r="${r}" fill="none" stroke="${t.grid}" stroke-width="5"/>
      <circle cx="${cxr}" cy="${cyr}" r="${r}" fill="none" stroke="${t.accent}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(p * C).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 ${cxr} ${cyr})"/>
      <text x="${cxr}" y="${cyr + 4}" text-anchor="middle" class="ring">${Math.round(p * 100)}%</text>`;
    },
    // 4. weekday distribution, busiest highlighted
    (x) => {
      const order = [1, 2, 3, 4, 5, 6, 0];
      const mx = Math.max(1, ...weekdayTotals);
      return order
        .map((d, k) => {
          const h = Math.max(2, (weekdayTotals[d] / mx) * 30);
          const bx = vx(x) - (7 - k) * 8 + 1;
          const top = weekdayTotals[d] === mx;
          return `<rect x="${bx}" y="${ty + 58 - h}" width="6" height="${h}" rx="2" fill="${t.accent}" opacity="${top ? 1 : 0.4}"/>`;
        })
        .join("");
    },
  ];
  tiles[2].sub = `${tiles[2].sub} · now at ${current}`;
  tiles[3].sub = `${tiles[3].sub} · avg ${(cal.totalContributions / Math.max(1, activeDays)).toFixed(1)}/active day`;
  const tileSvg =
    `<rect x="${px0}" y="${ty}" width="${pw}" height="${ph}" rx="12" fill="${t.panel}" stroke="${t.border}"/>` +
    [1, 2, 3].map((k) => `<line x1="${px0 + k * colW}" x2="${px0 + k * colW}" y1="${ty + 18}" y2="${ty + ph - 18}" stroke="${t.border}"/>`).join("") +
    tiles
      .map((s, k) => {
        const x = px0 + k * colW;
        return `<g class="fade" style="animation-delay:${k * 120}ms">
      <text x="${x + 22}" y="${ty + 28}" class="lbl">${esc(s.label.toUpperCase())}</text>
      <text x="${x + 22}" y="${ty + 60}" class="val">${esc(s.value)}</text>
      <text x="${x + 22}" y="${ty + 80}" class="sub">${esc(s.sub)}</text>
      ${vis[k](x)}
    </g>`;
      })
      .join("");

  // weekly area chart
  const cx = 62, cy = 200, cw = W - cx - 30, ch = 158;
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
    .lbl { font-size: 10.5px; font-weight: 600; letter-spacing: .08em; fill: ${t.muted}; }
    .ring { font-size: 10px; font-weight: 600; fill: ${t.text}; }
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
