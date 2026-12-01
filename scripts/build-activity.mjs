// Draws the last year of GitHub contributions as a heatmap in the profile's card style,
// with a line about what was pushed lately. Run daily by .github/workflows/activity.yml.
//
//   GITHUB_TOKEN=... node scripts/build-activity.mjs [output dir]
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const USER = process.env.PROFILE_USER ?? "Michelle-Vava";
const token = process.env.GITHUB_TOKEN;
if (!token) throw new Error("Set GITHUB_TOKEN (any token that can read public data).");
const out = resolve(process.argv[2] ?? "assets");
mkdirSync(out, { recursive: true });

const query = `query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } }
    }
    repositories(first: 4, privacy: PUBLIC, ownerAffiliations: OWNER, orderBy: { field: PUSHED_AT, direction: DESC }) {
      nodes { name pushedAt }
    }
  }
}`;
const res = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json", "User-Agent": "profile-activity" },
  body: JSON.stringify({ query, variables: { login: USER } }),
});
const body = await res.json();
if (!res.ok || body.errors) throw new Error(`GitHub API: ${JSON.stringify(body.errors ?? body)}`);
const { contributionCalendar: cal } = body.data.user.contributionsCollection;
// The profile repo itself is pushed by this job every day; leave it out of "lately".
const repos = body.data.user.repositories.nodes.filter((r) => r.name !== USER).slice(0, 3);

const days = cal.weeks.flatMap((w) => w.contributionDays);
const max = Math.max(1, ...days.map((d) => d.contributionCount));
let longest = 0, run = 0;
for (const d of days) { run = d.contributionCount > 0 ? run + 1 : 0; longest = Math.max(longest, run); }
const activeDays = days.filter((d) => d.contributionCount > 0).length;

const THEMES = {
  dark: { card: "#161b22", border: "#30363d", text: "#e6edf3", muted: "#8b949e", empty: "#21262d", accent: "#2dd4bf" },
  light: { card: "#f6f8fa", border: "#d0d7de", text: "#1f2328", muted: "#59636e", empty: "#e6e9ec", accent: "#0f766e" },
};
const FONT = `-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif`;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function ago(iso) {
  const days = Math.floor((Date.now() - Date.parse(iso)) / 86_400_000);
  return days <= 0 ? "today" : days === 1 ? "yesterday" : days < 30 ? `${days} days ago` : `${Math.floor(days / 30)} mo ago`;
}

// Four steps by share of the busiest day, so one huge day doesn't wash out the rest.
const level = (n) => (n === 0 ? 0 : n <= max * 0.25 ? 1 : n <= max * 0.5 ? 2 : n <= max * 0.75 ? 3 : 4);
const OPACITY = [1, 0.3, 0.5, 0.75, 1];

function svg(t) {
  const W = 880, H = 236, cell = 11, gap = 3, step = cell + gap;
  const gx = 32 + 28, gy = 76;
  let cells = "", labels = "", lastMonth = -1;
  cal.weeks.forEach((w, c) => {
    const first = w.contributionDays[0];
    const m = Number(first.date.slice(5, 7)) - 1;
    if (m !== lastMonth && c < cal.weeks.length - 1) {
      if (lastMonth !== -1 || first.date.slice(8) <= "07") labels += `<text x="${gx + c * step}" y="${gy - 8}" font-size="10" fill="${t.muted}">${MONTHS[m]}</text>`;
      lastMonth = m;
    }
    for (const d of w.contributionDays) {
      const r = new Date(`${d.date}T00:00:00Z`).getUTCDay();
      const l = level(d.contributionCount);
      cells += `<rect x="${gx + c * step}" y="${gy + r * step}" width="${cell}" height="${cell}" rx="2.5" fill="${l ? t.accent : t.empty}" opacity="${OPACITY[l]}" style="animation-delay:${(c * 0.012).toFixed(3)}s"><title>${d.contributionCount} on ${d.date}</title></rect>`;
    }
  });
  const dayLabels = [[1, "Mon"], [3, "Wed"], [5, "Fri"]].map(([r, n]) => `<text x="32" y="${gy + r * step + 9}" font-size="10" fill="${t.muted}">${n}</text>`).join("");
  const lx = W - 32 - 30 - 5 * step;
  const legend = [0, 1, 2, 3, 4].map((l, i) => `<rect x="${lx + i * step}" y="35" width="${cell}" height="${cell}" rx="2.5" fill="${l ? t.accent : t.empty}" opacity="${OPACITY[l]}"/>`).join("");
  const lately = repos.map((r) => `<tspan font-weight="600" fill="${t.text}">${esc(r.name)}</tspan> ${ago(r.pushedAt)}`).join("   ·   ");
  const stats = `${cal.totalContributions.toLocaleString("en-US")} contributions · active ${activeDays} days · longest streak ${longest} days`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`Activity in the last year: ${stats}. Lately: ${repos.map((r) => r.name).join(", ")}.`)}">
<style>
  text { font-family: ${FONT}; }
  rect[style] { animation: pop .5s ease-out backwards; }
  @keyframes pop { from { opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
</style>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="${t.card}" stroke="${t.border}"/>
<text x="32" y="44" font-size="13" font-weight="600" letter-spacing="1.2" fill="${t.accent}">ACTIVITY</text>
<text x="132" y="44" font-size="12" fill="${t.muted}">${esc(stats)}</text>
<text x="${lx - 6}" y="44" font-size="10" text-anchor="end" fill="${t.muted}">less</text>
${legend}
<text x="${W - 32}" y="44" font-size="10" text-anchor="end" fill="${t.muted}">more</text>
${labels}${dayLabels}
${cells}
<text x="32" y="${H - 24}" font-size="12" fill="${t.muted}">Lately:   ${lately}</text>
<text x="${W - 32}" y="${H - 24}" font-size="10" text-anchor="end" fill="${t.muted}">updated ${new Date().toISOString().slice(0, 10)}</text>
</svg>`;
}

for (const [mode, t] of Object.entries(THEMES)) writeFileSync(join(out, `activity-${mode}.svg`), svg(t));
console.log(`${cal.totalContributions} contributions; lately ${repos.map((r) => r.name).join(", ")}`);
