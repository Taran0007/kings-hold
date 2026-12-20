// Static smoke tests: content counts + wiring (run: node tests/smoke.mjs)
import { readFileSync, existsSync } from "node:fs";
const game = readFileSync(new URL("../src/game.js", import.meta.url), "utf8");
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
let fail = 0;
const check = (name, cond) => { console.log((cond ? "PASS" : "FAIL") + " " + name); if (!cond) fail++; };
// 6 upgrade trees x 16 = 96
const trees = ["Men", "Towers", "Walls", "King", "Economy", "Abilities"];
for (const t of trees) check(`tree ${t} exists`, game.includes(`  ${t}: [`));
const upgradeEntries = (game.match(/^\s+\["[^"]+", "[^"]*", "[^"]*", "[a-zA-Z]+",/gm) || []).length;
check(`96 upgrades + 20 blessings (found ${upgradeEntries})`, upgradeEntries === 116);
check("16 build pads", (game.match(/\{ id: "/g) || []).length >= 16);
check("9 enemy types", ["grunt","runner","shield","brute","spitter","shaman","golden","pusher","giant"].every(t => game.includes(t + ":")));
check("chest rarities + pity", game.includes("RARITIES") && game.includes("G.pity >= 12"));
check("boss every 5 waves", game.includes("w % 5 === 0"));
check("coin pitch ladder", game.includes("coinStreak"));
check("meta save key", game.includes("kings-hold-meta-v1"));
check("no CDN in html", !html.includes("https://cdn") && !html.includes("unpkg"));
check("template exists", existsSync(new URL("../template.html", import.meta.url)));
check("generated index.html has embedded game+models",
  html.includes('id="main-src"') && html.includes('id="models-data"'));
check("generated index.html matches src/game.js head",
  html.includes(game.slice(0, 200)));
check("research plan exists", existsSync(new URL("../RESEARCH-AND-BUILD-PLAN.md", import.meta.url)));
process.exit(fail ? 1 : 0);
