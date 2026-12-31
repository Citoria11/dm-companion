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
ok(w.document.querySelectorAll("main .step").length === 8, "prep renders 8 steps in the document (drill + 7 steps)");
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
ok(w.document.querySelectorAll("main table").length === 0, "vault renders no <table> (ledger entries, not a grid)");
ok(w.document.querySelectorAll(".ledger-entry").length >= PACK.ledger.length, "ledger renders one entry per lost thing");
ok(w.document.querySelectorAll(".ledger-entry .le-val").length >= PACK.ledger.length * 7, "ledger entries render every field as wrapped reading text");
ok(w.document.querySelectorAll(".ledger-entry input").length === 0, "ledger display carries no single-line inputs to clip values");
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
["#17121d", "#b03a2e", "#ece5d8", "#da7567"].forEach(hex =>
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
ok(html.includes('[data-scheme="parchment"]') && html.includes('[data-scheme="plum"]'),
  "both scheme token blocks exist (parchment + plum)");

/* 9 — Arcos view renders from pack v2; v1 pack (no arcs) degrades honestly */
w = boot();
ok(w.DMC.importPack(JSON.parse(JSON.stringify(PACK2))) === true, "pack v2 imports");
w.DMC.state.tab = "arcs"; w.DMC._render();
ok(w.document.querySelectorAll("main .arc-card").length === PACK2.arcs.length,
  "arcs view renders one thread card per arc (" + PACK2.arcs.length + ")");
const totalSeeds = PACK2.arcs.reduce((n, a) => n + (a.seeds || []).length, 0);
ok(w.document.querySelectorAll("[data-bind-check^='arcs.']").length === totalSeeds,
  "arc seeds render as stitch checkboxes (" + totalSeeds + ")");
const arcBtn = w.document.querySelector("[data-act='arc-sheet'][data-i='0']");
ok(arcBtn !== null, "arc detail button renders");
arcBtn.click();
ok(w.document.getElementById("sheetWrap").classList.contains("open"), "arc detail opens in the sheet");
ok(w.document.querySelector("#sheetBody select[data-bind^='arcs.']") !== null,
  "arc state select lives in the detail sheet");
w.document.querySelector(".sheet-wrap .scrim").click();
ok(!w.document.getElementById("sheetWrap").classList.contains("open"), "sheet closes from the scrim");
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
w.DMC.state.folds["b1"] = false;
w.DMC.importPack(JSON.parse(JSON.stringify(PACK2)));
w.DMC.state.tab = "book"; w.DMC._render();
const secB1 = w.document.getElementById("sec-b1");
ok(secB1 && !secB1.classList.contains("open"), "manual fold state survives a pack import");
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

/* 13 — Phase 3 typography: serif reading face, base size, leading, letter control */
ok(html.includes('"Iowan Old Style"') && html.includes('"Noto Serif"'), "serif reading stack present");
ok(/--font-read:/.test(html) && /--read-size:/.test(html), "reading font + size tokens exist");
ok(/\.rt\{[^}]*line-height:\s*1\.6/.test(html), "reading text leads at 1.6");
ok(/\.rt\{[^}]*font-size:\s*var\(--read-size\)/.test(html), "reading size rides the --read-size token");
w = boot();
ok(w.document.querySelector("[data-act='font-inc']") !== null &&
   w.document.querySelector("[data-act='font-dec']") !== null, "letter-size control renders in the header");
ok(w.document.documentElement.style.getPropertyValue("--read-size") === "17px",
  "default reading size is 17px (step 1)");
w.document.querySelector("[data-act='font-inc']").click();
ok(w.DMC.state.fontStep === 2 &&
   w.document.documentElement.style.getPropertyValue("--read-size") === "18px",
  "letter-size step up raises the reading size to 18px");
w.document.querySelector("[data-act='font-dec']").click();
w.document.querySelector("[data-act='font-dec']").click();
ok(w.DMC.state.fontStep === 0 &&
   w.document.documentElement.style.getPropertyValue("--read-size") === "15.5px",
  "letter-size steps down to 15.5px");
w.close();

/* 14 — Phase 3 schemes: per-view defaults + persisted manual override */
w = boot();
w.DMC.importPack(JSON.parse(JSON.stringify(PACK2)));
w.DMC.state.tab = "prep"; w.DMC._render();
ok(w.document.documentElement.getAttribute("data-scheme") === "parchment", "prep defaults to parchment");
w.DMC.state.tab = "live"; w.DMC._render();
ok(w.document.documentElement.getAttribute("data-scheme") === "plum", "live defaults to plum");
w.DMC.state.tab = "book"; w.DMC._render();
ok(w.document.documentElement.getAttribute("data-scheme") === "parchment", "book defaults to parchment");
w.DMC.state.tab = "prep"; w.DMC._render();
w.document.querySelector("[data-act='scheme']").click();
ok(w.document.documentElement.getAttribute("data-scheme") === "plum" &&
   w.DMC.state.schemes.prep === "plum", "scheme toggle flips prep to plum and persists the override");
w.DMC.state.tab = "book"; w.DMC._render();
ok(w.document.documentElement.getAttribute("data-scheme") === "parchment", "book keeps its own default");
w.DMC.state.tab = "prep"; w.DMC._render();
ok(w.document.documentElement.getAttribute("data-scheme") === "plum", "prep remembers its manual scheme");
w.close();

/* 15 — Phase 3 sheet: beat notes + cast card open in the sheet, close restores */
w = boot();
w.DMC.importPack(JSON.parse(JSON.stringify(PACK2)));
w.DMC.state.tab = "prep"; w.DMC._render();
const beatBtn = w.document.querySelector("[data-act='beat-sheet'][data-i='0']");
ok(beatBtn !== null, "beat detail button renders in the document");
beatBtn.click();
ok(w.document.getElementById("sheetWrap").classList.contains("open"), "beat detail opens the sheet");
ok(w.document.querySelector("#sheetBody textarea[data-bind='forecast.beats.0.notes']") !== null,
  "beat notes live in the sheet, not inline");
ok(w.document.querySelector("main textarea[data-bind='forecast.beats.0.notes']") === null,
  "no inline beat-notes textarea in the document");
w.document.querySelector(".sheet-x").click();
ok(!w.document.getElementById("sheetWrap").classList.contains("open"), "sheet closes from its ✕");
ok(w.document.activeElement === beatBtn, "focus returns to the opener on close");
const castBtn = w.document.querySelector("[data-act='cast-sheet'][data-i='0']");
castBtn.click();
ok(w.document.querySelector("#sheetBody input[data-bind^='cast.0.']") !== null,
  "cast card fields live in the sheet");
w.DMC.closeSheet();
const ruleBtn = w.document.querySelector("[data-act='rule-sheet'][data-i='0']");
ruleBtn.click();
ok(w.document.querySelector("#sheetBody textarea[data-bind='rules.0.body']") !== null,
  "rules full text lives in the sheet");
w.DMC.closeSheet();
w.close();

/* 16 — Phase 3 red thread: knots track the Listo seals */
w = boot();
w.DMC.importPack(JSON.parse(JSON.stringify(PACK2)));
w.DMC.state.tab = "prep"; w.DMC._render();
ok(w.document.querySelectorAll(".doc .knot").length === 8, "the thread carries a knot per step (drill + 7)");
ok(w.document.querySelectorAll(".knot.next").length === 1, "exactly one next knot at 0 de 7");
ok(w.document.querySelector('[data-step="recap"] .knot').classList.contains("next"),
  "the first unfinished knot is next");
w.document.querySelector('[data-act="done-toggle"][data-k="recap"]').click();
ok(w.document.querySelector('[data-step="recap"] .knot').classList.contains("done"),
  "marking Listo seals the knot");
ok(w.document.querySelector('[data-step="forecast"] .knot').classList.contains("next"),
  "the next knot advances to the following step");
ok(w.document.querySelectorAll(".knot.next").length === 1, "still exactly one next knot");
w.close();

/* 17 — Phase 3.1 fingerprint fixes: ledger reading/sheet split, wax seal,
   live stat line + strip, paso cero optics */
w = boot();
const longPack = JSON.parse(JSON.stringify(PACK2));
const LONG = "Una desventaja larguísima que jamás debe cortarse: cada palabra de esta línea tiene que leerse completa en el libro mayor, sin puntos suspensivos ni desplazamiento interno, porque el DM la escribió entera y entera debe quedarse.";
longPack.ledger[0].handicap = LONG;
w.DMC.importPack(longPack);
w.DMC.state.tab = "vault"; w.DMC._render();
const leVals = [...w.document.querySelectorAll(".ledger-entry .le-val")];
ok(leVals.some(v => v.textContent === LONG), "long ledger value renders in full as wrapped text (no clipping)");
ok(w.document.querySelector(".ledger-entry input") === null, "no clipped single-line input anywhere in the vault display");
const ledBtn = w.document.querySelector("[data-act='ledger-sheet'][data-i='0']");
ok(ledBtn !== null, "ledger entry offers its edit sheet");
ledBtn.click();
ok(w.document.getElementById("sheetWrap").classList.contains("open"), "ledger edit opens in the sheet");
ok(w.document.querySelectorAll("#sheetBody input[data-bind^='ledger.0.']").length === 7,
  "ledger sheet carries all 7 field inputs");
ok(w.document.querySelector("#sheetBody input[data-bind-check='ledger.0.recovered']") !== null,
  "recovered checkbox lives in the edit sheet, not the display");
w.DMC.closeSheet();
w.DMC.state.data.ledger[0].recovered = true; w.DMC._render();
const sealEl = w.document.querySelector(".ledger-entry .recseal");
ok(sealEl !== null && sealEl.querySelector(".rs-dot") !== null, "recovered entry wears the crimson wax seal");
ok(sealEl !== null && sealEl.textContent.includes("Recuperado"), "the seal names the recovery");
w.DMC.state.data.ledger[0].recovered = false; w.DMC._render();
ok(w.document.querySelector(".ledger-entry .recseal") === null, "no seal while the thing is unrecovered");
ok(w.document.querySelector("[data-act='watch-sheet']") !== null, "watch card offers its edit sheet");
w.document.querySelector("[data-act='watch-sheet']").click();
ok(w.document.querySelector("#sheetBody textarea[data-bind='watch.status']") !== null &&
   w.document.querySelector("#sheetBody input[data-bind='watch.stage']") !== null,
  "watch fields live in the sheet");
w.DMC.closeSheet();
w.close();
w = boot();
w.DMC.importPack(JSON.parse(JSON.stringify(PACK2)));
w.DMC.state.tab = "live"; w.DMC._render();
const chip0 = w.document.querySelector(".statchip");
ok(chip0 !== null && /HP \d+\/\d+ · PP \d+/.test(chip0.textContent),
  "party stat line separates HP and PP (" + (chip0 ? chip0.textContent.trim() : "none") + ")");
ok(!w.document.querySelector(".rail").textContent.includes("min meta"),
  "beat meta no longer carries the wrap-prone 'min meta' tail");
ok(w.document.querySelector(".rail").textContent.includes("min"), "beat meta still shows the minutes");
w.close();
ok(/\.statstrip\{[^}]*mask-image/.test(html) && /\.statstrip\{[^}]*scroll-snap-type/.test(html),
  "party strip fades its overflowing edge and scroll-snaps");
ok(/\.statchip\{[^}]*scroll-snap-align/.test(html), "party chips snap to the strip start");
w = boot();
w.DMC.importPack(JSON.parse(JSON.stringify(PACK2)));
w.DMC.state.tab = "prep"; w.DMC._render();
ok(w.document.querySelector('[data-step="drill"] .sealbtn').classList.contains("drill"),
  "paso cero seal is visually distinct from the seven");
ok(w.document.querySelector('[data-step="drill"] .knot').classList.contains("drill"),
  "paso cero knot is visually distinct from the seven");
ok(!w.document.querySelector('[data-step="recap"] .sealbtn').classList.contains("drill") &&
   !w.document.querySelector('[data-step="recap"] .knot').classList.contains("drill"),
  "numbered steps keep the plain crimson seal and knot");
ok(w.document.getElementById("main").textContent.includes("0 de 7"),
  "spine still counts only the 7 steps (counting logic untouched)");
w.close();

console.log("SMOKE: " + pass + " pass, " + fail + " fail");
process.exit(fail ? 1 : 0);
