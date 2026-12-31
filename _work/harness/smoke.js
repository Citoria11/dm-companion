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
w.DMC.state.live.lastTap["arlet"] = T0 + 8 * 60000;
const st = w.DMC.spotlightStatus();
ok(st.find(s => s.id === "arlet").glowing === false, "tapped player stops glowing");
ok(st.find(s => s.id === "groto").glowing === true, "untapped player still glows");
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

console.log("SMOKE: " + pass + " pass, " + fail + " fail");
process.exit(fail ? 1 : 0);
