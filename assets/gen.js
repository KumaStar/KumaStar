// Builds Excalidraw-style SVGs (rough.js + Virgil font) for the GitHub profile README.
// usage: node gen.js <virgil.woff2> <outDir>
const fs = require("fs");
const path = require("path");
const rough = require("roughjs/bundled/rough.cjs.js");

const [fontPath, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const FONT = fs.readFileSync(fontPath).toString("base64");
const INK = "#1e1e1e";
const g = rough.generator();
let seed = 7;
const o = (x = {}) => ({ seed: seed++, stroke: INK, strokeWidth: 1.6, roughness: 1.3, ...x });

const draw = (d) => g.toPaths(d).map((p) =>
  `<path d="${p.d}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" fill="${p.fill || "none"}" stroke-linecap="round"/>`).join("");
const fill = (c, x = {}) => o({ fill: c, fillStyle: "hachure", hachureGap: 5, fillWeight: 1.2, ...x });

const text = (x, y, s, size, extra = "") =>
  `<text x="${x}" y="${y}" font-size="${size}" ${extra}>${s}</text>`;

// Old notebook paper: warm page, ruled lines, red margin, one soft crease, worn edges.
const paper = (w, h) => {
  const crease = h > 120;
  const lines = [];
  for (let y = 30; y < h - 6; y += 24) lines.push(`<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="#7fa7d6" stroke-opacity="0.28" stroke-width="1"/>`);
  return `<defs><radialGradient id="wear" cx="50%" cy="50%" r="75%">
<stop offset="60%" stop-color="#8a6a3a" stop-opacity="0"/><stop offset="100%" stop-color="#8a6a3a" stop-opacity="0.22"/></radialGradient>
<linearGradient id="crease" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0"/>
<stop offset="0.48" stop-color="#000" stop-opacity="0.05"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.7"/>
<stop offset="0.53" stop-color="#fff" stop-opacity="0"/></linearGradient>
<clipPath id="pg"><rect width="${w}" height="${h}" rx="14"/></clipPath></defs>
<g clip-path="url(#pg)"><rect width="${w}" height="${h}" fill="#f7efdc"/>${lines.join("")}
<line x1="44" y1="0" x2="44" y2="${h}" stroke="#e03131" stroke-opacity="0.35" stroke-width="1.3"/>
${crease ? `<polygon points="${w * 0.6},0 ${w * 0.68},0 ${w * 0.52},${h} ${w * 0.44},${h}" fill="url(#crease)"/>` : ""}
<rect width="${w}" height="${h}" fill="url(#wear)"/></g>`;
};

const svg = (w, h, body, anim = "") => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<style>@font-face{font-family:Virgil;src:url(data:font/woff2;base64,${FONT}) format("woff2")}
text{font-family:Virgil,"Segoe Print",cursive;fill:${INK}}${anim}</style>
${paper(w, h)}
${body}</svg>`;

const BLINK = "@keyframes b{0%,49%{opacity:1}50%,100%{opacity:0}}.blink{animation:b 1.1s steps(1) infinite}";

// --- doodle icons, each drawn in a ~48px box at (x, y) ---
const icons = {
  goat: (x, y) => draw(g.ellipse(x + 26, y + 30, 34, 20, fill("#e9ecef"))) +
    draw(g.circle(x + 44, y + 18, 16, fill("#e9ecef"))) +
    draw(g.curve([[x + 40, y + 11], [x + 36, y + 2], [x + 28, y + 4]], o())) +
    draw(g.curve([[x + 47, y + 11], [x + 49, y + 1], [x + 56, y + 2]], o())) +
    [14, 22, 30, 38].map((lx) => draw(g.line(x + lx, y + 38, x + lx, y + 48, o()))).join("") +
    `<circle cx="${x + 47}" cy="${y + 17}" r="1.8" fill="${INK}"/>`,
  fish: (x, y) => draw(g.ellipse(x + 22, y + 26, 36, 22, fill("#a5d8ff"))) +
    draw(g.polygon([[x + 39, y + 26], [x + 52, y + 15], [x + 52, y + 37]], fill("#a5d8ff"))) +
    `<circle cx="${x + 12}" cy="${y + 23}" r="2" fill="${INK}"/>` +
    draw(g.curve([[x + 26, y + 18], [x + 30, y + 26], [x + 26, y + 34]], o({ strokeWidth: 1.2 }))),
  graph: (x, y) => draw(g.line(x + 10, y + 36, x + 26, y + 12, o())) + draw(g.line(x + 26, y + 12, x + 44, y + 34, o())) +
    draw(g.line(x + 10, y + 36, x + 44, y + 34, o())) +
    draw(g.circle(x + 10, y + 36, 14, fill("#ffec99"))) + draw(g.circle(x + 26, y + 12, 14, fill("#b2f2bb"))) +
    draw(g.circle(x + 44, y + 34, 14, fill("#ffc9c9"))),
  pad: (x, y) => draw(g.rectangle(x + 2, y + 14, 50, 26, fill("#d0bfff"))) +
    draw(g.line(x + 12, y + 27, x + 22, y + 27, o())) + draw(g.line(x + 17, y + 22, x + 17, y + 32, o())) +
    draw(g.circle(x + 38, y + 24, 6, fill(INK, { fillStyle: "solid" }))) + draw(g.circle(x + 44, y + 31, 6, fill(INK, { fillStyle: "solid" }))),
  mail: (x, y) => draw(g.rectangle(x + 2, y + 10, 50, 32, fill("#ffec99"))) +
    draw(g.linearPath([[x + 2, y + 10], [x + 27, y + 30], [x + 52, y + 10]], o())),
  heart: (x, y) => draw(g.path(`M${x + 27} ${y + 44} C${x + 4} ${y + 28} ${x + 4} ${y + 8} ${x + 17} ${y + 8} C${x + 23} ${y + 8} ${x + 27} ${y + 14} ${x + 27} ${y + 16} C${x + 27} ${y + 14} ${x + 31} ${y + 8} ${x + 37} ${y + 8} C${x + 50} ${y + 8} ${x + 50} ${y + 28} ${x + 27} ${y + 44} Z`, fill("#ffc9c9"))),
};

// --- banner ---
const W = 760;
const EYES = "@keyframes eb{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(0.1)}}.eye{transform-box:fill-box;transform-origin:center;animation:eb 4.5s infinite}" +
  "@keyframes tw{0%,100%{transform:scale(0.6) rotate(0deg);opacity:.6}50%{transform:scale(1.1) rotate(20deg);opacity:1}}.spark{transform-box:fill-box;transform-origin:center;animation:tw 2.6s ease-in-out infinite}";
const bear = (x, y) => draw(g.circle(x - 22, y - 22, 22, fill("#d9a066"))) + draw(g.circle(x + 22, y - 22, 22, fill("#d9a066"))) +
  draw(g.circle(x, y, 64, fill("#ffd8a8"))) + draw(g.ellipse(x, y + 12, 26, 18, o({ fill: "#fff8ec", fillStyle: "solid" }))) +
  `<ellipse class="eye" cx="${x - 12}" cy="${y - 6}" rx="3" ry="3.6" fill="${INK}"/><ellipse class="eye" cx="${x + 12}" cy="${y - 6}" rx="3" ry="3.6" fill="${INK}"/>` +
  `<ellipse cx="${x}" cy="${y + 8}" rx="5" ry="3.5" fill="${INK}"/>`;
const star = (cx, cy, r, delay = 0) => `<g class="spark" style="animation-delay:${delay}s">` +
  draw(g.path(`M${cx} ${cy - r} Q${cx + r * 0.18} ${cy - r * 0.18} ${cx + r} ${cy} Q${cx + r * 0.18} ${cy + r * 0.18} ${cx} ${cy + r} Q${cx - r * 0.18} ${cy + r * 0.18} ${cx - r} ${cy} Q${cx - r * 0.18} ${cy - r * 0.18} ${cx} ${cy - r} Z`,
    fill("#ffd43b", { fillStyle: "solid", strokeWidth: 1.4, roughness: 0.8 }))) + "</g>";
const tape = `<polygon points="54,4 140,-6 146,4 141,10 148,18 144,26 60,34 56,26 50,20 55,12" fill="#a5d8ff" fill-opacity="0.65" transform="rotate(-6 100 15)"/>`;
fs.writeFileSync(path.join(out, "banner.svg"), svg(W, 200,
  draw(g.rectangle(10, 10, W - 20, 180, o({ strokeWidth: 2.2 }))) +
  draw(g.ellipse(668, 58, 96, 86, o({ stroke: "#8b5a2b", strokeWidth: 3.5, roughness: 2.2 }))).replace(/stroke="#8b5a2b"/g, 'stroke="#8b5a2b" stroke-opacity="0.16"') +
  tape + bear(100, 106) +
  `<text x="180" y="95" font-size="64">KUMA S<tspan>T</tspan><tspan dx="-7">AR</tspan></text>` +
  draw(g.line(184, 108, 578, 112, o({ stroke: "#e03131", strokeWidth: 2.5 }))) +
  star(606, 46, 13) + star(630, 74, 7, 1.1) +
  `<text x="184" y="148" font-size="24">makes games <tspan fill="#e03131" font-size="19">&amp;</tspan> breaks games (QA)</text>`,
  EYES));

// --- menu rows ---
const rows = [
  ["play", "pad", "PLAY", "my games", "kumastar3.itch.io"],
  ["contact", "mail", "CONTACT", "say hi", "aryanbhatt2982@gmail.com"],
];
rows.forEach(([file, icon, label, title, sub], i) => {
  const cursor = i === 0
    ? `<g class="blink">${draw(g.polygon([[22, 30], [36, 40], [22, 50]], fill("#e03131", { fillStyle: "solid", stroke: "#e03131" })))}</g>` : "";
  fs.writeFileSync(path.join(out, `row-${file}.svg`), svg(W, 80,
    draw(g.rectangle(48, 8, W - 58, 64, o(i === 0 ? { strokeWidth: 2.4 } : {}))) +
    cursor + icons[icon](62, 14) +
    text(136, 40, label, 18, 'fill-opacity="0.55"') +
    text(136, 62, title, 26) +
    (sub ? text(W - 30, 62, sub, 18, 'text-anchor="end" fill-opacity="0.7"') : ""),
    i === 0 ? BLINK : ""));
});
console.log("wrote", fs.readdirSync(out).join(", "));
