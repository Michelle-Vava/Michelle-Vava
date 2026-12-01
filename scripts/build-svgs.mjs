// Generates the profile header and project cards as animated SVGs, light and dark.
// GitHub shows SVGs as images: no scripts, no web fonts, but CSS animation works.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const out = join(dirname(fileURLToPath(import.meta.url)), "assets");
mkdirSync(out, { recursive: true });

const THEMES = {
  dark: { bg: "#0d1117", card: "#161b22", border: "#30363d", text: "#e6edf3", muted: "#8b949e", faint: "#21262d", accent: "#2dd4bf", red: "#f85149", amber: "#d29922", green: "#3fb950" },
  light: { bg: "#ffffff", card: "#f6f8fa", border: "#d0d7de", text: "#1f2328", muted: "#59636e", faint: "#e6e9ec", accent: "#0f766e", red: "#cf222e", amber: "#9a6700", green: "#1a7f37" },
};
const FONT = `-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif`;
const MONO = `ui-monospace,SFMono-Regular,"SF Mono",Menlo,Consolas,monospace`;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Final state is the default; animations only run "from" it, so reduced motion shows the finished picture.
const baseStyle = (t) => `
  text { font-family: ${FONT}; }
  .mono { font-family: ${MONO}; }
  .draw { stroke-dasharray: 1; animation: draw 1.6s cubic-bezier(.2,.7,.2,1) backwards; }
  .fade { animation: fade .6s ease-out backwards; }
  .grow { transform-box: fill-box; transform-origin: bottom; animation: grow .9s cubic-bezier(.2,.7,.2,1) backwards; }
  .growx { transform-box: fill-box; transform-origin: left; animation: growx .9s cubic-bezier(.2,.7,.2,1) backwards; }
  .flow { stroke-dasharray: 4 6; animation: flow 1.2s linear infinite; }
  @keyframes draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
  @keyframes fade { from { opacity: 0; transform: translateY(4px); } }
  @keyframes grow { from { transform: scaleY(0); } }
  @keyframes growx { from { transform: scaleX(0); } }
  @keyframes flow { to { stroke-dashoffset: -20; } }
  @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
`;
const delay = (s) => `style="animation-delay:${s.toFixed(2)}s"`;

function rng(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const normal = () => Math.sqrt(-2 * Math.log(Math.max(next(), 1e-12))) * Math.cos(2 * Math.PI * next());
  return { next, normal };
}
const pathOf = (pts) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join("");

/* ---------- Header ---------- */

function header(t) {
  const W = 880, H = 240;
  const r = rng(7);
  const x0 = 500, y0 = 150, steps = 56, dx = 6.2;
  const walks = Array.from({ length: 40 }, () => {
    let y = y0;
    const pts = [[x0, y0]];
    for (let i = 1; i <= steps; i++) {
      y += r.normal() * 3.4 - 0.55;
      y = Math.max(28, Math.min(H - 24, y));
      pts.push([x0 + i * dx, y]);
    }
    return pts;
  });
  const median = Array.from({ length: steps + 1 }, (_, i) => {
    const ys = walks.map((w) => w[i][1]).sort((a, b) => a - b);
    return [x0 + i * dx, ys[Math.floor(ys.length / 2)]];
  });
  const band = (q) => Array.from({ length: steps + 1 }, (_, i) => {
    const ys = walks.map((w) => w[i][1]).sort((a, b) => a - b);
    return [x0 + i * dx, ys[Math.floor(q * (ys.length - 1))]];
  });
  const lo = band(0.1), hi = band(0.9);
  const area = pathOf(hi) + lo.slice().reverse().map(([x, y]) => `L${x.toFixed(1)},${y.toFixed(1)}`).join("") + "Z";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Michelle Vava. I build systems where the numbers have to be right.">
<style>${baseStyle(t)}</style>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="${t.card}" stroke="${t.border}"/>
<text x="40" y="66" font-size="13" font-weight="600" letter-spacing="1.2" fill="${t.accent}" class="fade">SOFTWARE ENGINEER · HALIFAX, NOVA SCOTIA</text>
<text x="40" y="112" font-size="40" font-weight="700" fill="${t.text}" class="fade" ${delay(0.1)}>Michelle Vava</text>
<text x="40" y="152" font-size="17" fill="${t.muted}" class="fade" ${delay(0.25)}>I build systems where the numbers have to be right:</text>
<text x="40" y="176" font-size="17" fill="${t.muted}" class="fade" ${delay(0.35)}>money, risk, and the forecasts people decide on.</text>
<text x="40" y="212" font-size="12.5" fill="${t.muted}" class="fade" ${delay(0.5)}><tspan fill="${t.accent}">●</tspan>  By day: pricing and underwriting software for an insurer</text>
<path d="${area}" fill="${t.accent}" opacity="0.08" class="fade" ${delay(1.9)}/>
${walks.map((w, i) => `<path d="${pathOf(w)}" pathLength="1" fill="none" stroke="${t.accent}" stroke-width="1" opacity="0.22" class="draw" ${delay(0.3 + i * 0.035)}/>`).join("\n")}
<path d="${pathOf(median)}" pathLength="1" fill="none" stroke="${t.accent}" stroke-width="2.5" stroke-linecap="round" class="draw" ${delay(1.7)}/>
<circle cx="${x0}" cy="${y0}" r="4" fill="${t.accent}"/>
<text x="${W - 32}" y="${H - 16}" font-size="11" text-anchor="end" fill="${t.muted}" class="fade" ${delay(2.2)}>40 simulated futures, one decision</text>
</svg>`;
}

/* ---------- Cards ---------- */

const CW = 440, CH = 230;
const MX = 24, MY = 140, MW = CW - 48, MH = 70; // motif box

function card(t, { name, meta, lines, motif }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${CW}" height="${CH}" viewBox="0 0 ${CW} ${CH}" role="img" aria-label="${esc(name)}: ${esc(lines.join(" "))}">
<style>${baseStyle(t)}</style>
<rect x="0.5" y="0.5" width="${CW - 1}" height="${CH - 1}" rx="12" fill="${t.card}" stroke="${t.border}"/>
<text x="24" y="42" font-size="20" font-weight="700" fill="${t.text}">${esc(name)}</text>
<text x="24" y="64" font-size="12" fill="${t.muted}">${esc(meta)}</text>
${lines.map((l, i) => `<text x="24" y="${96 + i * 21}" font-size="14" fill="${t.text}" opacity="0.88">${esc(l)}</text>`).join("\n")}
${motif(t)}
</svg>`;
}

const MOTIFS = {
  energy(t) {
    const nodes = [[60, 168], [150, 150], [230, 190], [300, 156], [380, 178], [110, 198], [340, 202]];
    const links = [[0, 1], [1, 3], [3, 4], [1, 2], [2, 4], [0, 5], [5, 2], [2, 6], [6, 4]];
    const curve = ([x1, y1], [x2, y2]) => `M${x1},${y1}Q${(x1 + x2) / 2},${Math.min(y1, y2) - 22} ${x2},${y2}`;
    return [
      ...links.map(([a, b], i) => `<path d="${curve(nodes[a], nodes[b])}" fill="none" stroke="${t.accent}" stroke-width="1.5" opacity="0.65" class="flow" style="animation-duration:${(1 + (i % 3) * 0.35).toFixed(2)}s"/>`),
      ...nodes.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 === 0 ? 6 : 4.5}" fill="${t.card}" stroke="${t.accent}" stroke-width="2" class="fade" ${delay(i * 0.08)}/>`),
    ].join("\n");
  },
  search(t) {
    const rows = [["notes/enso.md", 0.92], ["papers/kelvin-waves.md", 0.74], ["src/ocean.rs", 0.51], ["README.md", 0.28]];
    return `<rect x="${MX}" y="${MY}" width="140" height="24" rx="6" fill="${t.bg}" stroke="${t.border}"/>
<text x="${MX + 10}" y="${MY + 16}" font-size="12" class="mono fade" fill="${t.text}">"kelvin wave"</text>
<text x="${MX}" y="${MY + 44}" font-size="11" fill="${t.muted}" class="fade" ${delay(0.8)}>BM25 · 4 of 1,284 files</text>
${rows.map(([f, s], i) => {
  const y = MY + 10 + i * 15;
  return `<rect x="${MX + 312}" y="${y - 7}" width="${(70 * s + 10).toFixed(1)}" height="8" rx="4" fill="${t.accent}" opacity="${(1 - i * 0.18).toFixed(2)}" class="growx" ${delay(0.3 + i * 0.12)}/>
<text x="${MX + 304}" y="${y}" font-size="10.5" text-anchor="end" class="mono fade" fill="${t.muted}" ${delay(0.3 + i * 0.12)}>${esc(f)}</text>`;
}).join("\n")}`;
  },
  ledger(t) {
    const r = rng(3);
    const n = 30, x = (i) => MX + (i / (n - 1)) * MW, base = MY + 44;
    const mk = (drift, sd) => { let v = 0; return Array.from({ length: n }, (_, i) => { v += drift + r.normal() * sd; return [x(i), base - v]; }); };
    const a = mk(0.9, 0.5), b = mk(0.15, 0.5);
    const fan = (pts, w) => pathOf(pts.map(([px, py], i) => [px, py - (i / n) * w])) + pts.slice().reverse().map(([px, py], k) => `L${px.toFixed(1)},${(py + ((n - 1 - k) / n) * w).toFixed(1)}`).join("") + "Z";
    return `<line x1="${MX}" x2="${MX + MW}" y1="${base + 22}" y2="${base + 22}" stroke="${t.border}"/>
<path d="${fan(a, 16)}" fill="${t.accent}" opacity="0.12" class="fade" ${delay(1.2)}/>
<path d="${fan(b, 22)}" fill="${t.amber}" opacity="0.12" class="fade" ${delay(1.4)}/>
<path d="${pathOf(a)}" pathLength="1" fill="none" stroke="${t.accent}" stroke-width="2.2" stroke-linecap="round" class="draw"/>
<path d="${pathOf(b)}" pathLength="1" fill="none" stroke="${t.amber}" stroke-width="2.2" stroke-linecap="round" class="draw" ${delay(0.3)}/>
<text x="${MX + MW}" y="${a[n - 1][1] - 6}" font-size="11" text-anchor="end" fill="${t.accent}" class="fade" ${delay(1.5)}>as is</text>
<text x="${MX + MW}" y="${b[n - 1][1] + 16}" font-size="11" text-anchor="end" fill="${t.amber}" class="fade" ${delay(1.6)}>with the car loan</text>`;
  },
  rain(t) {
    const r = rng(11);
    const n = 30, w = MW / n;
    const bars = Array.from({ length: n }, (_, i) => {
      const wet = i > 18 ? 0.55 + r.next() * 0.45 : r.next() * 0.35;
      return Math.max(0.06, r.next() < 0.25 && i < 18 ? 0.04 : wet);
    });
    return `${bars.map((h, i) => {
      const bh = h * (MH - 18);
      return `<rect x="${(MX + i * w + 1.5).toFixed(1)}" y="${(MY + MH - 6 - bh).toFixed(1)}" width="${(w - 3).toFixed(1)}" height="${bh.toFixed(1)}" rx="2" fill="${i < 14 ? t.muted : t.accent}" opacity="${i < 14 ? 0.45 : 0.9}" class="grow" ${delay(i * 0.03)}/>`;
    }).join("\n")}
<line x1="${MX + 14 * w}" x2="${MX + 14 * w}" y1="${MY - 2}" y2="${MY + MH - 4}" stroke="${t.border}" stroke-dasharray="3 3"/>
<text x="${MX + 14 * w - 6}" y="${MY + 6}" font-size="10" text-anchor="end" fill="${t.muted}">last 2 weeks</text>
<text x="${MX + 14 * w + 6}" y="${MY + 6}" font-size="10" fill="${t.muted}">forecast</text>
<rect x="${MX + MW - 64}" y="${MY - 8}" width="64" height="20" rx="10" fill="${t.green}" class="fade" ${delay(1.2)}/>
<text x="${MX + MW - 32}" y="${MY + 6}" font-size="11" font-weight="700" text-anchor="middle" fill="${t.card}" class="fade" ${delay(1.2)}>PLANT</text>`;
  },
  terminal(t) {
    const rows = [["✔", t.green, "No private keys in git history"], ["✖", t.red, ".env committed: still on main"], ["!", t.amber, "README.md is very short"], ["✔", t.green, "LICENSE found"]];
    return `<rect x="${MX}" y="${MY - 10}" width="${MW}" height="${MH + 6}" rx="8" fill="${t.bg}" stroke="${t.border}"/>
<text x="${MX + 12}" y="${MY + 6}" font-size="11" class="mono" fill="${t.muted}">$ pushready ./my-app</text>
${rows.map(([icon, c, txt], i) => `<g class="fade" ${delay(0.4 + i * 0.35)}><text x="${MX + 14}" y="${MY + 22 + i * 12}" font-size="11" class="mono" fill="${c}">${icon}</text><text x="${MX + 30}" y="${MY + 22 + i * 12}" font-size="11" class="mono" fill="${t.text}">${esc(txt)}</text></g>`).join("\n")}`;
  },
  diff(t) {
    const rows = [["BREAKING", t.red, "DELETE /products/{id}  endpoint removed"], ["BREAKING", t.red, "GET /products  new required “currency”"], ["WARNING", t.amber, "GET /products/{id}  new enum value"], ["SAFE", t.green, "GET /categories  new endpoint"]];
    return rows.map(([tag, c, txt], i) => {
      const y = MY + i * 17;
      return `<g class="fade" ${delay(0.2 + i * 0.25)}><rect x="${MX}" y="${y - 2}" width="66" height="15" rx="4" fill="${c}" opacity="0.16"/><text x="${MX + 33}" y="${y + 9}" font-size="9.5" font-weight="700" text-anchor="middle" class="mono" fill="${c}">${tag}</text><text x="${MX + 76}" y="${y + 9}" font-size="11" class="mono" fill="${t.text}">${esc(txt)}</text></g>`;
    }).join("\n");
  },
  histogram(t) {
    const r = rng(5);
    const bins = new Array(24).fill(0);
    for (let k = 0; k < 4000; k++) {
      const v = 9 + r.normal() * 2.2 + Math.max(0, r.normal()) * 2.5;
      const b = Math.floor(v);
      if (b >= 0 && b < bins.length) bins[b]++;
    }
    const max = Math.max(...bins), w = MW / bins.length, cut = 11;
    return `${bins.map((c, i) => {
      const h = (c / max) * (MH - 16);
      return `<rect x="${(MX + i * w + 1).toFixed(1)}" y="${(MY + MH - 6 - h).toFixed(1)}" width="${(w - 2).toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="${t.accent}" opacity="${i < cut ? 0.9 : 0.35}" class="grow" ${delay(i * 0.035)}/>`;
    }).join("\n")}
<line x1="${MX + cut * w}" x2="${MX + cut * w}" y1="${MY - 6}" y2="${MY + MH - 4}" stroke="${t.text}" stroke-width="1.5" class="fade" ${delay(1)}/>
<text x="${MX + cut * w + 8}" y="${MY + 4}" font-size="12" font-weight="700" fill="${t.text}" class="fade" ${delay(1.1)}>62% within 20 days</text>`;
  },
  quote(t) {
    const rows = [["Brand design, client in Halifax", "2,400.00", t.text, 400], ["HST (NS) 15%", "360.00", t.muted, 400], ["Total", "2,760.00", t.text, 700]];
    return `${rows.map(([l, v, c, wgt], i) => `<g class="fade" ${delay(0.2 + i * 0.3)}><text x="${MX}" y="${MY + 8 + i * 20}" font-size="12" font-weight="${wgt}" fill="${c}">${esc(l)}</text><text x="${MX + MW}" y="${MY + 8 + i * 20}" font-size="12" font-weight="${wgt}" text-anchor="end" class="mono" fill="${c}">$${v}</text></g>`).join("\n")}
<line x1="${MX}" x2="${MX + MW}" y1="${MY + 32}" y2="${MY + 32}" stroke="${t.border}" class="growx" ${delay(0.7)}/>
<text x="${MX}" y="${MY + 66}" font-size="11" fill="${t.amber}" class="fade" ${delay(1.2)}>Heads up: $4,100 left before the $30K small-supplier limit</text>`;
  },
};

const CARDS = [
  { file: "world-energy-sim", name: "world-energy-sim", meta: "Python · in progress", lines: ["Simulates the world's energy system on real data.", "What if a war cuts gas exports? Follow the ripple."], motif: MOTIFS.energy },
  { file: "local-search", name: "local-search", meta: "Rust · in progress", lines: ["A search engine for your own files, from scratch:", "inverted index, BM25 ranking, incremental updates."], motif: MOTIFS.search },
  { file: "ledgerly", name: "ledgerly", meta: "TypeScript · Next.js · SQLite", lines: ["Household finance on a double-entry journal:", "always balanced, undoable, with what-if forecasts."], motif: MOTIFS.ledger },
  { file: "kurima", name: "kurima", meta: "TypeScript · PWA · live demo", lines: ["Should I plant yet? Satellite rain data turned into", "a plant-or-wait signal for farmers across Africa."], motif: MOTIFS.rain },
  { file: "pushready", name: "pushready", meta: "Node.js · CLI", lines: ["Checks a repo before you make it public: secrets", "left in history, committed .env, missing licence."], motif: MOTIFS.terminal },
  { file: "specdrift", name: "specdrift", meta: "TypeScript · CLI", lines: ["Diffs two OpenAPI specs and explains which", "changes break your clients, in plain English."], motif: MOTIFS.diff },
  { file: "montecarlo", name: "montecarlo", meta: "TypeScript · library", lines: ["Describe what you're unsure about, get the odds.", "Seeded, so the same inputs give the same answer."], motif: MOTIFS.histogram },
  { file: "loonie", name: "loonie", meta: "TypeScript · live demo", lines: ["Money tools for Canadian freelancers, built on a", "tested GST/HST/PST/QST tax engine."], motif: MOTIFS.quote },
];

/* ---------- Links, principles, stack ---------- */

// No font metrics in Node: a conservative per-character width keeps chips from clipping.
const textWidth = (s, size) => s.length * size * 0.56;

function link(t, label) {
  const w = Math.round(textWidth(label, 13) + 44), h = 34;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">
<style>${baseStyle(t)}</style>
<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="${h / 2}" fill="${t.card}" stroke="${t.border}"/>
<circle cx="16" cy="${h / 2}" r="3.5" fill="${t.accent}"/>
<text x="28" y="${h / 2 + 4.5}" font-size="13" font-weight="600" fill="${t.text}">${esc(label)} ↗</text>
</svg>`;
}

const PRINCIPLES = [
  ["Write the rules down first", ["Tax rules, planting rules, ledger invariants:", "each has a spec the tests check against."]],
  ["Check against something independent", ["A brute-force search, a hand-worked example,", "history the model never saw."]],
  ["Show the uncertainty", ["A forecast is a range, not a line. Where a", "number is a guess, the screen says so."]],
  ["Keep people's data theirs", ["Most of these run locally or in the browser,", "and every demo uses made-up data."]],
];

function principles(t) {
  const W = 880, H = 300, colW = 416;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="How I work: ${esc(PRINCIPLES.map(([h, l]) => `${h}. ${l.join(" ")}`).join(" "))}">
<style>${baseStyle(t)}</style>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="${t.card}" stroke="${t.border}"/>
<text x="32" y="44" font-size="13" font-weight="600" letter-spacing="1.2" fill="${t.accent}">HOW I WORK</text>
${PRINCIPLES.map(([head, lines], i) => {
  const x = 32 + (i % 2) * colW, y = 84 + Math.floor(i / 2) * 116;
  return `<g class="fade" ${delay(0.15 + i * 0.15)}>
<text x="${x}" y="${y}" font-size="12" font-weight="700" class="mono" fill="${t.accent}">0${i + 1}</text>
<rect x="${x + 28}" y="${y - 5}" width="24" height="2" rx="1" fill="${t.accent}" class="growx" ${delay(0.3 + i * 0.15)}/>
<text x="${x}" y="${y + 26}" font-size="16" font-weight="700" fill="${t.text}">${esc(head)}</text>
${lines.map((l, k) => `<text x="${x}" y="${y + 48 + k * 19}" font-size="13.5" fill="${t.muted}">${esc(l)}</text>`).join("")}
</g>`;
}).join("\n")}
</svg>`;
}

const STACK = [
  ["Day to day", ["C#", ".NET", "React", "TypeScript", "Azure", "SQL Server"]],
  ["Side projects", ["Next.js", "Node.js", "Python", "Rust", "PostgreSQL", "SQLite", "Playwright", "Vitest"]],
];

function stack(t) {
  const W = 880, rowH = 40, H = 32 + STACK.length * rowH + 8;
  let rows = "";
  STACK.forEach(([label, items], r) => {
    const y = 28 + r * rowH;
    rows += `<text x="32" y="${y + 17}" font-size="12" fill="${t.muted}">${esc(label)}</text>`;
    let x = 140;
    items.forEach((item, i) => {
      const w = Math.round(textWidth(item, 12) + 22);
      rows += `<g class="fade" ${delay(0.05 * (i + r * 6))}><rect x="${x}" y="${y}" width="${w}" height="26" rx="13" fill="${t.bg}" stroke="${t.border}"/><text x="${x + w / 2}" y="${y + 17}" font-size="12" text-anchor="middle" fill="${t.text}">${esc(item)}</text></g>`;
      x += w + 8;
    });
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Tools: ${esc(STACK.map(([l, i]) => `${l}: ${i.join(", ")}`).join(". "))}">
<style>${baseStyle(t)}</style>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="${t.card}" stroke="${t.border}"/>
${rows}
</svg>`;
}

const EARLIER = [
  ["booknow", "BookNow", "Same-day booking for local services in Halifax", "Web + mobile"],
  ["vehiclehub", "VehicleHub", "Vehicle manager for personal cars, families and small fleets", "TypeScript"],
  ["ridesplit", "RideSplit", "Car-sharing for students and commuters", "React Native · Expo beta"],
  ["shareeats", "ShareEats", "Community food marketplace, a university team project", "Django · PostgreSQL"],
  ["eats", "eatsbymichelle.com", "Site for my meal-prep business", "Live site"],
];

/** One slim row per earlier project; stacked, they read as a list inside one frame. */
function earlierRow(t, [, name, desc, meta], i) {
  const W = 880, H = 48;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`${name}: ${desc}`)}">
<style>${baseStyle(t)}</style>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="10" fill="${t.card}" stroke="${t.border}"/>
<g class="fade" ${delay(i * 0.08)}>
<text x="24" y="29" font-size="14" font-weight="700" fill="${t.text}">${esc(name)}</text>
<text x="${24 + 180}" y="29" font-size="13.5" fill="${t.muted}">${esc(desc)}</text>
<text x="${W - 24}" y="29" font-size="12" text-anchor="end" fill="${t.muted}">${esc(meta)} ↗</text>
</g>
</svg>`;
}

for (const [mode, t] of Object.entries(THEMES)) {
  EARLIER.forEach((row, i) => writeFileSync(join(out, `earlier-${row[0]}-${mode}.svg`), earlierRow(t, row, i)));
  writeFileSync(join(out, `link-kurima-${mode}.svg`), link(t, "Try kurima live"));
  writeFileSync(join(out, `link-loonie-${mode}.svg`), link(t, "Try loonie live"));
  writeFileSync(join(out, `header-${mode}.svg`), header(t));
  writeFileSync(join(out, `link-portfolio-${mode}.svg`), link(t, "Portfolio"));
  writeFileSync(join(out, `link-linkedin-${mode}.svg`), link(t, "LinkedIn"));
  writeFileSync(join(out, `principles-${mode}.svg`), principles(t));
  writeFileSync(join(out, `stack-${mode}.svg`), stack(t));
  for (const c of CARDS) writeFileSync(join(out, `${c.file}-${mode}.svg`), card(t, c));
}
console.log(`Wrote ${2 + CARDS.length * 2} SVGs to ${out}`);
