"use strict";
/* DM Companion smoke harness — arithmetic, not proof. Real-device checks live in STATE.md's ledger. */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("/home/hatch/workspace/campaign-library/harness/node_modules/jsdom");

const ROOT = path.join(__dirname, "..", "..");
const DOCS = path.join(ROOT, "docs");
const PACK = JSON.parse(fs.readFileSync("/home/hatch/workspace/dm-companion-pack/pack-2027-01-03.json", "utf8"));
const html = fs.readFileSync(path.join(DOCS, "index.html"), "utf8");

let pass = 0, fail = 0;
function ok(cond, label) { if (cond) { pass++; } else { fail++; console.log("FAIL: " + label); } }

function boot() {
  const dom = new JSDOM(html, { url: "https://citoria11.github.io/dm-companion/", runScripts: "dangerously", pretendToBeVisual: true });
  return dom.window;
}

/* 1 — boot with no pack shows the import screen */
let w = boot();
ok(w.document.querySelector("[data-act='import-open']") !== null, "empty boot offers import");
ok(w.document.getElementById("main").textContent.length > 20, "empty boot renders text");
ok(w.DMC && typeof w.DMC.importPack === "function", "DMC hooks exposed");

/* 2 — import renders all five views from the pack */
ok(w.DMC.importPack(JSON.parse(JSON.stringify(PACK))) === true, "pack imports");
const beats = PACK.forecast.beats.length;
ok(w.document.querySelectorAll("[data-act='star']").length === beats, "prep renders all forecast beats (" + beats + ")");
ok(w.document.querySelectorAll("main .sec").length === 8, "prep renders 8 sections (drill + 6 steps + publish)");
ok(w.document.querySelector("textarea[data-bind='recap']").value.length > 40, "recap pre-filled");
const tabs = ["live", "book", "vault", "sessions"];
for (const tab of tabs) {
  w.DMC.state.tab = tab; w.DMC._render();
  ok(w.document.getElementById("main").textContent.length > 100, "view renders: " + tab);
}
w.DMC.state.tab = "book"; w.DMC._render();
ok(w.document.querySelectorAll(".arc .node").length === PACK.sourcebook.arc.length, "book arc renders all regions");
ok(w.document.querySelectorAll(".arc .node.here").length === 1, "current position pinned once");
ok(w.document.querySelectorAll("select[data-bind^='sourcebook.elements.']").length >= PACK.sourcebook.elements.length, "table-state selects render");
w.DMC.state.tab = "vault"; w.DMC._render();
ok(w.document.querySelectorAll("table.ledger input").length >= PACK.ledger.length * 7, "ledger renders editable cells");
w.DMC.state.tab = "sessions"; w.DMC._render();
ok(w.document.getElementById("main").textContent.includes("8.5"), "diagnosis panel shows the 8.5");
w.close();

/* 3 — spotlight glow logic (7-minute rule) */
w = boot();
w.DMC.importPack(JSON.parse(JSON.stringify(PACK)));
const T0 = 1800000000000;
w.DMC.state.live.anchor = T0;
w.DMC.state.live.startedAt = T0;
w.DMC.state.live.lastTap = {};
w.DMC._setNow(T0 + 6 * 60000);
ok(w.DMC.spotlightStatus().every(s => !s.glowing), "no glow at 6 quiet minutes");
w.DMC._setNow(T0 + 8 * 60000);
ok(w.DMC.spotlightStatus().every(s => s.glowing), "all glow at 8 quiet minutes");
w.DMC.state.live.lastTap[PACK.party[0].id] = T0 + 8 * 60000;
const st = w.DMC.spotlightStatus();
ok(st.find(s => s.id === PACK.party[0].id).glowing === false, "tapped player stops glowing");
ok(st.find(s => s.id === PACK.party[3].id).glowing === true, "untapped player still glows");
w.DMC._setNow(null);
w.close();

/* 4 — import/export round-trip */
w = boot();
w.DMC.importPack(JSON.parse(JSON.stringify(PACK)));
w.DMC.state.data.forecast.beats[0].notes = "EDITADO EN LA APP";
w.DMC.state.data.sourcebook.elements[0].state = "adapted";
const exported = JSON.parse(JSON.stringify(w.DMC.state.data));
w.close();
w = boot();
ok(w.DMC.importPack(exported) === true, "exported pack re-imports");
ok(w.DMC.state.data.forecast.beats[0].notes === "EDITADO EN LA APP", "prep edit survives round-trip");
ok(w.DMC.state.data.sourcebook.elements[0].state === "adapted", "table-state edit survives round-trip");
ok(w.DMC.state.data.ledger.length === PACK.ledger.length, "ledger survives round-trip");
w.close();

/* 5 — publish bundle: only marked fields, spoiler gate works */
w = boot();
w.DMC.importPack(JSON.parse(JSON.stringify(PACK)));
let r = w.DMC.buildPublishBundle();
ok(r.error === "empty", "bundle refuses when nothing is marked");
w.DMC.state.pub.teaser = true;
r = w.DMC.buildPublishBundle();
ok(!!r.bundle && Object.keys(r.bundle.fields).length === 1 && !!r.bundle.fields.teaser, "bundle holds only the marked field");
w.DMC.state.data.ledger[0].holder = "Zztestia la Falsa";
w.DMC.state.data.publish.teaser.text = "Zztestia los espera en la torre.";
r = w.DMC.buildPublishBundle();
ok(r.error === "spoiler", "bundle blocked when marked text names a vault term");
w.close();

/* 6 — version trio agrees, read from version.json */
const shell = JSON.parse(fs.readFileSync(path.join(DOCS, "version.json"), "utf8")).shell;
ok(new RegExp("SHELL_VERSION = " + shell + "\\b").test(html), "index.html SHELL_VERSION matches version.json");
const sw = fs.readFileSync(path.join(DOCS, "sw.js"), "utf8");
ok(sw.includes("dmc-shell-v" + shell), "sw.js CACHE matches version.json");

/* 7 — size pin (v1 budget: shell under 120 KB) */
const bytes = fs.statSync(path.join(DOCS, "index.html")).size;
ok(bytes < 120000, "index.html under the 120,000 B pin (" + bytes + " B)");

/* 8 — grimoire palette: tokens in, biblioteca walnut/gold hexes OUT */
const PACK2 = JSON.parse(fs.readFileSync("/home/hatch/workspace/dm-companion-pack/pack-2027-01-03-v2.json", "utf8"));
const lowHtml = html.toLowerCase();
["#17121d", "#b03a2e", "#ece5d8", "#d4695e"].forEach(hex =>
  ok(lowHtml.includes(hex), "grimoire token present: " + hex));
["#c9973a", "#f0c869", "#ecd9ac", "#bfae83", "#2a1c0d", "#33230f", "#20150a",
 "#171008", "#5a431f", "#ff9d3c", "#241708", "#241703", "#1d1207", "#180f05",
 "#f3e5c3", "#6d4c0d", "#3d1c0d", "#22300f"].forEach(hex =>
  ok(!lowHtml.includes(hex), "biblioteca hex retired: " + hex));
const manifest = fs.readFileSync(path.join(DOCS, "manifest.webmanifest"), "utf8").toLowerCase();
ok(manifest.includes("#17121d") && !manifest.includes("#171008"), "manifest wears the grimoire base");
ok(/\.chev\{[^}]*width:\s*40px/.test(html) && /\.chev\{[^}]*border:[^}]*var\(--crimson\)/.test(html),
  "fold chevron is a 40px crimson ring");
ok(html.includes("main.live .btn,main.live .btn.small{min-height:44px"), "live controls are >=44px");
ok(html.includes("prefers-color-scheme: light"), "light grimoire-page scheme exists");

/* 9 — Arcos view renders from pack v2; v1 pack (no arcs) degrades honestly */
w = boot();
ok(w.DMC.importPack(JSON.parse(JSON.stringify(PACK2))) === true, "pack v2 imports");
w.DMC.state.tab = "arcs"; w.DMC._render();
ok(w.document.querySelectorAll("main .sec").length === PACK2.arcs.length,
  "arcs view renders one folding card per arc (" + PACK2.arcs.length + ")");
const totalSeeds = PACK2.arcs.reduce((n, a) => n + (a.seeds || []).length, 0);
ok(w.document.querySelectorAll("[data-bind-check^='arcs.']").length === totalSeeds,
  "arc seeds render as checkboxes (" + totalSeeds + ")");
ok(w.document.querySelectorAll("select[data-bind^='arcs.']").length === PACK2.arcs.length,
  "arc state selects render");
w.DMC.state.tab = "prep"; w.DMC._render();
const taggedBeat = PACK2.forecast.beats.find(b => b.arcId);
const taggedArc = PACK2.arcs.find(a => a.id === taggedBeat.arcId);
ok(w.document.getElementById("main").innerHTML.includes("⌒") &&
   w.document.getElementById("main").textContent.includes(taggedArc.title),
  "forecast beat carries its arc tag");
w.DMC.state.tab = "live"; w.DMC._render();
ok(w.document.getElementById("main").textContent.includes(taggedArc.title), "live rail carries the arc tag");
w.close();
w = boot();
w.DMC.importPack(JSON.parse(JSON.stringify(PACK)));
w.DMC.state.tab = "arcs"; w.DMC._render();
ok(w.document.getElementById("main").textContent.includes("Sin arcos todavía"),
  "v1 pack (no arcs) shows the honest empty line");
w.close();

/* 10 — arc edits round-trip through export/import */
w = boot();
w.DMC.importPack(JSON.parse(JSON.stringify(PACK2)));
w.DMC.state.data.arcs[0].seeds[0].planted = true;
w.DMC.state.data.arcs[0].state = "replaced";
w.DMC.state.data.arcs[1].beats.push({ when: "2027-01-03", text: "MOMENTO DE PRUEBA" });
const exported2 = JSON.parse(JSON.stringify(w.DMC.state.data));
w.close();
w = boot();
ok(w.DMC.importPack(exported2) === true, "pack v2 re-imports after arc edits");
ok(w.DMC.state.data.arcs[0].seeds[0].planted === true, "planted seed survives round-trip");
ok(w.DMC.state.data.arcs[0].state === "replaced", "arc state survives round-trip");
ok(w.DMC.state.data.arcs[1].beats.some(b => b.text === "MOMENTO DE PRUEBA"), "arc beat survives round-trip");
w.close();

/* 11 — prep spine counts the 7 steps; folds survive a pack import */
w = boot();
w.DMC.importPack(JSON.parse(JSON.stringify(PACK2)));
w.DMC.state.tab = "prep"; w.DMC._render();
ok(w.document.getElementById("main").textContent.includes("0 de 7"), "spine starts at 0 de 7");
w.DMC.state.done.recap = true; w.DMC._render();
ok(w.document.getElementById("main").textContent.includes("1 de 7"), "spine counts a finished step");
w.DMC.state.folds["p2"] = false;
w.DMC.importPack(JSON.parse(JSON.stringify(PACK2)));
w.DMC.state.tab = "prep"; w.DMC._render();
const secP2 = w.document.getElementById("sec-p2");
ok(secP2 && !secP2.classList.contains("open"), "manual fold state survives a pack import");
w.close();

/* 12 — "Esta noche" card: only on the pack's session date */
w = boot();
const tonightPack = JSON.parse(JSON.stringify(PACK2));
{ const dt = new Date(); const p = n => String(n).padStart(2, "0");
  tonightPack.meta.sessionDate = dt.getFullYear() + "-" + p(dt.getMonth() + 1) + "-" + p(dt.getDate()); }
w.DMC.importPack(tonightPack);
w.DMC.state.tab = "prep"; w.DMC._render();
const tonightEl = w.document.querySelector(".tonight");
ok(tonightEl !== null, "tonight card appears on the session date");
ok(tonightEl && tonightEl.querySelector("[data-act='tab'][data-id='live']") !== null,
  "tonight card carries the one-tap door into Live");
w.close();
if (PACK2.meta.sessionDate !== "2027-01-03" || new Date().getDate() !== 3) {
  w = boot();
  w.DMC.importPack(JSON.parse(JSON.stringify(PACK2)));
  w.DMC.state.tab = "prep"; w.DMC._render();
  const isJan3 = PACK2.meta.sessionDate === (() => { const dt = new Date(); const p = n => String(n).padStart(2, "0");
    return dt.getFullYear() + "-" + p(dt.getMonth() + 1) + "-" + p(dt.getDate()); })();
  ok(isJan3 || w.document.querySelector(".tonight") === null, "no tonight card on an ordinary day");
  w.close();
}

console.log("SMOKE: " + pass + " pass, " + fail + " fail");
process.exit(fail ? 1 : 0);
