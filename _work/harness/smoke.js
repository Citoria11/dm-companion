"use strict";
/* DM Companion smoke harness — arithmetic, not proof. Real-device checks live in STATE.md's ledger. */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("/home/hatch/workspace/campaign-library/harness/node_modules/jsdom");

const ROOT = path.join(__dirname, "..", "..");
const DOCS = path.join(ROOT, "docs");
const PACK = JSON.parse(fs.readFileSync("/home/hatch/workspace/dm-companion-pack/pack-2027-01-03.json", "utf8"));
const PACK3 = JSON.parse(fs.readFileSync("/home/hatch/workspace/dm-companion-pack/pack-2027-01-03-v3.json", "utf8"));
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
ok(w.document.querySelectorAll("main .step.stage").length === 6, "prep renders the 6 stage sections of the journey");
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

/* 11 — Phase 4 degradation: a v2 pack (no prep layer) grows one from its own
   forecast, loose ends, secrets and arcs; the rail counts honestly.
   Folds survive a pack import. */
w = boot();
w.DMC.importPack(JSON.parse(JSON.stringify(PACK2)));
ok(w.DMC.state.data.prep && !!w.DMC.state.data.prep.panorama, "v2 pack grows a prep layer at import");
const degCand = PACK2.looseEnds.length + PACK2.secrets.length + PACK2.arcs.length;
ok(w.DMC.state.data.prep.weave.length === degCand,
  "degraded tejido candidates derive from loose ends + secrets + arcs (" + degCand + ")");
ok(w.DMC.state.data.prep.panorama.estMinutes ===
   PACK2.forecast.beats.reduce((n, b) => n + (b.minutes || 0), 0),
  "degraded panorama length is the sum of the beats");
ok(w.DMC.stageState("tejer").pending === degCand, "every degraded candidate starts undecided");
ok(w.DMC.stageState("tesoro").state === "empty" && w.DMC.stageState("mapas").state === "empty",
  "stages without candidates report empty, never fake-done");
w.DMC.state.tab = "prep"; w.DMC._render();
ok(w.document.querySelectorAll(".stagechip").length === 6, "stage rail renders the six stages");
ok(w.document.querySelectorAll("[data-stage]").length === 6, "the document carries the six stage sections");
ok(w.document.getElementById("main").textContent.includes(degCand + " sin decidir"),
  "the rail shows the undecided count");
w.DMC.state.data.prep.weave[0].decision = "out"; w.DMC.state.data.prep.weave[0].beat = null;
ok(w.DMC.stageState("tejer").pending === degCand - 1, "a decision lowers the sin-decidir counter");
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

/* 16 — Phase 4 red thread: a knot per STAGE, sealing as its decisions complete */
w = boot();
w.DMC.importPack(JSON.parse(JSON.stringify(PACK3)));
w.DMC.state.tab = "prep"; w.DMC._render();
ok(w.document.querySelectorAll(".doc .knot").length === 6, "the thread carries a knot per stage (6)");
ok(w.document.querySelectorAll(".knot.next").length === 1, "exactly one next knot before any decision");
ok(w.document.querySelector('[data-stage="panorama"] .knot').classList.contains("next"),
  "panorama is next until its beats are decided");
PACK3.forecast.beats.forEach(b => {
  const btn = w.document.querySelector('[data-beatcard="' + b.id + '"] [data-act="beat-incl"][data-v="in"]');
  if (btn) btn.click();
});
ok(w.DMC.state.data.forecast.beats.every(b => b.inclusion === "in"),
  "the Va decision on each beat is stored in the pack");
ok(w.document.querySelector('[data-stage="panorama"] .knot').classList.contains("done"),
  "deciding every beat seals the panorama knot");
ok(w.document.querySelector('[data-stage="tejer"] .knot').classList.contains("next"),
  "the next knot advances to Tejer");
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
  "the drill seal (now inside Detalle) stays visually distinct, dashed violet");
const beatSeal = w.document.querySelector('[data-act="beat-detail"]');
ok(beatSeal !== null && !beatSeal.classList.contains("drill"),
  "per-beat detail seals keep the plain crimson");
ok(w.document.getElementById("main").textContent.includes("0 / 5"),
  "the rail counts the five completable stages (Mesa is the destination)");
w.close();

/* 18 — Phase 4: the staged flow on pack v3 — panorama stats, tejido decisions,
   tesoro accept/swap, mapa briefs + status, detalle seals, mesa, live flags */
w = boot();
ok(w.DMC.importPack(JSON.parse(JSON.stringify(PACK3))) === true, "pack v3 imports");
ok(w.DMC.state.data.prep.panorama.module === PACK3.prep.panorama.module &&
   w.DMC.state.data.prep.panorama.overview === PACK3.prep.panorama.overview,
  "pack v3 carries its own authored panorama (not a generated one)");
ok(w.DMC.state.data.prep.generated !== true, "pack v3 prep layer is authored, not degraded");
w.DMC.state.tab = "prep"; w.DMC._render();
const railNames = [...w.document.querySelectorAll(".stagechip .sname")].map(e => e.textContent);
ok(["Panorama", "Tejer", "Tesoro", "Mapas", "Detalle", "Mesa"].every((n, i) => railNames[i] === n),
  "stage rail names the journey in order (" + railNames.join(" → ") + ")");
ok(w.DMC.stageState("panorama").state === "pending" &&
   w.DMC.stageState("tejer").pending === PACK3.prep.weave.length &&
   w.DMC.stageState("tesoro").pending === PACK3.prep.loot.length &&
   w.DMC.stageState("mapas").pending === PACK3.prep.maps.length &&
   w.DMC.stageState("detalle").pending === PACK3.forecast.beats.length,
  "every stage starts honestly undecided on the fresh pack");
const pano = w.document.querySelector('[data-stage="panorama"]');
const statVals = [...pano.querySelectorAll(".statchip b")].map(e => e.textContent);
ok(statVals[0] === String(PACK3.prep.panorama.npcs.length), "panorama stats: NPC count (" + statVals[0] + ")");
ok(statVals[1] === String(PACK3.prep.maps.length), "panorama stats: maps needed (" + statVals[1] + ")");
ok(statVals[2] === String(PACK3.secrets.length), "panorama stats: secrets in play (" + statVals[2] + ")");
ok(statVals[3].includes(String(PACK3.prep.panorama.estMinutes)), "panorama stats: estimated length (" + statVals[3] + ")");
ok(pano.textContent.includes(PACK3.prep.panorama.overview.slice(0, 40)), "panorama carries the DM-eyes overview");
ok(pano.querySelectorAll("[data-act='star']").length === 0 &&
   pano.querySelectorAll("textarea").length === 0 &&
   pano.querySelectorAll("[data-act='weave-in']").length === 0,
  "panorama carries no detail controls: no stars, no editors, no weave buttons");
ok(pano.querySelectorAll("[data-act='beat-incl']").length === PACK3.forecast.beats.length * 3,
  "since 4.3 the one decision panorama owns is the beats' own: Va / No va / Sin decidir on every beat");
const tej = w.document.querySelector('[data-stage="tejer"]');
ok(tej.querySelectorAll("[data-act='weave-in']").length === PACK3.prep.weave.length,
  "tejer offers one choice card per candidate (" + PACK3.prep.weave.length + ")");
ok(tej.textContent.includes("Fijos por la historia"), "fixed secrets are shown as fixed, apart");
ok(PACK3.prep.fixed.every(f => tej.textContent.includes(f.title)), "every fixed secret renders");
ok(![...tej.querySelectorAll(".cand.fixed [data-act]")].length, "fixed secrets carry no decision controls");
/* weave a decision and watch it land inside its beat in Detalle */
const venda = PACK3.prep.weave.find(c => c.id === "w-venda");
w.document.querySelector("[data-act='weave-in'][data-id='w-venda']").click();
const c0 = w.DMC.state.data.prep.weave.find(c => c.id === "w-venda");
ok(c0.decision === "in" && c0.beat === venda.suggestedBeat, "weaving stores the decision + beat in the pack");
ok(w.DMC.stageState("tejer").pending === PACK3.prep.weave.length - 1, "tejer counter drops by one");
ok(w.document.querySelector('[data-stage="detalle"]').textContent.includes(venda.title),
  "the woven thread shows inside its beat in Detalle");
w.document.querySelector("[data-act='weave-out'][data-id='w-cuerno-casa']").click();
ok(w.DMC.state.data.prep.weave.find(c => c.id === "w-cuerno-casa").decision === "out",
  "leaving a thread out is also a decision");
w.document.querySelector("[data-act='weave-reset'][data-id='w-cuerno-casa']").click();
ok(w.DMC.state.data.prep.weave.find(c => c.id === "w-cuerno-casa").decision === null,
  "a decision can be taken back (guidance, not a gate)");
/* tesoro: accept one, swap another */
w.document.querySelector("[data-act='loot-in'][data-id='l-respiracion']").click();
const l0 = w.DMC.state.data.prep.loot.find(x => x.id === "l-respiracion");
ok(l0.decision === "in" && l0.beat === PACK3.prep.loot.find(x => x.id === "l-respiracion").suggestedBeat,
  "accepting loot attaches it to its beat");
ok(w.document.querySelector('[data-stage="detalle"]').textContent.includes(l0.name),
  "accepted loot shows inside its beat in Detalle");
w.document.querySelector("[data-act='loot-sheet'][data-i='1']").click();
const nameInp = w.document.querySelector("#sheetBody input[data-bind='prep.loot.1.name']");
ok(nameInp !== null, "the swap sheet edits the suggestion");
nameInp.value = "NOMBRE CAMBIADO EN LA MESA";
nameInp.dispatchEvent(new w.Event("input", { bubbles: true }));
w.DMC.closeSheet();
const l1 = w.DMC.state.data.prep.loot[1];
ok(l1.name === "NOMBRE CAMBIADO EN LA MESA" && l1.origName === PACK3.prep.loot[1].origName,
  "a swap replaces the name and keeps the original");
ok(w.document.querySelector('[data-stage="tesoro"]').textContent.includes("cambiado"),
  "the swapped card wears its cambiado mark");
/* mapas: the brief is composed from the beat + grid + style constants */
const brief = w.DMC.briefFor(w.DMC.state.data.prep.maps[0]);
ok(brief.includes("20 × 24") && brief.includes("2000 × 2400") && brief.includes("D&D Beyond Maps"),
  "map brief carries the grid and the D&D Beyond canvas");
ok(brief.includes(PACK3.forecast.beats.find(b => b.id === "b-torre").title),
  "map brief names the beat it serves");
ok(brief.includes(PACK3.prep.maps[0].style.slice(0, 24)), "map brief carries the style note");
w.document.querySelector("[data-act='map-in'][data-id='m-torre']").click();
const m0 = w.DMC.state.data.prep.maps[0];
ok(m0.decision === "in" && m0.status === "elegido", "choosing a map moves it to elegido");
ok(w.document.querySelector('[data-stage="mapas"]').textContent.includes("Brief de generación"),
  "a chosen map shows its generation brief (the app records; it never fakes a generation)");
const statusSel = w.document.querySelector("select[data-map-status='m-torre']");
statusSel.value = "generado";
statusSel.dispatchEvent(new w.Event("change", { bubbles: true }));
ok(w.DMC.state.data.prep.maps[0].status === "generado", "map status advances by hand: sugerido → elegido → generado");
ok(w.document.querySelector('[data-stage="detalle"]').textContent.includes("Interior de la Torre Torcida"),
  "the chosen map shows inside its beat in Detalle");
/* detalle: per-beat seals complete the stage */
ok(w.DMC.stageState("detalle").pending === PACK3.forecast.beats.length, "detalle starts fully unsealed");
w.document.querySelector("[data-act='beat-detail'][data-id='b-apertura']").click();
ok(w.DMC.state.data.forecast.beats[0].detailDone === true, "the beat detail seal writes into the pack");
ok(w.DMC.stageState("detalle").pending === PACK3.forecast.beats.length - 1, "detalle counter drops per sealed beat");
/* mesa summarizes; live flags the woven secret + beat */
const mesaTxt = w.document.querySelector('[data-stage="mesa"]').textContent;
ok(mesaTxt.includes("1 hilos tejidos") && mesaTxt.includes("1 tesoros aceptados") && mesaTxt.includes("1 mapas elegidos"),
  "mesa summarizes the decisions taken");
w.DMC.state.tab = "live"; w.DMC._render();
ok(w.document.querySelector(".rail").textContent.includes("tejidos"),
  "the live rail flags beats that carry woven material");
/* decisions survive an export/import round-trip */
const exported3 = JSON.parse(JSON.stringify(w.DMC.state.data));
w.close();
w = boot();
ok(w.DMC.importPack(exported3) === true, "pack v3 re-imports after decisions");
ok(w.DMC.state.data.prep.weave.find(c => c.id === "w-venda").decision === "in",
  "weave decision survives round-trip");
ok(w.DMC.state.data.prep.maps[0].status === "generado", "map status survives round-trip");
ok(w.DMC.state.data.forecast.beats[0].detailDone === true, "detail seal survives round-trip");
w.close();

/* 19 — Phase 4.1: panorama stats wrap (no clip, no sideways scroll at phone
   widths) + the Tejer picker's chosen beat stays identifiable as text */
ok(/\.statstrip\.wrap\{[^}]*flex-wrap:\s*wrap/.test(html) &&
   /\.statstrip\.wrap\{[^}]*overflow-x:\s*visible/.test(html),
  "the panorama stats strip wraps instead of scrolling sideways");
ok(/\.statstrip\.wrap \.statchip\{[^}]*flex:\s*1 1 40%/.test(html),
  "wrapped stat chips flex to at least ~40% (a 2×2 grid at phone widths)");
ok(/\.statstrip\.wrap \.statchip span\{[^}]*overflow-wrap:\s*break-word/.test(html),
  "wrapped stat labels wrap inside their card — full words, never clipped");
w = boot();
ok(w.DMC.importPack(JSON.parse(JSON.stringify(PACK3))) === true, "pack v3 imports (4.1 checks)");
w.DMC.state.tab = "prep"; w.DMC._render();
const panoStrip = w.document.querySelector('[data-stage="panorama"] .statstrip');
ok(panoStrip !== null && panoStrip.classList.contains("wrap"),
  "panorama renders its stats in the wrapping strip");
ok(panoStrip.querySelectorAll(".statchip").length === 4,
  "all four panorama stats render in the strip (none left off-screen)");
const wsel = w.document.querySelector("[data-weave-sel]");
const wcur = w.document.querySelector('[data-weave-cur="' + wsel.dataset.weaveSel + '"]');
const firstCand = PACK3.prep.weave.find(c => c.id === wsel.dataset.weaveSel);
const beatName = id => PACK3.forecast.beats.find(b => b.id === id).title;
ok(wcur !== null && wcur.textContent.includes(beatName(firstCand.suggestedBeat)),
  "the tejer card names its chosen beat as text beside the picker");
const otherBeat = PACK3.forecast.beats.find(b => b.id !== wsel.value);
wsel.value = otherBeat.id;
wsel.dispatchEvent(new w.Event("change", { bubbles: true }));
ok(wcur.textContent.includes(otherBeat.title),
  "changing the picker updates the named beat beside it");
w.close();

/* 20 — Phase 4.2: the Tesoro picker's chosen beat stays identifiable as
   text beside the picker, exactly like Tejer's (4.1) */
w = boot();
ok(w.DMC.importPack(JSON.parse(JSON.stringify(PACK3))) === true, "pack v3 imports (4.2 checks)");
w.DMC.state.tab = "prep"; w.DMC._render();
const lsel = w.document.querySelector("[data-loot-sel]");
const lcur = w.document.querySelector('[data-loot-cur="' + lsel.dataset.lootSel + '"]');
const firstLoot = PACK3.prep.loot.find(c => c.id === lsel.dataset.lootSel);
ok(lcur !== null && lcur.textContent.includes(beatName(firstLoot.suggestedBeat)),
  "the tesoro card names its chosen beat as text beside the picker");
const otherBeatL = PACK3.forecast.beats.find(b => b.id !== lsel.value);
lsel.value = otherBeatL.id;
lsel.dispatchEvent(new w.Event("change", { bubbles: true }));
ok(lcur.textContent.includes(otherBeatL.title),
  "changing the tesoro picker updates the named beat beside it");
w.close();

/* 21 — Phase 4.3: choosable beats, numbered cards, a real brief per beat.
   Pack v4 imports; a No va beat leaves every downstream surface; an item
   already assigned to it is flagged, never deleted; v3 degrades honestly. */
const PACK4 = JSON.parse(fs.readFileSync("/home/hatch/workspace/dm-companion-pack/pack-2027-01-03-v4.json", "utf8"));
w = boot();
ok(w.DMC.importPack(JSON.parse(JSON.stringify(PACK4))) === true, "pack v4 imports");
w.DMC.state.tab = "prep"; w.DMC._render();
const pano4 = w.document.querySelector('[data-stage="panorama"]');
const cards4 = [...pano4.querySelectorAll(".beatcard")];
ok(cards4.length === PACK4.forecast.beats.length, "panorama renders one numbered card per beat");
PACK4.forecast.beats.forEach((b, i) => {
  const card = cards4[i];
  ok(card.querySelector(".bc-num").textContent.trim() === String(i + 1),
    "card " + (i + 1) + " carries its big number");
  ok(card.querySelector(".bc-title").textContent === b.title,
    "card " + (i + 1) + " title is the beat title alone — the book tag no longer runs into it");
  ok((card.querySelector(".bc-brief") || { textContent: "" }).textContent.trim().length >= 120,
    "beat " + (i + 1) + " carries a real brief, not a TLDR (" + b.id + ")");
  ok(card.querySelectorAll("[data-act='beat-incl']").length === 3,
    "beat " + (i + 1) + " is choosable on the beat itself: Va / No va / Sin decidir");
});
ok(!pano4.textContent.includes("El segundo movimiento es el camino"),
  "the old three-paragraph overview no longer renders as the brief");
ok(pano4.textContent.includes("En escena") &&
   pano4.querySelector('[data-beatcard="b-torre"]').textContent.includes("Sir Talavar"),
  "cards name who is in the beat");
ok(w.DMC.stageState("panorama").pending === PACK4.forecast.beats.length &&
   w.DMC.stageState("panorama").state === "pending",
  "fresh v4 pack: every beat pending its decision");
/* decide: b-pantano No va, the rest Va */
w.document.querySelector('[data-beatcard="b-pantano"] [data-act="beat-incl"][data-v="out"]').click();
ok(w.DMC.state.data.forecast.beats.find(b => b.id === "b-pantano").inclusion === "out",
  "the No va decision is stored on the beat in the pack");
ok(w.document.querySelector('[data-beatcard="b-pantano"]').classList.contains("out"),
  "a No va beat renders struck through in Panorama");
PACK4.forecast.beats.forEach(b => {
  if (b.id === "b-pantano") return;
  w.document.querySelector('[data-beatcard="' + b.id + '"] [data-act="beat-incl"][data-v="in"]').click();
});
ok(w.DMC.stageState("panorama").state === "done" && w.DMC.stageState("panorama").pending === 0,
  "counter math: decided beats complete Panorama, none pending");
/* downstream exclusion */
const tejSel = w.document.querySelector("[data-weave-sel]");
ok(tejSel !== null && ![...tejSel.options].some(o => o.value === "b-pantano"),
  "the No va beat is absent from the Tejer beat picker");
const det4 = w.document.querySelector('[data-stage="detalle"]');
ok(!det4.textContent.includes("Cruce del pantano"), "the No va beat has no block in Detalle");
ok(det4.textContent.includes("La Torre Torcida"), "beats that are in keep their Detalle blocks");
const secSel = det4.querySelector('select[data-bind^="secrets."]');
ok(secSel !== null && ![...secSel.options].some(o => o.value === "b-pantano"),
  "the No va beat is absent from the Detalle secret assignment");
ok(det4.textContent.includes("Bavlorna Blightstraw DRAFT") && !det4.textContent.includes("BlightstrawDRAFT"),
  "cast names and their DRAFT tags are separated in Detalle");
w.DMC.state.tab = "live"; w.DMC._render();
ok(!w.document.querySelector(".rail").textContent.includes("Cruce del pantano") &&
   w.document.querySelector(".rail").textContent.includes("La Torre Torcida"),
  "the No va beat is absent from the En vivo rail");
/* an item already assigned to a beat that goes No va: flagged, never deleted */
w.DMC.state.tab = "prep"; w.DMC._render();
w.document.querySelector("[data-act='weave-in'][data-id='w-venda']").click();
const vendaBeat = w.DMC.state.data.prep.weave.find(c => c.id === "w-venda").beat;
w.document.querySelector('[data-beatcard="' + vendaBeat + '"] [data-act="beat-incl"][data-v="out"]').click();
const vendaCard = [...w.document.querySelectorAll('[data-stage="tejer"] .cand')]
  .find(el => el.textContent.includes("La venda de Tlahco"));
ok(!!vendaCard && vendaCard.textContent.includes("en un tiempo fuera"),
  "an item assigned to a beat that went No va renders flagged 'en un tiempo fuera'");
ok(w.DMC.state.data.prep.weave.find(c => c.id === "w-venda").decision === "in",
  "…and its decision survives in the data — nothing is silently deleted");
/* inclusion round-trips */
const exported4 = JSON.parse(JSON.stringify(w.DMC.state.data));
w.close();
w = boot();
ok(w.DMC.importPack(exported4) === true, "pack v4 re-imports after beat decisions");
ok(w.DMC.state.data.forecast.beats.find(b => b.id === "b-pantano").inclusion === "out",
  "the No va decision survives the export/import round-trip");
w.close();
/* v3 degradation: briefs from forecast notes, who's-in derived, all undecided */
w = boot();
ok(w.DMC.importPack(JSON.parse(JSON.stringify(PACK3))) === true, "pack v3 still imports (4.3)");
w.DMC.state.tab = "prep"; w.DMC._render();
const pano3 = w.document.querySelector('[data-stage="panorama"]');
ok(pano3.querySelectorAll(".beatcard").length === PACK3.forecast.beats.length,
  "a v3 pack renders the same numbered cards");
const torre3 = pano3.querySelector('[data-beatcard="b-torre"]');
ok(torre3.querySelector(".bc-brief").textContent.includes("Sir Talavar"),
  "v3 degradation: the brief falls back to the beat's forecast notes");
ok(torre3.textContent.includes("Talavar"),
  "v3 degradation: who's-in is derived from the cast + forecast text");
ok(w.DMC.stageState("panorama").pending === PACK3.forecast.beats.length,
  "v3 degradation: every beat starts undecided");
w.close();

/* 22 — Phase 4.4: pack v5 calibration — a true orientation (no summary, no
   roster line), briefs capped as briefs, an En escena line on every beat. */
const PACK5 = JSON.parse(fs.readFileSync("/home/hatch/workspace/dm-companion-pack/pack-2027-01-03-v5.json", "utf8"));
const sentCount = t => t.split(/(?<=[.!?])\s+/).filter(s => s.trim()).length;
const orient5 = PACK5.prep.panorama.orientation || "";
ok(orient5.length > 0 && orient5.length <= 200,
  "v5 orientation is a true orientation: " + orient5.length + " chars (cap 200)");
ok(orient5.split("\n").filter(l => l.trim()).length <= 2,
  "v5 orientation is at most two lines");
ok(!("npcs" in PACK5.prep.panorama),
  "v5 panorama carries no roster line — the beats carry their own En escena");
PACK5.forecast.beats.forEach(b => {
  ok(typeof b.brief === "string" && b.brief.length >= 120 && b.brief.length <= 350,
    "v5 brief within the cap (" + b.id + ": " + (b.brief || "").length + " chars, cap 350)");
  ok(sentCount(b.brief || "") <= 3,
    "v5 brief is at most 3 sentences (" + b.id + ")");
  ok(Array.isArray(b.npcs) && b.npcs.length >= 1,
    "v5 beat carries its En escena line (" + b.id + ")");
  ok(b.inclusion === null, "v5 beat still undecided (" + b.id + ")");
});
["weave", "loot", "maps"].forEach(g => PACK5.prep[g].forEach(it =>
  ok(it.decision === null, "v5 decision still null (" + g + ": " + it.id + ")")));
w = boot();
ok(w.DMC.importPack(JSON.parse(JSON.stringify(PACK5))) === true, "pack v5 imports");
w.DMC.state.tab = "prep"; w.DMC._render();
const pano5 = w.document.querySelector('[data-stage="panorama"]');
ok(!pano5.textContent.includes("el caballero preso en la torre"),
  "the v4 roster line no longer renders above the beats");
ok(pano5.querySelector("p.small") === null,
  "no roster paragraph renders in Panorama");
const orientParas = [...pano5.querySelectorAll("p.rt")].filter(el => !el.classList.contains("bc-brief"));
ok(orientParas.length === 2 && orientParas.every(el => el.textContent.trim().length > 0),
  "the orientation renders as exactly its two lines");
const cards5 = [...pano5.querySelectorAll(".beatcard")];
ok(cards5.length === PACK5.forecast.beats.length, "v5 renders one card per beat");
cards5.forEach((card, i) => {
  const who = card.querySelector(".bc-who");
  ok(who !== null && who.textContent.includes("En escena"),
    "v5 card " + (i + 1) + " carries its En escena line");
  ok((card.querySelector(".bc-brief") || { textContent: "" }).textContent.trim().length <= 350,
    "v5 card " + (i + 1) + " brief renders within the cap");
});
ok(cards5[0].querySelector(".bc-who").textContent.includes("Tlahco"),
  "the opening beat's En escena names Tlahco — the blindfold moment is his");
ok(cards5[5].querySelector(".bc-who").textContent.includes("La compañía"),
  "the closing beat's En escena is the company itself");
ok(w.DMC.stageState("panorama").pending === PACK5.forecast.beats.length,
  "fresh v5 pack: every beat pending its decision");
w.close();

/* 23 — Phases 4.5/4.6: the Panorama NPC count and its sources, in
   resolution order. (a) pn.npcNames — authored data (pack v5 on):
   the chip is its length and NO roster line renders; the builder
   guarantees the list equals v4's panorama roster name for name.
   (b) pn.npcs — the legacy roster (v4): length + the line renders.
   (c) The 4.5 derivation, now only a fallback for a pack with
   neither field: each distinct cast name appearing in any beat's
   En escena counts once. (d) No source at all → "—". Expectations
   are derived from the pack data, never hardcoded literals. */
ok(Array.isArray(PACK5.prep.panorama.npcNames) &&
   JSON.stringify(PACK5.prep.panorama.npcNames) ===
     JSON.stringify(PACK4.prep.panorama.npcs),
  "v5 npcNames carries v4's panorama roster as data, name for name (" +
  (PACK5.prep.panorama.npcNames || []).length + " names)");
w = boot();
ok(w.DMC.importPack(JSON.parse(JSON.stringify(PACK5))) === true, "pack v5 imports (4.6)");
w.DMC.state.tab = "prep"; w.DMC._render();
const pano5b = w.document.querySelector('[data-stage="panorama"]');
ok(pano5b.querySelector(".statchip b").textContent ===
   String(PACK5.prep.panorama.npcNames.length),
  "v5 NPC chip counts the authored npcNames: " +
  pano5b.querySelector(".statchip b").textContent);
ok(pano5b.querySelector("p.small") === null,
  "v5 npcNames renders NO roster line — data only, the count is all that shows");
w.close();
w = boot();
ok(w.DMC.importPack(JSON.parse(JSON.stringify(PACK4))) === true, "pack v4 imports (4.6 regression)");
w.DMC.state.tab = "prep"; w.DMC._render();
const pano4b = w.document.querySelector('[data-stage="panorama"]');
ok(pano4b.querySelector(".statchip b").textContent === String(PACK4.prep.panorama.npcs.length),
  "v4 NPC chip keeps the roster count (" + PACK4.prep.panorama.npcs.length + ")");
ok(pano4b.querySelector("p.small") !== null &&
   pano4b.querySelector("p.small").textContent.includes(PACK4.prep.panorama.npcs[0].split(",")[0]),
  "v4 roster line still renders above the beats");
w.close();
const castNames5 = (PACK5.cast || []).map(c => c.name).filter(Boolean);
const counted5 = castNames5.filter(nm =>
  PACK5.forecast.beats.some(b => (b.npcs || []).some(e =>
    String(e).toLowerCase().includes(nm.toLowerCase()))));
const P5DERIVE = JSON.parse(JSON.stringify(PACK5));
delete P5DERIVE.prep.panorama.npcNames;
w = boot();
ok(w.DMC.importPack(P5DERIVE) === true, "v5 variant without npcNames imports (4.5 fallback)");
w.DMC.state.tab = "prep"; w.DMC._render();
const chipDer = w.document.querySelector('[data-stage="panorama"] .statchip b');
ok(chipDer.textContent === String(counted5.length),
  "no npcNames and no roster: the 4.5 derivation still answers: " + chipDer.textContent +
  " (cast found on stage: " + counted5.join(", ") + ")");
ok(counted5.length >= 1 && counted5.length < castNames5.length,
  "the derivation is selective: " + counted5.length + " of " + castNames5.length +
  " cast names appear in the beats — group entries and absent cast never count");
w.close();
const P5NOBEATS = JSON.parse(JSON.stringify(PACK5));
delete P5NOBEATS.prep.panorama.npcNames;
P5NOBEATS.forecast.beats = [];
w = boot();
ok(w.DMC.importPack(P5NOBEATS) === true, "sourceless v5 variant imports");
w.DMC.state.tab = "prep"; w.DMC._render();
ok(w.document.querySelector('[data-stage="panorama"] .statchip b').textContent === "—",
  "no npcNames, no roster and no beats: the NPC chip falls back to —");
w.close();

/* 24 — Phase 5: La Ruta (the event diagram), Cobertura (the anti-
   blindspot accounting), the three-line brief, the stage trabajos
   and the Listo para la mesa gate. Every expectation is derived
   from the pack data at runtime — no campaign literals here. */
const PACK6 = JSON.parse(fs.readFileSync("/home/hatch/workspace/dm-companion-pack/pack-2027-01-03-v6.json", "utf8"));
ok(PACK6.meta.packVersion === 6 && PACK6.ruta && PACK6.cobertura, "pack v6 carries the ruta + cobertura layers");
ok(PACK6.forecast.beats.every(b => b.brief3 && b.brief3.pasa && b.brief3.cuesta && b.brief3.siembra),
  "pack v6: every beat carries the three-line brief");
ok(PACK6.cast.every(c => c.want && c.lever), "pack v6: every cast member carries a want and a voice lever");
w = boot();
ok(w.DMC.importPack(JSON.parse(JSON.stringify(PACK6))) === true, "pack v6 imports");
/* — La Ruta renders from the layer — */
w.DMC.state.tab = "ruta"; w.DMC._render();
const R6 = PACK6.ruta;
ok(w.document.querySelectorAll("#sec-r0 .arc .node").length === R6.chapters.length,
  "ruta spine renders one chip per book chapter (" + R6.chapters.length + ")");
ok(w.document.querySelectorAll("#sec-r0 .arc .node.here").length === 1, "ruta spine lights exactly the current chapter");
ok(w.document.querySelectorAll("#sec-r0 .arc .node.played").length ===
   R6.chapters.filter(c => c.state === "jugado").length, "ruta spine seals the played chapters");
const nodeCards = w.document.querySelectorAll(".rnode");
ok(nodeCards.length === R6.nodes.length, "ruta diagram renders one card per node (" + R6.nodes.length + ")");
ok(w.document.querySelectorAll(".rnode.branch").length === R6.nodes.filter(n => n.branchOf).length,
  "branch nodes render as spurs (" + R6.nodes.filter(n => n.branchOf).length + ")");
const partyIdx = R6.nodes.findIndex(n => n.id === R6.partyAt);
ok(nodeCards[partyIdx] && nodeCards[partyIdx].classList.contains("here") &&
   nodeCards[partyIdx].textContent.includes("La compañía está aquí"),
  "the party marker sits on the party's node");
R6.nodes.forEach((n, i) => {
  (n.beats || []).forEach(bid => {
    const bt = PACK6.forecast.beats.find(b => b.id === bid);
    ok(nodeCards[i].textContent.includes(bt.title), "node " + n.id + " lights tonight's beat: " + bid);
  });
});
/* the node sheet carries the book, the cast and the ruling control */
w.DMC.openSheet("ruta", partyIdx, null);
const rSheet = w.document.getElementById("sheetBody");
ok(rSheet.textContent.includes(R6.nodes[partyIdx].book.slice(0, 40)), "ruta sheet shows what the book puts there");
ok(rSheet.querySelector("select[data-bind='ruta.nodes." + partyIdx + ".state']") !== null,
  "ruta sheet offers the state ruling control");
w.DMC.closeSheet();
/* a node state ruling round-trips */
w.DMC.state.data.ruta.nodes[1].state = "cortado";
const expRuta = JSON.parse(JSON.stringify(w.DMC.state.data));
w.close();
w = boot();
ok(w.DMC.importPack(expRuta) === true, "pack with a ruta ruling re-imports");
w.DMC.state.tab = "ruta"; w.DMC._render();
ok(w.document.querySelectorAll(".rnode")[1].classList.contains("cut"), "the cut ruling renders on the node");
ok(w.DMC.state.data.ruta.nodes[1].state === "cortado", "the ruta ruling survives the round-trip");
w.close();
/* — degradation: pack v5 has neither layer — */
w = boot();
ok(w.DMC.importPack(JSON.parse(JSON.stringify(PACK5))) === true, "pack v5 imports (Phase 5 degradation)");
w.DMC.state.tab = "ruta"; w.DMC._render();
ok(w.document.querySelectorAll(".rnode").length === 0 &&
   w.document.getElementById("main").textContent.includes("aún no trae la ruta"),
  "no ruta layer: honest empty state, no fake diagram");
w.DMC.state.tab = "book"; w.DMC._render();
ok(w.document.querySelector("#sec-b2") !== null &&
   w.document.querySelector("#sec-b2").textContent.includes("aún no trae la cobertura") &&
   w.document.querySelectorAll(".covrow").length === 0,
  "no cobertura layer: the section reports empty, invents no inventory");
for (const tab of ["prep", "live", "arcs", "vault", "sessions"]) {
  w.DMC.state.tab = tab; w.DMC._render();
  ok(w.document.getElementById("main").textContent.length > 100, "v5 pack still renders view: " + tab);
}
w.close();
/* — Cobertura: the accounting math — */
w = boot();
ok(w.DMC.importPack(JSON.parse(JSON.stringify(PACK6))) === true, "pack v6 imports (cobertura)");
w.DMC.state.tab = "book"; w.DMC._render();
const COV6 = PACK6.cobertura;
ok(w.document.querySelectorAll(".watchrow").length === COV6.watch.length,
  "arc watch renders one row per key/seed (" + COV6.watch.length + ")");
ok(w.document.querySelectorAll(".watchrow input:checked").length === 0, "fresh pack: nothing planted yet");
const covLines = w.document.querySelectorAll("#sec-b2 .covline");
ok(covLines.length === COV6.chapters.length, "one accounting line per chapter");
COV6.chapters.forEach((ch, ci) => {
  const counts = w.DMC.coberturaCounts(w.DMC.state.data.cobertura.chapters[ci]);
  const recount = {};
  ch.items.forEach(it => { recount[it.state] = (recount[it.state] || 0) + 1; });
  ok(JSON.stringify(counts) === JSON.stringify(Object.assign(
    { jugado: 0, mesa: 0, adaptado: 0, cortado: 0, pendiente: 0 }, recount)),
    "coberturaCounts matches an independent recount for " + ch.id);
  const line = covLines[ci].textContent;
  Object.keys(recount).forEach(st => {
    const lbl = { mesa: "en la mesa", adaptado: "adaptados", cortado: "cortados con intención",
                  pendiente: "pendientes", jugado: "jugados" }[st];
    ok(line.includes(recount[st] + " " + lbl), ch.id + " line counts " + recount[st] + " " + lbl);
  });
  ok(!line.includes("capítulo cubierto"), ch.id + " is not covered while anything is pendiente");
});
const hithIdx = COV6.chapters.findIndex(c => c.id === "hither");
ok(w.document.querySelectorAll("#sec-b2 .covrow").length ===
   COV6.chapters.reduce((n, c) => n + c.items.length, 0), "every inventory item renders a row");
/* ruling every Hither item covers the chapter */
w.DMC.state.data.cobertura.chapters[hithIdx].items.forEach(it => { it.state = "mesa"; });
w.DMC._render();
const covLines2 = w.document.querySelectorAll("#sec-b2 .covline");
ok(covLines2[hithIdx].textContent.includes("capítulo cubierto"),
  "pendientes = 0: the chapter reads covered");
ok(covLines2[hithIdx].textContent.includes(
  COV6.chapters[hithIdx].items.length + " en la mesa"), "the covered line counts them all on the table");
/* a watch planting + an item ruling round-trip */
w.DMC.state.data.cobertura.watch[0].planted = true;
const expCov = JSON.parse(JSON.stringify(w.DMC.state.data));
w.close();
w = boot();
ok(w.DMC.importPack(expCov) === true, "pack with cobertura rulings re-imports");
ok(w.DMC.state.data.cobertura.watch[0].planted === true, "the planting survives the round-trip");
ok(w.DMC.state.data.cobertura.chapters[hithIdx].items.every(it => it.state === "mesa"),
  "the item rulings survive the round-trip");
w.close();
/* — the three-line brief on the Panorama cards — */
w = boot();
ok(w.DMC.importPack(JSON.parse(JSON.stringify(PACK6))) === true, "pack v6 imports (brief3)");
w.DMC.state.tab = "prep"; w.DMC._render();
const b3 = w.document.querySelectorAll('[data-stage="panorama"] .bc-brief3');
ok(b3.length === PACK6.forecast.beats.length, "every v6 beat card renders the three-line brief");
ok(Array.from(b3).every(el => el.querySelectorAll("p").length === 3 &&
   el.textContent.includes("Qué pasa") && el.textContent.includes("Qué cuesta") &&
   el.textContent.includes("Qué siembra")), "each brief3 carries its three fixed lines");
ok(w.document.querySelectorAll('[data-stage="panorama"] .bc-brief').length === 0,
  "brief3 replaces the prose brief on v6 cards");
/* — the stage trabajos — */
const works = Array.from(w.document.querySelectorAll(".stagework")).map(el => el.textContent);
ok(works.length === 6, "each of the six stages names its job");
ok(works[0] === "Decide qué pasa, en orden" && works[5] === "Comprueba que la noche está lista",
  "the trabajos are the verb-first lines (Panorama … Mesa)");
ok(works.every(x => x.split(/\s+/).length <= 8), "no trabajo runs past eight words");
w.close();
w = boot();
ok(w.DMC.importPack(JSON.parse(JSON.stringify(PACK5))) === true, "pack v5 imports (brief fallback)");
w.DMC.state.tab = "prep"; w.DMC._render();
ok(w.document.querySelectorAll('[data-stage="panorama"] .bc-brief3').length === 0 &&
   w.document.querySelectorAll('[data-stage="panorama"] .bc-brief').length === PACK5.forecast.beats.length,
  "v5 cards keep the prose brief — brief3 is additive, never required");
w.close();
/* — LISTO PARA LA MESA: the gate computes, and never locks — */
w = boot();
ok(w.DMC.importPack(JSON.parse(JSON.stringify(PACK6))) === true, "pack v6 imports (gate)");
w.DMC.state.tab = "prep"; w.DMC._render();
const gate0 = w.DMC.mesaGate();
ok(gate0.length === 6, "the gate has six lines");
ok(gate0.map(g => g.ok).join(",") === "false,true,false,false,false,false",
  "fresh v6 pack: only the cast line is green — beats, maps, secrets, recap and hook all name what's missing");
const mesaSec = w.document.querySelector('[data-stage="mesa"]');
ok(mesaSec.querySelectorAll(".gate .gl").length === 6 &&
   mesaSec.querySelectorAll(".gate .gl.ok").length === 1 &&
   mesaSec.querySelectorAll(".gate .gl.bad").length === 5,
  "the gate renders green/red lines on Mesa");
ok(mesaSec.querySelector('[data-act="tab"][data-id="live"]') !== null,
  "the door into En vivo renders under a red gate — the gate informs, never locks");
const DEC = JSON.parse(JSON.stringify(PACK6));
DEC.forecast.beats.forEach(b => { b.inclusion = "in"; });
DEC.prep.weave.forEach(c => { if (c.kind === "secret") { c.decision = "in"; c.beat = DEC.forecast.beats[0].id; } });
DEC.prep.maps.forEach(m => { m.decision = "in"; });
DEC.recap = "La compañía despertó en Hither, al pie de la torre, con la niebla por techo y una testigo mirando.";
w.DMC.importPack(DEC);
const gate1 = w.DMC.mesaGate();
ok(gate1.every(g => g.ok), "a fully decided pack turns every gate line green");
w.DMC.state.tab = "prep"; w.DMC._render();
ok(w.document.querySelector('[data-stage="mesa"]').querySelectorAll(".gate .gl.ok").length === 6,
  "Mesa renders six green lines on the decided pack");
w.close();

console.log("SMOKE: " + pass + " pass, " + fail + " fail");
process.exit(fail ? 1 : 0);
