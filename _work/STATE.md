# STATE — Compañero del DM (DM Companion)

Facts only. Every work brief starts here.

## Now

- **Shell 3** (Phase 3, 2026-12-30 — the elegance pass). The number lives ONLY in
  `docs/version.json`; `SHELL_VERSION` (index.html) and the worker CACHE name
  (sw.js) must match it — the smoke harness checks the trio.
- **Six views:** Preparación, En vivo, El Libro, **Arcos**, Cofre, Sesiones.
- **Identity — "grimoire desk":** plum-charcoal base, bone text, wax-seal
  crimson accent, muted arcane violet for book/table-state elements; gold
  survives only as low-opacity hairlines. Deliberately NOT the biblioteca's
  walnut/gold.
- **Presentation (Phase 3):** two rooms, two lights — a per-view scheme on
  `<html data-scheme>`: reading views (Preparación, El Libro, Arcos, Cofre,
  Sesiones) default to **parchment**, En vivo defaults to **plum**; the header
  toggle stores a per-view override in `S.schemes` (manual beats automatic) and
  the change crossfades. Reading text wears a serif stack (`--font-read`) at
  `--read-size` (five letter steps in `S.fontStep`, default 17px), line-height
  1.6, measure ~38em; UI chrome stays sans. Preparación is ONE flowing document
  on a crimson thread (a knot per step, sealed when Listo, the next knot
  ember-ringed); all detail (beat notes, cast cards, rules text, arc detail)
  opens in a bottom sheet — no inline expansion anywhere in Prep. Cofre's
  ledger is stacked ledger entries (no table); since Phase 3.1 the ledger
  and watch values DISPLAY as wrapped reading text and EDIT in the sheet,
  and a recovered thing wears a crimson wax-seal stamp in display mode. Arcos are thread cards: serif
  premise, stitched seed checkboxes, state as a seal, detail in the sheet.
- **Current pack: v2** (`~/workspace/dm-companion-pack/pack-2027-01-03-v2.json`)
  — adds the `arcs` layer and the research-enriched sourcebook; the v1 pack
  file stays untouched alongside it, and the app degrades honestly without arcs.
  The v2 pack imports into shell 3 with identical content (Phase 3 was a
  presentation rebuild only; harness round-trips prove it).
- **Repo:** `Citoria11/dm-companion` (created via the browser route after the
  connector's 403; local: this folder). Pushes go through the connector.
- **Served tree = `docs/` only** (GitHub Pages serves /docs). Everything else
  (`_work/`) is the workshop and is never served.
- **Live URL:** https://citoria11.github.io/dm-companion/

## The privacy architecture (invariant, breaking it is a phase, not an accident)

- The shell ships with **zero campaign content**: no names, no places, no secrets
  in code, comments, or bundled data. It boots to an import screen.
- ALL campaign content lives in a **data pack** (JSON) that Victor imports on his
  device; it persists in localStorage (`dmc-v1`) and travels by export/import.
  Packs live OUTSIDE this repo (`~/workspace/dm-companion-pack/`), never committed.
- The publish gate's spoiler terms are **derived from the imported ledger itself**
  (word-split of holder/thief/location/recoveredItem) — the shell hardcodes none.
- Every phase ends with the spoiler grep over the whole repo tree (term list in
  BUILD-NOTES) at zero hits.

## Other invariants

- **Two-way feed:** inbound — packs are generated FROM the biblioteca's
  campaign.json + finalized book texts + the private Drive prep docs; the pack's
  `feeds` section records what came from where, and when. Outbound — Prep step 7
  ("Publicar") exports a public-safe bundle (`publish-<date>.json`, saved outside
  the repo) holding ONLY the fields Victor marked public, after an in-app preview
  and the spoiler gate. v1.1 seam: ingest that bundle into the biblioteca
  (documented in BUILD-NOTES; no live Firestore wiring in v1).
- **The Book is the scaffold, the table state is the truth:** forecast beats
  default from the sourcebook layer at the party's position; Victor's edits and
  deviations write back into the pack's table-state layer, so future packs follow
  HIS version of the module.
- **Fold law:** every persistent section folds; manual choice beats automatic.
- **Size pin:** `docs/index.html` ≤ 120,000 B, enforced by the smoke harness.
- Spanish-first UI with an EN toggle; no blue UI; phone-first; works fully
  offline after first load (the pack is local; only NPC voice clips stream).

## The rig (_work/harness/)

- `node _work/harness/smoke.js` — 127 checks: boot/import render of all six
  views, spotlight glow logic, pack round-trip (incl. arc edits), publish-bundle
  gate, version trio, size pin, grimoire token sanity (biblioteca hexes stay
  out), prep spine, fold persistence across imports, the "Esta noche" card's
  date logic, plus Phase 3: typography tokens + the letter-size control,
  per-view scheme defaults + persisted override, sheet open/close + focus
  return, ledger-entry rendering (no `<table>` in Cofre), red-thread knots
  tracking the Listo seals.
  jsdom is borrowed from the biblioteca harness's node_modules (absolute path).
- Run it twice before any push (playbook rule).

## File map

- `docs/` — index.html (the whole app), sw.js, version.json,
  manifest.webmanifest, icon.svg, .nojekyll.
- `_work/` — STATE.md, BUILD-NOTES.md, harness/smoke.js. Never served.

## Owed real-device checks (the ledger — a phase is not done until its checks are here)

0. **(Phase 3 + 3.1, TOP) Victor's own readability verdict + the Cofre
   re-check:** Victor reads a full prep session on the S25 in both schemes —
   serif at the default 17px and at his chosen letter step, parchment in
   daylight and plum at night; the prep document's flow (thread, knots,
   margin seals), sheet opening/closing by thumb and swipe. PLUS the
   Phase 3.1 Cofre re-check on the real phone: ledger values now wrap in
   full (no clipped inputs), tapping an entry opens its edit sheet, and the
   recovered wax seal shows in display mode; also glance at the En vivo
   party strip's edge fade/snap and the dashed-violet paso cero seal. K's
   browser fingerprint already verified these render; Victor's eyes are the
   verdict shell 3 exists for — nothing about readability is proven until
   he reads it.
1. Phone fingerprint: import the Jan 3 pack on Victor's S25; all five views at
   360 px; fold behavior; the spotlight glow's readability at the table.
2. Offline: load once, go airplane-mode, cold-reopen — the desk must be whole.
3. Live view under real play: timer across a screen-lock; spotlight taps one-handed.
4. The imported NPC voice clip: plays from the biblioteca URL on mobile data (CORS/range).
5. Publish flow: export a bundle from the phone, confirm the file lands where
   Victor expects (Downloads) and re-imports into a biblioteca-side check.
6. Install prompt / add-to-home-screen rendering with the SVG icon.
7. (Phase 2) Arcos on the phone: arc cards fold comfortably, seed checkboxes
   are one-thumb, the state tag reads at a glance in both schemes.
8. (Phase 2) The "Esta noche" card on a real session day (next chance: Jan 3):
   opens on it, starred beats correct, the door into En vivo is one tap.
9. (Phase 2) Prep spine feel: "Continuar" lands on the right step, unfolded,
   without losing the scroll context Victor had.
10. (Phase 2) Light scheme on the real phone in daylight: the grimoire page
    (bone/plum/crimson) — check the ember timer and the crimson seals outdoors.
