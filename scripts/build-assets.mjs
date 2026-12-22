import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "assets");
const W = 560;
const FONT = "ui-monospace, SFMono-Regular, Consolas, 'Liberation Mono', monospace";
const CHAR = 0.6;

const THEMES = {
  dark: {
    bg: "#0b0f0c",
    panel: "#121a14",
    border: "#2a3a2c",
    fg: "#d4dccb",
    dim: "#7d8c78",
    green: "#9be564",
    amber: "#e8b04b",
    red: "#e5534b",
    slot: "#0f1611",
  },
  light: {
    bg: "#f4f1e8",
    panel: "#ebe6d6",
    border: "#c9c0a6",
    fg: "#2b2f27",
    dim: "#6b6a5c",
    green: "#2f6b16",
    amber: "#8a5a00",
    red: "#b42318",
    slot: "#faf8f2",
  },
};

const TEXT = {
  pt: {
    hud: [
      ["STATUS", "construindo o DentBot"],
      ["BASE", "Morph"],
      ["REGIÃO", "Brasil"],
    ],
    signal: "SINAL ATIVO",
    whoami: "felipe · dev full stack · sócio da Morph",
    rarity: { main: "principal", gear: "equipamento", tools: "ferramentas" },
    inventory: "INVENTÁRIO",
    ai: "agentes de IA",
  },
  en: {
    hud: [
      ["STATUS", "building DentBot"],
      ["BASE", "Morph"],
      ["REGION", "Brazil"],
    ],
    signal: "SIGNAL ON",
    whoami: "felipe · full stack dev · co-founder at Morph",
    rarity: { main: "primary", gear: "gear", tools: "tools" },
    inventory: "INVENTORY",
    ai: "AI agents",
  },
};

const stack = (t) => [
  { key: "main", glyph: "◆", items: ["Next.js", "TypeScript", "PostgreSQL"] },
  { key: "gear", glyph: "▲", items: ["React", "n8n", "WhatsApp API", "Tailwind"] },
  { key: "tools", glyph: "●", items: ["Docker", "GitHub Actions", t.ai] },
];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const svg = (h, title, body, style) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
<style>
text{font-family:${FONT}}
${style}
</style>
${body}
</svg>
`;

function hud(c, t) {
  const h = 108;
  const rows = t.hud
    .map(([k, v], i) => {
      const y = 34 + i * 26;
      return `<text x="24" y="${y}" font-size="17"><tspan fill="${c.dim}">${esc(k.padEnd(7))}</tspan><tspan fill="${c.green}">▸ </tspan><tspan fill="${c.fg}" font-weight="600">${esc(v)}</tspan></text>`;
    })
    .join("\n");
  const sigX = W - 24;
  const body = `<rect width="${W}" height="${h}" rx="10" fill="${c.bg}" stroke="${c.border}"/>
<g fill="none" stroke="${c.green}" stroke-width="2" opacity=".7">
<path d="M10 22 V10 H22"/><path d="M${W - 22} 10 H${W - 10} V22"/><path d="M10 ${h - 22} V${h - 10} H22"/><path d="M${W - 22} ${h - 10} H${W - 10} V${h - 22}"/>
</g>
${rows}
<circle class="blink" cx="${sigX - 120}" cy="28" r="5" fill="${c.green}"/>
<text x="${sigX}" y="33" font-size="14" text-anchor="end" fill="${c.green}" font-weight="600">${esc(t.signal)}</text>
<g transform="translate(${sigX - 110} 56)">
${[0, 1, 2, 3, 4].map((i) => `<rect class="bar b${i}" x="${i * 22}" y="0" width="16" height="22" rx="2" fill="${c.green}"/>`).join("\n")}
</g>
<rect class="scan" x="0" y="0" width="${W}" height="18" fill="${c.green}"/>`;
  const style = `.blink{animation:blink 1.4s steps(2) infinite}
@keyframes blink{50%{opacity:.15}}
.bar{opacity:.18;animation:bar 2.5s ease-in-out infinite}
.b1{animation-delay:.15s}.b2{animation-delay:.3s}.b3{animation-delay:.45s}.b4{animation-delay:.6s}
@keyframes bar{40%,60%{opacity:.9}}
.scan{opacity:.07;animation:scan 5s linear infinite}
@keyframes scan{from{transform:translateY(-18px)}to{transform:translateY(108px)}}`;
  return svg(h, `STATUS: ${t.hud[0][1]}`, body, style);
}

function terminal(c, t) {
  const fs = 16;
  const cw = fs * CHAR;
  const lh = 26;
  const x0 = 20;
  const y0 = 70;
  const r = t.rarity;
  const inv = stack(t);
  const pad = Math.max(...Object.values(r).map((s) => s.length)) + 2;
  const script = [
    { cmd: "whoami", out: [[{ s: t.whoami, f: c.fg }]] },
    { cmd: "ls missions/", out: [[{ s: "dentbot/   portal-morph/   morph-factory/", f: c.amber }]] },
    {
      cmd: "cat inventory.txt",
      out: inv.map((g) => [
        { c: 0, s: g.glyph, f: g.key === "main" ? c.green : g.key === "gear" ? c.amber : c.dim },
        { c: 2, s: r[g.key], f: c.dim },
        { c: 2 + pad, s: g.items.join(" · "), f: c.fg },
      ]),
    },
  ];
  let tm = 0.6;
  let line = 0;
  const parts = [];
  const clips = [];
  script.forEach((step, i) => {
    const y = y0 + line * lh;
    const full = `$ ${step.cmd}`;
    const dur = Math.max(0.5, step.cmd.length * 0.07);
    clips.push(
      `<clipPath id="c${i}"><rect x="${x0}" y="${y - fs}" height="${lh}" width="0"><animate attributeName="width" from="0" to="${Math.ceil(full.length * cw) + 4}" begin="${tm.toFixed(2)}s" dur="${dur.toFixed(2)}s" fill="freeze"/></rect></clipPath>`,
    );
    parts.push(
      `<text x="${x0}" y="${y}" font-size="${fs}" clip-path="url(#c${i})"><tspan fill="${c.green}" font-weight="700">$ </tspan><tspan fill="${c.fg}">${esc(step.cmd)}</tspan></text>`,
    );
    tm += dur + 0.25;
    line += 1;
    step.out.forEach((segs) => {
      const yy = y0 + line * lh;
      const spans = segs.map((sg) => `<tspan${sg.c === undefined ? "" : ` x="${(x0 + sg.c * cw).toFixed(1)}"`} fill="${sg.f}">${esc(sg.s)}</tspan>`).join("");
      parts.push(
        `<text x="${x0}" y="${yy}" font-size="${fs}" xml:space="preserve" opacity="0">${spans}<set attributeName="opacity" to="1" begin="${tm.toFixed(2)}s" fill="freeze"/></text>`,
      );
      tm += 0.18;
      line += 1;
    });
    tm += 0.5;
  });
  const yc = y0 + line * lh;
  parts.push(
    `<g opacity="0"><set attributeName="opacity" to="1" begin="${tm.toFixed(2)}s" fill="freeze"/><text x="${x0}" y="${yc}" font-size="${fs}" fill="${c.green}" font-weight="700">$</text><rect class="cursor" x="${x0 + 2 * cw}" y="${yc - fs + 2}" width="${cw}" height="${fs + 2}" fill="${c.green}"/></g>`,
  );
  const h = yc + 26;
  const host = "felipe@morph: ~";
  const body = `<defs>${clips.join("\n")}</defs>
<rect width="${W}" height="${h}" rx="10" fill="${c.bg}" stroke="${c.border}"/>
<path d="M0 10 Q0 0 10 0 H${W - 10} Q${W} 0 ${W} 10 V34 H0 Z" fill="${c.panel}"/>
<circle cx="20" cy="17" r="5" fill="${c.red}"/><circle cx="38" cy="17" r="5" fill="${c.amber}"/><circle cx="56" cy="17" r="5" fill="${c.green}"/>
<text x="${W / 2}" y="22" font-size="12" text-anchor="middle" fill="${c.dim}">${esc(host)}</text>
${parts.join("\n")}`;
  const style = `.cursor{animation:cur 1s steps(2) infinite}
@keyframes cur{50%{opacity:0}}`;
  return svg(h, `whoami / ls missions / cat inventory.txt — ${t.whoami}`, body, style);
}

function inventory(c, t) {
  const pad = 16;
  const gap = 10;
  const cols = 4;
  const sw = (W - pad * 2 - gap * (cols - 1)) / cols;
  const sh = 56;
  const color = { main: c.green, gear: c.amber, tools: c.dim };
  let y = 50;
  const parts = [];
  stack(t).forEach((g) => {
    const col = color[g.key];
    parts.push(
      `<text x="${pad}" y="${y}" font-size="14" font-weight="700" fill="${col}">${g.glyph} ${esc(t.rarity[g.key].toUpperCase())}</text>`,
    );
    y += 10;
    g.items.forEach((it, i) => {
      const x = pad + i * (sw + gap);
      const cls = g.key === "main" ? ` class="glow" style="animation-delay:${(i * 0.4).toFixed(1)}s"` : "";
      parts.push(`<g>
<rect x="${x}" y="${y}" width="${sw}" height="${sh}" rx="6" fill="${c.slot}" stroke="${c.border}"/>
<rect${cls} x="${x}" y="${y}" width="${sw}" height="${sh}" rx="6" fill="none" stroke="${col}" stroke-width="2"/>
<text x="${x + sw - 8}" y="${y + 15}" font-size="10" text-anchor="end" fill="${col}">${g.glyph}</text>
<text x="${x + sw / 2}" y="${y + sh / 2 + 6}" font-size="${it.length > 12 ? 13 : 15}" text-anchor="middle" fill="${c.fg}" font-weight="600">${esc(it)}</text>
</g>`);
    });
    for (let i = g.items.length; i < cols; i++) {
      const x = pad + i * (sw + gap);
      parts.push(
        `<rect x="${x}" y="${y}" width="${sw}" height="${sh}" rx="6" fill="none" stroke="${c.border}" stroke-dasharray="4 4"/>`,
      );
    }
    y += sh + 22;
  });
  const h = y - 6;
  const body = `<rect width="${W}" height="${h}" rx="10" fill="${c.bg}" stroke="${c.border}"/>
<text x="${pad}" y="24" font-size="15" font-weight="700" fill="${c.fg}" letter-spacing="2">${esc(t.inventory)}</text>
<text x="${W - pad}" y="24" font-size="13" text-anchor="end" fill="${c.dim}">${stack(t).reduce((n, g) => n + g.items.length, 0)}/12</text>
${parts.join("\n")}`;
  const style = `.glow{animation:glow 3s ease-in-out infinite}
@keyframes glow{0%,100%{stroke-opacity:.35}50%{stroke-opacity:1}}`;
  const items = stack(t)
    .map((g) => `${t.rarity[g.key]}: ${g.items.join(", ")}`)
    .join("; ");
  return svg(h, `${t.inventory} — ${items}`, body, style);
}

mkdirSync(OUT, { recursive: true });
for (const [lang, t] of Object.entries(TEXT)) {
  const sfx = lang === "pt" ? "" : "-en";
  for (const [mode, c] of Object.entries(THEMES)) {
    writeFileSync(join(OUT, `hud${sfx}-${mode}.svg`), hud(c, t));
    writeFileSync(join(OUT, `terminal${sfx}-${mode}.svg`), terminal(c, t));
    writeFileSync(join(OUT, `inventario${sfx}-${mode}.svg`), inventory(c, t));
  }
}
console.log("assets gerados em", OUT);
