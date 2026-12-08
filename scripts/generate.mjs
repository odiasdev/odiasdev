// Draws every SVG in ../assets (light + dark) for the odiasdev profile README.
//   node scripts/generate.mjs            live GitHub numbers (uses GITHUB_TOKEN when set)
//   node scripts/generate.mjs --offline  no network: snapshot numbers, report card shows dashes
// Fonts are embedded (OFL, latin subsets from Fontsource) so the graphics look the same everywhere.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const USER = "odiasdev";
const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "..", "assets");
const OFFLINE = process.argv.includes("--offline");

// ---- edit me ---------------------------------------------------------------
const ARENA = {
  name: "Arena App",
  kicker: "SaaS for sports arenas",
  lines: ["Bookings, courts and the bar tab in one", "place, so the owner sees what is left", "at the end of the month."],
  cta: "visit the site",
};
// ---------------------------------------------------------------------------

const FONT_FILES = {
  sans4: ["Inter", 400, "normal", "inter-latin-400-normal.woff2"],
  sans6: ["Inter", 600, "normal", "inter-latin-600-normal.woff2"],
  sans8: ["Inter", 800, "normal", "inter-latin-800-normal.woff2"],
  mono4: ["JB", 400, "normal", "jetbrains-mono-latin-400-normal.woff2"],
  mono7: ["JB", 700, "normal", "jetbrains-mono-latin-700-normal.woff2"],
  serif: ["Serif", 400, "italic", "instrument-serif-latin-400-italic.woff2"],
};
const fontCss = (keys) =>
  keys.map((k) => {
    const [fam, w, st, file] = FONT_FILES[k];
    const b64 = readFileSync(join(HERE, "fonts", file)).toString("base64");
    return `@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url(data:font/woff2;base64,${b64}) format('woff2')}`;
  }).join("");

const THEMES = {
  dark: {
    card: "#0e1311", border: "#222c26", text: "#edf3ef", muted: "#8d9a92", faint: "#17201b", dot: "#1f2a24",
    accent: "#c6f135", accentText: "#c6f135", ink: "#0b0f0c", blue: "#7cc4ff", warm: "#ffb454", pink: "#ff6b8b", violet: "#b69cff",
    kw: "#ff8f7a", str: "#c6f135", fn: "#7cc4ff", com: "#6b7a71", glow: 0.22,
    paper: "#f3efe4", pInk: "#1f1c17", pMuted: "#7a7263", pRule: "#d3cab6", stamp: "#c0392b",
  },
  light: {
    card: "#fbfcf9", border: "#dde4da", text: "#111813", muted: "#5b6a60", faint: "#eef2ea", dot: "#e3e9df",
    accent: "#c6f135", accentText: "#4d7c0f", ink: "#0b0f0c", blue: "#0969da", warm: "#b45309", pink: "#be185d", violet: "#6d4fd6",
    kw: "#c2410c", str: "#4d7c0f", fn: "#0969da", com: "#7c8a81", glow: 0.35,
    paper: "#fffdf6", pInk: "#1f1c17", pMuted: "#7a7263", pRule: "#ddd4c0", stamp: "#c0392b",
  },
};

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const SANS = "font-family:'Inter',-apple-system,'Segoe UI',sans-serif";
const MONO = "font-family:'JB',ui-monospace,Consolas,monospace";
const SERIF = "font-family:'Serif',Georgia,serif;font-style:italic";
const svg = (w, h, label, fonts, body, css = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">` +
  `<title>${esc(label)}</title><style>${fontCss(fonts)}.s{${SANS}}.m{${MONO}}.f{${SERIF}}${css}</style>${body}</svg>`;
const card = (t, W, H, r = 16) => `<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="${r}" fill="${t.card}" stroke="${t.border}"/>`;
const dots = (t, id) => `<defs><pattern id="${id}" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="${t.dot}"/></pattern></defs>`;
const monoW = (s, size) => s.length * size * 0.6;
const chip = (t, x, y, label, { fill = "none", color = t.muted, stroke = t.border, size = 12 } = {}) => {
  const w = monoW(label, size) + 22;
  return { w, svg: `<rect x="${x}" y="${y}" width="${w}" height="${size + 14}" rx="${(size + 14) / 2}" fill="${fill}" stroke="${stroke}"/><text x="${x + w / 2}" y="${y + size + 3.5}" class="m" font-size="${size}" fill="${color}" text-anchor="middle">${esc(label)}</text>` };
};

// ============================================================== hero
function hero(t, d) {
  const W = 1000, H = 380;
  // typed terminal lines: [prompt?, text, color, delay]
  const term = [
    [true, "whoami", t.text, 0.4], [false, "lucas dias", t.accentText, 1.2],
    [true, "cat now.txt", t.text, 1.6], [false, "arena app · puc minas", t.text, 2.6],
    [true, `ls ~/projects | wc -l`, t.text, 3.0], [false, String(d.repoCount), t.warm, 4.2],
  ];
  const tx = 608, ty0 = 116;
  const termSvg = term.map(([p, s, c, delay], i) => {
    const y = ty0 + i * 27;
    const x = p ? tx + 22 : tx;
    const w = monoW(s, 14) + 4;
    const prompt = p ? `<text x="${tx}" y="${y}" class="m" font-size="14" fill="${t.accentText}">$</text>` : "";
    const anim = p ? `type${i}` : `show${i}`;
    return `${prompt}<text x="${x}" y="${y}" class="m" font-size="14" fill="${c}">${esc(s)}</text>
      <rect class="${anim}" x="${x - 1}" y="${y - 15}" width="${w + 2}" height="20" fill="${t.faint}"/>`;
  }).join("");
  const termCss = term.map(([p, s, , delay], i) => {
    const w = monoW(s, 14) + 6;
    return p
      ? `.type${i}{animation:ty${i} ${(s.length * 0.06).toFixed(2)}s steps(${s.length}) ${delay}s both}@keyframes ty${i}{from{transform:translateX(0)}to{transform:translateX(${w}px)}}`
      : `.show${i}{animation:sh 0.01s ${delay}s both}`;
  }).join("") + `@keyframes sh{to{opacity:0}}`;

  let cx = 48;
  const chips = [`${d.repoCount} public repos`, "since feb 2025", "kotlin · swift · ts · python"].map((l) => {
    const c = chip(t, cx, 304, l, { size: 13 });
    cx += c.w + 10;
    return c.svg;
  }).join("");

  const body = `${dots(t, "g")}
  <defs><radialGradient id="gl" cx="0.85" cy="0" r="0.7"><stop offset="0" stop-color="${t.accent}" stop-opacity="${t.glow * 0.7}"/><stop offset="1" stop-color="${t.accent}" stop-opacity="0"/></radialGradient>
  <clipPath id="c"><rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16"/></clipPath></defs>
  ${card(t, W, H)}
  <g clip-path="url(#c)"><rect width="${W}" height="${H}" fill="url(#g)"/><rect width="${W}" height="${H}" fill="url(#gl)"/></g>
  <text x="48" y="64" class="m" font-size="13" fill="${t.muted}">~/odiasdev · belo horizonte, br</text>
  <text x="48" y="158" class="s" font-size="76" font-weight="800" fill="${t.text}" letter-spacing="-2.5">Lucas Dias</text>
  <text x="50" y="200" class="s" font-size="19" fill="${t.muted}">Software engineering student at <tspan fill="${t.text}" font-weight="600">PUC Minas</tspan>.</text>
  <text x="49" y="246" class="f" font-size="31" fill="${t.text}">building web &amp; mobile apps,</text>
  <text x="49" y="280" class="f" font-size="31" fill="${t.accentText}">one project at a time.</text>
  ${chips}
  <g>
    <rect x="584" y="48" width="372" height="232" rx="12" fill="${t.faint}" stroke="${t.border}"/>
    <circle cx="604" cy="68" r="5" fill="#ff5f57"/><circle cx="620" cy="68" r="5" fill="#febc2e"/><circle cx="636" cy="68" r="5" fill="#28c840"/>
    <text x="770" y="72" class="m" font-size="11" fill="${t.muted}" text-anchor="middle">zsh</text>
    <path d="M584 86 H956" stroke="${t.border}"/>
    ${termSvg}
    <rect class="cur" x="${tx + 22}" y="${ty0 + 6 * 27 - 15}" width="9" height="18" fill="${t.accent}"/>
    <text x="${tx}" y="${ty0 + 6 * 27}" class="m" font-size="14" fill="${t.accentText}">$</text>
  </g>
  <g class="pulse"><circle cx="836" cy="322" r="5" fill="${t.accent}"/></g>
  <text x="850" y="327" class="m" font-size="13" fill="${t.text}">open to internships</text>`;
  return svg(W, H, `Lucas Dias, software engineering student at PUC Minas, building web and mobile apps, one project at a time. ${d.repoCount} public repos since February 2025. Open to internships.`,
    ["sans4", "sans6", "sans8", "mono4", "serif"], body,
    termCss + `.cur{animation:bl 1.1s steps(1) 4.4s infinite both}@keyframes bl{0%{opacity:1}50%{opacity:0}}
    .pulse{transform-origin:836px 322px;animation:pu 2s ease-in-out infinite}@keyframes pu{50%{opacity:.35;transform:scale(1.5)}}`);
}

// ============================================================== arena featured
function arena(t) {
  const W = 1000, H = 440;
  const courts = ["Quadra 1", "Quadra 2", "Quadra 3"];
  const hours = ["17h", "18h", "19h", "20h", "21h", "22h"];
  const gx = 646, gy = 140, cw = 96, rh = 34;
  const bookings = [
    [0, 0, 2, t.accent, "Futevôlei"], [1, 1, 1, t.blue, "Beach tennis"], [2, 0, 1, t.warm, "Vôlei"],
    [0, 3, 1, t.pink, "Aula"], [1, 3, 3, t.accent, "Torneio"], [2, 2, 2, t.violet, "Beach tennis"], [0, 5, 1, t.blue, "Vôlei"],
  ];
  const grid = `
    ${courts.map((c, i) => `<text x="${gx + i * cw + 8}" y="${gy - 10}" class="m" font-size="11" fill="${t.muted}">${c}</text>`).join("")}
    ${hours.map((h, i) => `<text x="${gx - 12}" y="${gy + i * rh + 21}" class="m" font-size="11" fill="${t.muted}" text-anchor="end">${h}</text>
      <path d="M${gx} ${gy + i * rh} H${gx + 3 * cw}" stroke="${t.border}"/>`).join("")}
    ${bookings.map(([c, r, len, col, label], i) => `<g class="bk" style="animation-delay:${0.2 + i * 0.12}s">
      <rect x="${gx + c * cw + 4}" y="${gy + r * rh + 3}" width="${cw - 8}" height="${len * rh - 6}" rx="7" fill="${col}" opacity=".9"/>
      <text x="${gx + c * cw + 12}" y="${gy + r * rh + 21}" class="s" font-size="11" font-weight="600" fill="${t.ink}">${esc(label)}</text></g>`).join("")}`;
  let cx = 48;
  const tags = ["bookings", "courts", "bar tab", "reports"].map((l) => { const c = chip(t, cx, 318, l); cx += c.w + 8; return c.svg; }).join("");
  const ctaW = monoW(ARENA.cta + " →", 14) + 36;
  const body = `${dots(t, "g")}
  <defs><radialGradient id="gl" cx="0.75" cy="0.6" r="0.6"><stop offset="0" stop-color="${t.accent}" stop-opacity="${t.glow * 0.8}"/><stop offset="1" stop-color="${t.accent}" stop-opacity="0"/></radialGradient>
  <clipPath id="c"><rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16"/></clipPath></defs>
  ${card(t, W, H)}
  <g clip-path="url(#c)"><rect width="${W}" height="${H}" fill="url(#g)"/><rect width="${W}" height="${H}" fill="url(#gl)"/></g>
  <text x="48" y="66" class="m" font-size="12" fill="${t.accentText}" letter-spacing="2">FEATURED PROJECT</text>
  ${chip(t, 220, 51, "private code", { size: 11 }).svg}
  <text x="46" y="134" class="s" font-size="58" font-weight="800" fill="${t.text}" letter-spacing="-2">${esc(ARENA.name)}</text>
  <text x="48" y="174" class="f" font-size="28" fill="${t.accentText}">${esc(ARENA.kicker)}</text>
  ${ARENA.lines.map((l, i) => `<text x="48" y="${216 + i * 26}" class="s" font-size="17" fill="${t.muted}">${esc(l)}</text>`).join("")}
  ${tags}
  <rect x="48" y="364" width="${ctaW}" height="40" rx="20" fill="${t.accent}"/>
  <text x="${48 + ctaW / 2}" y="389" class="m" font-size="14" font-weight="700" fill="${t.ink}" text-anchor="middle">${esc(ARENA.cta)} →</text>
  <g>
    <rect x="556" y="48" width="400" height="344" rx="14" fill="${t.card}" stroke="${t.border}"/>
    <path d="M556 92 H956" stroke="${t.border}"/>
    <circle cx="576" cy="70" r="4.5" fill="${t.border}"/><circle cx="590" cy="70" r="4.5" fill="${t.border}"/><circle cx="604" cy="70" r="4.5" fill="${t.border}"/>
    <text x="756" y="75" class="s" font-size="13" font-weight="600" fill="${t.text}" text-anchor="middle">Agenda · hoje</text>
    <rect x="890" y="62" width="48" height="18" rx="9" fill="${t.faint}"/><text x="914" y="75" class="m" font-size="10" fill="${t.muted}" text-anchor="middle">+ novo</text>
    ${grid}
  </g>
  <g class="tab">
    <rect x="452" y="262" width="150" height="150" rx="14" fill="${t.card}" stroke="${t.border}"/>
    <text x="468" y="290" class="s" font-size="13" font-weight="800" fill="${t.text}">Comanda</text>
    <text x="586" y="290" class="m" font-size="10" fill="${t.muted}" text-anchor="end">mesa 4</text>
    ${[0, 1, 2, 3].map((i) => `<rect x="468" y="${304 + i * 18}" width="${[78, 62, 88, 54][i]}" height="7" rx="3.5" fill="${t.border}"/><rect x="570" y="${304 + i * 18}" width="16" height="7" rx="3.5" fill="${t.border}"/>`).join("")}
    <rect x="468" y="380" width="118" height="20" rx="10" fill="${t.accent}"/><text x="527" y="394" class="m" font-size="10" font-weight="700" fill="${t.ink}" text-anchor="middle">fechar conta</text>
  </g>`;
  return svg(W, H, `${ARENA.name}: ${ARENA.kicker}. ${ARENA.lines.join(" ")} Code is private.`,
    ["sans4", "sans6", "sans8", "mono4", "mono7", "serif"], body,
    `.bk{animation:in .5s cubic-bezier(.2,.8,.2,1) both}@keyframes in{from{opacity:0;transform:translateY(6px)}}
     .tab{animation:fl 6s ease-in-out infinite}@keyframes fl{50%{transform:translateY(-6px)}}`);
}

// ============================================================== project tiles
const PROJECTS = [
  { id: "gmaps", name: "webscrap-gmaps", desc: "Google Maps listings → a clean spreadsheet", tags: ["python", "scraping"], color: "pink",
    art: (t, c) => `
      <rect x="120" y="34" width="150" height="96" rx="10" fill="${t.faint}" stroke="${t.border}"/>
      <path d="M120 86 L270 70 M162 34 L178 130 M120 116 L270 104 M226 34 L236 130" stroke="${t.border}" stroke-width="4"/>
      <g class="bob"><path d="M196 50c-11 0-19 8-19 18 0 14 19 31 19 31s19-17 19-31c0-10-8-18-19-18z" fill="${c}"/><circle cx="196" cy="68" r="6" fill="${t.card}"/></g>
      <path d="M282 82 h28" stroke="${t.muted}" stroke-width="2" stroke-dasharray="3 4" marker-end="url(#ar)"/>
      <rect x="320" y="44" width="110" height="76" rx="8" fill="${t.card}" stroke="${t.border}"/>
      ${[0, 1, 2, 3].map((i) => `<rect x="330" y="${56 + i * 15}" width="${[40, 52, 34, 46][i]}" height="6" rx="3" fill="${i === 0 ? c : t.border}"/><rect x="390" y="${56 + i * 15}" width="30" height="6" rx="3" fill="${i === 0 ? c : t.border}"/>`).join("")}` },
  { id: "weather", name: "weatherapp", desc: "Live forecast for any city, in the browser", tags: ["javascript", "api"], color: "warm",
    art: (t, c) => `
      <g class="spin" style="transform-origin:200px 74px">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M200 36v-10" stroke="${c}" stroke-width="4" stroke-linecap="round" transform="rotate(${a} 200 74)"/>`).join("")}</g>
      <circle cx="200" cy="74" r="26" fill="${c}"/>
      <path d="M170 122h64a18 18 0 0 0 0-36 24 24 0 0 0-46-5 19 19 0 0 0-18 41z" fill="${t.text}" opacity=".85"/>
      <text x="292" y="90" class="f" font-size="54" fill="${t.text}">24°</text>
      ${[0, 1, 2, 3, 4].map((i) => `<rect x="${296 + i * 18}" y="${122 - [18, 26, 22, 30, 14][i]}" width="10" height="${[18, 26, 22, 30, 14][i]}" rx="3" fill="${i === 3 ? c : t.border}"/>`).join("")}` },
  { id: "spotify", name: "SpotifyClone-Swift", desc: "Spotify's player screens rebuilt in Swift", tags: ["swift", "ios"], color: "accent",
    art: (t, c) => `
      <rect x="208" y="16" width="84" height="134" rx="16" fill="${t.faint}" stroke="${t.border}" stroke-width="2"/>
      <defs><linearGradient id="al" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="${t.blue}"/></linearGradient></defs>
      <rect x="220" y="32" width="60" height="56" rx="6" fill="url(#al)"/>
      <rect x="220" y="96" width="40" height="5" rx="2.5" fill="${t.text}"/><rect x="220" y="106" width="28" height="4" rx="2" fill="${t.muted}"/>
      <rect x="220" y="118" width="60" height="3" rx="1.5" fill="${t.border}"/><rect class="prog" x="220" y="118" width="60" height="3" rx="1.5" fill="${c}"/>
      <circle cx="250" cy="136" r="8" fill="${t.text}"/><path d="M247 132v8l7-4z" fill="${t.card}"/>
      ${[0, 1, 2, 3, 4, 5].map((i) => `<rect class="eq" style="animation-delay:${i * 0.15}s;transform-origin:${320 + i * 12}px 120px" x="${316 + i * 12}" y="70" width="7" height="50" rx="3.5" fill="${c}" opacity=".85"/>`).join("")}
      ${[0, 1, 2, 3, 4, 5].map((i) => `<rect class="eq" style="animation-delay:${0.4 + i * 0.15}s;transform-origin:${116 + i * 12}px 120px" x="${112 + i * 12}" y="70" width="7" height="50" rx="3.5" fill="${c}" opacity=".5"/>`).join("")}` },
  { id: "saudeja", name: "SaudeJa", desc: "Android app for health care access", tags: ["kotlin", "android"], color: "pink",
    art: (t, c) => `
      <rect x="208" y="16" width="84" height="134" rx="16" fill="${t.faint}" stroke="${t.border}" stroke-width="2"/>
      <path d="M250 112s-26-15-26-34c0-9 7-16 15-16 5 0 9 3 11 7 2-4 6-7 11-7 8 0 15 7 15 16 0 19-26 34-26 34z" fill="${c}"/>
      <path class="ecg" d="M100 82h60l10-22 14 46 12-34 8 10h132" fill="none" stroke="${c}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round" pathLength="100"/>
      <rect x="220" y="124" width="60" height="6" rx="3" fill="${t.border}"/><rect x="220" y="134" width="40" height="6" rx="3" fill="${t.border}"/>` },
];

function tile(t, p) {
  const W = 490, H = 270;
  const c = t[p.color];
  let x = 28;
  const tags = p.tags.map((l) => { const ch = chip(t, x, 222, l); x += ch.w + 8; return ch.svg; }).join("");
  const body = `${dots(t, "g")}
  <defs><linearGradient id="tint" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".16"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>
  <marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="${t.muted}"/></marker>
  <clipPath id="c"><rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16"/></clipPath></defs>
  ${card(t, W, H)}
  <g clip-path="url(#c)"><rect width="${W}" height="160" fill="url(#g)"/><rect width="${W}" height="160" fill="url(#tint)"/></g>
  <path d="M0.5 160 H${W - 0.5}" stroke="${t.border}"/>
  <g transform="translate(-5 0)">${p.art(t, c)}</g>
  <text x="28" y="194" class="s" font-size="21" font-weight="800" fill="${t.text}" letter-spacing="-.4">${esc(p.name)}</text>
  <text x="28" y="214" class="s" font-size="14" fill="${t.muted}">${esc(p.desc)}</text>
  ${tags}
  <text x="${W - 28}" y="239" class="m" font-size="16" fill="${t.accentText}" text-anchor="end">↗</text>`;
  return svg(W, H, `${p.name}: ${p.desc}`, ["sans4", "sans8", "mono4", "serif"], body,
    `.bob{animation:bo 2.4s ease-in-out infinite}@keyframes bo{50%{transform:translateY(-5px)}}
     .spin{animation:sp 18s linear infinite}@keyframes sp{to{transform:rotate(360deg)}}
     .eq{animation:eq 1.1s ease-in-out infinite alternate}@keyframes eq{from{transform:scaleY(.25)}to{transform:scaleY(1)}}
     .prog{transform-origin:220px 0;animation:pr 6s linear infinite}@keyframes pr{from{transform:scaleX(0)}to{transform:scaleX(1)}}
     .ecg{stroke-dasharray:100;animation:ec 2.6s ease-in-out infinite}@keyframes ec{from{stroke-dashoffset:100}60%,to{stroke-dashoffset:0}}`);
}

// ============================================================== timeline
// Snapshot of repo dates (used offline / when the API is unavailable).
const SNAPSHOT = ["2025-02", 8, "2025-03", 3, "2025-04", 2, "2025-05", 3, "2025-06", 1, "2025-07", 3, "2025-09", 1, "2026-08", 2, "2026-09", 3, "2026-11", 2];
// [from, to, label, row]; "now" = current month. Phases on the same row must not touch.
const MILESTONES = [
  ["2025-02", "2025-03", "Kotlin basics", 0], ["2025-04", "2025-07", "Android · iOS · TypeScript", 1],
  ["2025-09", "2025-09", "first web app", 0], ["2026-08", "2026-08", "Python scraper", 1],
  ["2026-09", "2026-11", "web @ PUC", 0], ["now", "now", "Arena App", 1, true],
];

function timeline(t, d) {
  const W = 1000, H = 360;
  const months = [];
  for (let y = 2025, m = 2; ; m++) {
    if (m > 12) { m = 1; y++; }
    const key = `${y}-${String(m).padStart(2, "0")}`;
    months.push(key);
    if (key === d.nowMonth) break;
  }
  const x0 = 56, x1 = 944, step = (x1 - x0) / (months.length - 1);
  const max = Math.max(...months.map((k) => d.perMonth[k] ?? 0), 1);
  const base = 232;
  const bars = months.map((k, i) => {
    const n = d.perMonth[k] ?? 0;
    const h = n ? 10 + (n / max) * 80 : 3;
    return `<rect class="bar" style="animation-delay:${(i * 0.03).toFixed(2)}s;transform-origin:0 ${base}px" x="${x0 + i * step - 9}" y="${base - h}" width="18" height="${h}" rx="4" fill="${n ? t.accent : t.border}" opacity="${n ? 0.9 : 1}"/>
      ${n ? `<text x="${x0 + i * step}" y="${base - h - 8}" class="m" font-size="11" fill="${t.muted}" text-anchor="middle">${n}</text>` : ""}`;
  }).join("");
  const years = months.map((k, i) => (k.endsWith("-01") || i === 0 ? `<text x="${x0 + i * step - 9}" y="${base + 22}" class="m" font-size="11" fill="${t.muted}">${k.slice(0, 4)}</text>` : "")).join("");
  const pos = (k) => (k === "now" ? months.length - 1 : months.indexOf(k));
  const ms = MILESTONES.map(([from, to, label, row, hot]) => {
    const a = pos(from), b = pos(to);
    if (a < 0 || b < 0) return "";
    const xa = x0 + a * step - 9, xb = x0 + b * step + 9, mid = (xa + xb) / 2;
    const y = base + 52 + row * 34;
    const anchor = b === months.length - 1 ? "end" : a === 0 ? "start" : "middle";
    const lx = anchor === "end" ? xb : anchor === "start" ? xa : mid;
    const col = hot ? t.accentText : t.text;
    return `<path d="M${xa} ${base + 32} V${base + 37} H${xb} V${base + 32}" fill="none" stroke="${hot ? t.accent : t.muted}" stroke-width="1.5"/>
      <path d="M${mid} ${base + 37} V${y - 14}" stroke="${hot ? t.accent : t.border}" stroke-dasharray="${hot ? "0" : "2 3"}"/>
      <text x="${lx}" y="${y}" class="${hot ? "s" : "m"}" font-size="${hot ? 15 : 12}" font-weight="${hot ? 800 : 400}" fill="${col}" text-anchor="${anchor}">${esc(label)}</text>`;
  }).join("");
  const body = `${dots(t, "g")}
  <defs><clipPath id="c"><rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16"/></clipPath></defs>
  ${card(t, W, H)}<g clip-path="url(#c)"><rect width="${W}" height="${H}" fill="url(#g)"/></g>
  <text x="48" y="58" class="m" font-size="12" fill="${t.accentText}" letter-spacing="2">HOW I GOT HERE</text>
  <text x="48" y="94" class="f" font-size="30" fill="${t.text}">${d.repoCount} repos, from a Kotlin calculator to a real product.</text>
  <path d="M${x0 - 16} ${base} H${x1 + 16}" stroke="${t.border}"/>
  ${bars}${years}${ms}`;
  return svg(W, H, `Timeline: ${d.repoCount} public repositories since February 2025. ${MILESTONES.map((m) => `${m[0]} to ${m[1]}: ${m[2]}`).join("; ")}.`,
    ["sans8", "mono4", "serif"], body,
    `.bar{animation:gr .7s cubic-bezier(.2,.8,.2,1) both}@keyframes gr{from{transform:scaleY(0)}}`);
}

// ============================================================== stack as Kotlin
function stack(t) {
  const W = 1000, H = 300;
  const str = (s) => `<tspan fill="${t.str}">"${esc(s)}"</tspan>`;
  const list = (items) => `<tspan fill="${t.fn}">listOf</tspan><tspan fill="${t.text}">(</tspan>${items.map(str).join(`<tspan fill="${t.text}">, </tspan>`)}<tspan fill="${t.text}">)</tspan>`;
  const row = (y, name, pad, value) => `<text x="96" y="${y}" class="m" font-size="16" xml:space="preserve"><tspan fill="${t.kw}">val </tspan><tspan fill="${t.text}">${name}${" ".repeat(pad)} = </tspan>${value}</text>`;
  const body = `${card(t, W, H)}
  <path d="M0.5 46 H${W - 0.5}" stroke="${t.border}"/>
  <rect x="20" y="13" width="148" height="22" rx="6" fill="${t.faint}"/><text x="32" y="29" class="m" font-size="12" fill="${t.text}">Lucas.kt</text>
  <text x="${W - 24}" y="29" class="m" font-size="12" fill="${t.muted}" text-anchor="end">kotlin · utf-8</text>
  <g class="m" font-size="13" fill="${t.com}" text-anchor="end">${[1, 2, 3, 4, 5, 6, 7, 8].map((n, i) => `<text x="40" y="${86 + i * 26}">${n}</text>`).join("")}</g>
  <text x="64" y="86" class="m" font-size="16"><tspan fill="${t.kw}">object </tspan><tspan fill="${t.fn}">Lucas</tspan><tspan fill="${t.text}"> {</tspan></text>
  ${row(112, "web", 6, list(["React", "Next.js", "TypeScript", "Tailwind"]))}
  ${row(138, "mobile", 3, list(["Kotlin", "Swift", "Flutter"]))}
  ${row(164, "backend", 2, list(["Node.js", "Python", "PHP", "MySQL"]))}
  ${row(190, "tools", 4, list(["Git", "Android Studio", "Xcode"]))}
  ${row(216, "learning", 1, str("everything, one project at a time"))}
  <text x="64" y="242" class="m" font-size="16" fill="${t.text}">}</text>
  <text x="64" y="268" class="m" font-size="16" fill="${t.com}">// at PUC Minas also: algorithms, databases, software engineering</text>`;
  return svg(W, H, "Tech stack: React, Next.js, TypeScript, Tailwind; Kotlin, Swift, Flutter; Node.js, Python, PHP, MySQL; Git, Android Studio, Xcode", ["mono4"], body);
}

// ============================================================== weekly report card
async function gh(path) {
  const headers = { Accept: "application/vnd.github+json", "User-Agent": "profile-readme-generator" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(`https://api.github.com${path}`, { headers });
  if (!res.ok) throw new Error(`${path} -> ${res.status}`);
  return res.json();
}

async function collect() {
  const end = new Date();
  const start = new Date(end.getTime() - 7 * 864e5);
  const perMonth = {};
  for (let i = 0; i < SNAPSHOT.length; i += 2) perMonth[SNAPSHOT[i]] = SNAPSHOT[i + 1];
  const d = {
    start, end, nowMonth: end.toISOString().slice(0, 7), perMonth,
    repoCount: Object.values(perMonth).reduce((a, b) => a + b, 0),
    commits: null, repos: null, days: null, prs: null, lang: null,
  };
  if (OFFLINE) return d;
  try {
    const repos = (await gh(`/users/${USER}/repos?per_page=100&type=owner`)).filter((r) => !r.fork && r.name !== USER);
    d.perMonth = {};
    for (const r of repos) { const k = r.created_at.slice(0, 7); d.perMonth[k] = (d.perMonth[k] ?? 0) + 1; }
    d.repoCount = repos.length;
  } catch (err) { console.warn("repo list unavailable, using snapshot:", err.message); }
  // The contribution calendar also counts private work (when "Private contributions"
  // is switched on in the profile settings), unlike the commit search.
  try {
    if (!process.env.GITHUB_TOKEN) throw new Error("GraphQL needs GITHUB_TOKEN");
    const query = `query($login:String!,$from:DateTime!,$to:DateTime!){user(login:$login){contributionsCollection(from:$from,to:$to){
      totalCommitContributions restrictedContributionsCount totalPullRequestContributions
      commitContributionsByRepository(maxRepositories:20){repository{primaryLanguage{name}} contributions{totalCount}}
      contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}`;
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, "Content-Type": "application/json", "User-Agent": "profile-readme-generator" },
      body: JSON.stringify({ query, variables: { login: USER, from: start.toISOString(), to: end.toISOString() } }),
    });
    const json = await res.json();
    const c = json.data?.user?.contributionsCollection;
    if (!c) throw new Error(JSON.stringify(json.errors ?? res.status));
    const days = c.contributionCalendar.weeks.flatMap((w) => w.contributionDays).filter((x) => x.contributionCount > 0);
    const repos = c.commitContributionsByRepository;
    d.commits = c.totalCommitContributions + c.restrictedContributionsCount;
    d.prs = c.totalPullRequestContributions;
    d.repos = repos.length + (c.restrictedContributionsCount > 0 ? 1 : 0);
    d.reposLabel = c.restrictedContributionsCount > 0 ? `${repos.length} + private` : String(repos.length);
    d.days = days.length;
    const top = [...repos].sort((a, b) => b.contributions.totalCount - a.contributions.totalCount)[0];
    d.lang = top?.repository.primaryLanguage?.name ?? null;
  } catch (err) { console.warn("weekly stats unavailable:", err.message); }
  return d;
}

const grade = (v, steps) => (v == null ? "—" : v >= steps[0] ? "A" : v >= steps[1] ? "B" : v >= steps[2] ? "C" : v > 0 ? "D" : "F");

function reportCard(t, s) {
  const W = 460, H = 580;
  const fmt = (dt) => dt.toLocaleDateString("en-GB", { day: "2-digit", month: "short", timeZone: "America/Sao_Paulo" });
  const rows = [
    ["Contributions", s.commits, grade(s.commits, [20, 10, 4])],
    ["Repositories touched", s.reposLabel ?? s.repos, grade(s.repos, [4, 2, 1])],
    ["Active days", s.days == null ? null : `${s.days}/7`, grade(s.days, [5, 3, 2])],
    ["Pull requests", s.prs, grade(s.prs, [3, 2, 1])],
  ];
  const pts = { A: 4, B: 3, C: 2, D: 1, F: 0 };
  const letters = rows.map((r) => r[2]).filter((g) => g !== "—");
  const avg = letters.length ? letters.reduce((a, g) => a + pts[g], 0) / letters.length : null;
  const final = avg == null ? "—" : ["F", "D", "C", "B", "A"][Math.round(avg)];
  const verdict = avg == null ? "no data this week" : avg >= 3.5 ? "approved with honors" : avg >= 2 ? "approved" : "exam week";
  const ink = t.pInk;
  const rowSvg = rows.map(([label, value, g], i) => {
    const y = 250 + i * 44;
    return `<text x="40" y="${y}" class="m" font-size="14" fill="${ink}">${esc(label)}</text>
      <text x="306" y="${y}" class="m" font-size="14" fill="${ink}" text-anchor="end">${esc(value ?? "—")}</text>
      <text x="390" y="${y + 1}" class="f" font-size="30" fill="${g === "A" ? "#2f7d1a" : g === "—" ? t.pMuted : ink}" text-anchor="middle">${g}</text>
      <path d="M40 ${y + 16} H420" stroke="${t.pRule}" stroke-dasharray="3 4"/>`;
  }).join("");
  const body = `
  <defs><filter id="sh" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="6" stdDeviation="8" flood-opacity=".18"/></filter></defs>
  <rect x="10" y="6" width="${W - 20}" height="${H - 20}" rx="4" fill="${t.paper}" filter="url(#sh)"/>
  ${Array.from({ length: 13 }, (_, i) => `<circle cx="${30 + i * 33}" cy="20" r="4" fill="${t.pRule}"/>`).join("")}
  <path d="M26 6 V${H - 14}" stroke="#e8a0a0" opacity=".45"/>
  <text x="${W / 2}" y="64" class="m" font-size="11" fill="${t.pMuted}" text-anchor="middle" letter-spacing="3">PONTIFÍCIA UNIVERSIDADE CATÓLICA</text>
  <text x="${W / 2}" y="100" class="s" font-size="28" font-weight="800" fill="${ink}" text-anchor="middle" letter-spacing="-.5">Weekly report card</text>
  <text x="${W / 2}" y="126" class="f" font-size="20" fill="${t.pMuted}" text-anchor="middle">boletim semanal · github</text>
  <path d="M40 146 H420" stroke="${ink}" stroke-width="1.5"/>
  <text x="40" y="172" class="m" font-size="12" fill="${t.pMuted}">STUDENT</text><text x="420" y="172" class="m" font-size="12" fill="${ink}" text-anchor="end">Lucas Dias (@${USER})</text>
  <text x="40" y="194" class="m" font-size="12" fill="${t.pMuted}">PERIOD</text><text x="420" y="194" class="m" font-size="12" fill="${ink}" text-anchor="end">${fmt(s.start)} – ${fmt(s.end)}</text>
  <text x="40" y="222" class="m" font-size="11" fill="${t.pMuted}" letter-spacing="1">SUBJECT</text>
  <text x="306" y="222" class="m" font-size="11" fill="${t.pMuted}" text-anchor="end" letter-spacing="1">SCORE</text>
  <text x="390" y="222" class="m" font-size="11" fill="${t.pMuted}" text-anchor="middle" letter-spacing="1">GRADE</text>
  ${rowSvg}
  <text x="40" y="432" class="m" font-size="14" fill="${ink}">Language of the week</text>
  <text x="420" y="432" class="m" font-size="14" fill="${ink}" text-anchor="end">${esc(s.lang ?? "—")}</text>
  <path d="M40 452 H420" stroke="${ink}" stroke-width="1.5"/>
  <text x="40" y="490" class="s" font-size="16" font-weight="800" fill="${ink}" letter-spacing="1">FINAL GRADE</text>
  <text x="390" y="496" class="f" font-size="46" fill="${ink}" text-anchor="middle">${final}</text>
  <g transform="rotate(-7 318 528)" opacity=".85">
    <rect x="222" y="508" width="${monoW(verdict, 13) + 30}" height="38" rx="6" fill="none" stroke="${t.stamp}" stroke-width="2.5"/>
    <text x="${222 + (monoW(verdict, 13) + 30) / 2}" y="532" class="m" font-size="13" font-weight="700" fill="${t.stamp}" text-anchor="middle">${esc(verdict.toUpperCase())}</text>
  </g>
  <text x="40" y="540" class="m" font-size="10" fill="${t.pMuted}">updated ${s.end.toISOString().slice(0, 10)}</text>`;
  return svg(W, H, `This week on GitHub as a report card: ${rows.map((r) => `${r[0]} ${r[1] ?? "no data"}`).join(", ")}. Final grade ${final}.`,
    ["sans8", "mono4", "mono7", "serif"], body);
}

// ============================================================== write
mkdirSync(OUT, { recursive: true });
const data = await collect();
for (const [mode, t] of Object.entries(THEMES)) {
  const files = {
    [`hero-${mode}.svg`]: hero(t, data),
    [`arena-${mode}.svg`]: arena(t),
    [`timeline-${mode}.svg`]: timeline(t, data),
    [`stack-${mode}.svg`]: stack(t),
    [`report-${mode}.svg`]: reportCard(t, data),
    ...Object.fromEntries(PROJECTS.map((p) => [`tile-${p.id}-${mode}.svg`, tile(t, p)])),
  };
  for (const [name, content] of Object.entries(files)) writeFileSync(join(OUT, name), content);
}
console.log(`wrote assets to ${OUT} · ${data.repoCount} repos · commits this week: ${data.commits ?? "no data"}`);
