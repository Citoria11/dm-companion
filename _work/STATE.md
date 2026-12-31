# STATE — Compañero del DM (DM Companion)

Facts only. Every work brief starts here.

## Now

- **Shell 5** (Phase 5, 2026-12-31 — La Ruta, Cobertura, reliable
  prep). The number lives ONLY in
  `docs/version.json`; `SHELL_VERSION` (index.html) and the worker CACHE name
  (sw.js) must match it — the smoke harness checks the trio.
- **Seven views:** Preparación, En vivo, **Ruta**, El Libro, **Arcos**, Cofre, Sesiones.
- **Preparación is a staged journey (Phase 4):** a stage rail — Panorama →
  Tejer → Tesoro → Mapas → Detalle → Mesa — over one document whose red thread
  now carries a knot per STAGE, sealing as that stage's decisions complete.
  Panorama = a short orientation + the beats themselves as numbered cards,
  each with its own DM-brief and who's-in line (Phase 4.3; completes when
  every beat carries his inclusion decision — Va / No va / Sin decidir,
  stored on the beat as `inclusion`; a No va beat is struck through and
  excluded from every downstream picker, Detalle, Mesa and the Live rail,
  while items already assigned to it render flagged "en un tiempo fuera").
  Tejer/Tesoro/Mapas = decision cards
  (weave/accept-or-swap/choose; each stage completes when every candidate has
  a decision, with a "sin decidir" counter). Detalle = the old prep document
  reorganized per beat, woven choices visible inside their beat, per-beat
  detail seals. Mesa = the summary + the door into En vivo, whose rail flags
  woven beats and woven secrets. No stage locks another (guidance, not gates).
  All stage content/decisions live in the pack's `prep` layer; a pack without
  one grows a degraded layer at import from its forecast, loose ends, secrets
  and arcs (empty Tesoro/Mapas report "empty", never fake-done).
- **Phase 4.1 (corrective, 2026-12-30; shell stays 4):** Panorama's stats
  strip wraps as a 2×2 grid (`.statstrip.wrap` — flex ≥40% per chip, labels
  wrap inside their card, no sideways scroll; En vivo's party strip still
  scrolls by design), and Tejer candidate cards name the chosen beat as text
  beside the beat picker, updated live on change, so a truncated closed
  select never hides the assignment.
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
  on a crimson thread (since Phase 4: a knot per stage, sealing as the stage's
  decisions complete, the next knot ember-ringed); all detail (beat notes,
  cast cards, rules text, arc detail, loot swaps, map notes) opens in a
  bottom sheet — no inline expansion anywhere in Prep. Cofre's
  ledger is stacked ledger entries (no table); since Phase 3.1 the ledger
  and watch values DISPLAY as wrapped reading text and EDIT in the sheet,
  and a recovered thing wears a crimson wax-seal stamp in display mode. Arcos are thread cards: serif
  premise, stitched seed checkboxes, state as a seal, detail in the sheet.
- **Pack v5** (`~/workspace/dm-companion-pack/pack-2027-01-03-v5.json`,
  built by `build-pack-v5.py` from v4) — everything in v4, with Panorama's
  writing calibrated per Phase 4.4 (pack-only; no app changes): the
  `orientation` is a true orientation (187 chars, two lines — where the
  party is; where the night heads), the panorama roster line is REMOVED
  (`prep.panorama.npcs` gone), every beat `brief` is
  capped at 350 chars / 3 sentences, and b-apertura (Tlahco + la
  compañía) and b-cierre (la compañía) gained their `npcs` lines, so
  every beat card carries an En escena line. All decisions still null.
  **Phase 4.6 (corrective):** the stats strip's NPC count is authored
  data again — `prep.panorama.npcNames` carries v4's five-name roster
  verbatim as data only (the app reads its length for the chip — 5 —
  and never renders it as a line). Phase 4.5's derivation (matching
  the pack's cast array against the beats' En escena; on v5's two-name
  cast — Bavlorna Blightstraw, Tinsel — it yielded 1) was the wrong
  source: the cast array was never the roster. The app now resolves
  the count in order: `npcNames` → legacy `npcs` (v3/v4, line still
  renders) → the 4.5 derivation as fallback → "—".
- **Phase 5 (2026-12-31; shell 5; pack v6):** three builds. (1) **La
  Ruta** — a new view: the book's spine (five chapters; Carnival
  played, Hither current) over the chapter's event diagram, drawn
  ONLY from the pack's `ruta` layer (seven Hither nodes on the red
  thread, Telemy and the Cottage as branch spurs, state seals
  jugado/esta-noche/disponible/cortado/pendiente, the party marker
  on the Tower, tonight's beats as ★ chips; node detail + the state
  ruling live in the bottom sheet). A pack without the layer gets
  an honest empty state — no fake diagram. (2) **Cobertura** — a
  section inside El Libro, from the pack's `cobertura` layer: the
  ARC WATCH (the three keys to freeing Zybilna + the ten Hither
  seeds, plantable checkboxes, campaign-level data) over the
  chapter inventories (Hither 23 deep; Thither 8 / Yon 7 marked
  skeleton), every item carrying mesa/adaptado/cortado/pendiente/
  jugado, editable in its sheet, with a header line that counts
  the accounting in words — covered ⇔ pendientes = 0. (3)
  **Reliable prep:** every stage wears a one-line verb-first
  *trabajo* under its name; beat briefs render the pack's `brief3`
  (Qué pasa / Qué cuesta / Qué siembra) when present, the prose
  brief otherwise; the cast gains `want` (deseo); and Mesa carries
  **Listo para la mesa** — six self-computing gate lines (beats
  decided · cast want+voice · maps chosen · secrets decided ·
  recap written, a [BORRADOR recap names itself · closing hook
  going), each green or naming its gap in red. It informs, never
  locks: the En vivo door renders identically under a red gate.
  `docs/index.html` is 117,779 B — 2,221 B under the pin; the
  next feature phase should expect the split conversation.
- **Current pack: v6** (`~/workspace/dm-companion-pack/pack-2027-01-03-v6.json`,
  built by `build-pack-v6.py` from v5) — everything in v5, plus
  per-beat `brief3`, per-cast `want`, and the `ruta` + `cobertura`
  layers. Pre-set states are facts only (Carnival played; Queen's
  Way jugado; party at the Tower; tonight's beats mapped to nodes;
  Bavlorna/enfermedad/mementos adaptado from their v5 element
  states); every prep decision still null, the watch all
  unplanted. v5 stays importable and degrades honestly in the
  new views.
- **Pack v4** (`pack-2027-01-03-v4.json`, built by `build-pack-v4.py`
  from v3) — everything in v3, with Panorama
  rewritten per Phase 4.3: the 3-paragraph overview replaced by a 2–3 line
  `orientation`, and every beat carrying `inclusion: null` (Sin decidir),
  an authored 2–4 sentence `brief` and an authored `npcs` list — briefs
  drawn only from v3 + `sourcebook-research.md`. v3's content otherwise
  verified identical section-by-section by the builder: panorama
  (module/section anchor, ≈240 min, 5 NPCs), 17 tejido candidates (6
  biblioteca loose threads, 2 choosable secrets, 9 backstory/arc hooks —
  each with a one-line why and a suggested beat), 4 fixed secrets shown as
  fixed, 6 loot suggestions (level-3, book-flavored), 3 map suggestions
  with grid sizes and style notes. ALL decisions start null — drafts for
  Victor to decide on. The v1/v2/v3 pack files stay untouched alongside
  it; all still import (v2 degrades via the generated prep layer; v3
  beats get briefs from their forecast notes and derived who's-in).
- **Repo:** `Citoria11/dm-companion` (created via the browser route after the
  connector's 403; local: this folder). Pushes go through the connector.
- **Phase 5 push (2026-12-31):** pushed to `Citoria11/dm-companion`
  main — "DM Companion v5 — La Ruta, Cobertura, reliable prep" —
  read back byte-identical and live-verified (shell 5 serving on
  the Pages door). The first attempt's write-approval card timed
  out unanswered and did not land; Victor approved the retry in
  chat the same evening. Files: `docs/index.html`,
  `docs/version.json`, `docs/sw.js`, `_work/harness/smoke.js`,
  `_work/BUILD-NOTES.md`, `_work/STATE.md`.
  (Earlier, same day: Phases 4.4 + 4.5 + 4.6 pushed — `docs/index.html`,
  `_work/harness/smoke.js`, `_work/BUILD-NOTES.md`, `_work/STATE.md`.
  Pack files live outside the repo and are not part of any push;
  pack v6 was built alongside, in the pack folder.)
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

- `node _work/harness/smoke.js` — 386 checks: boot/import render of all seven
  views, spotlight glow logic, pack round-trip (incl. arc edits), publish-bundle
  gate, version trio, size pin, grimoire token sanity (biblioteca hexes stay
  out), fold persistence across imports, the "Esta noche" card's date logic,
  Phase 3: typography tokens + the letter-size control, per-view scheme
  defaults + persisted override, sheet open/close + focus return, ledger-entry
  rendering (no `<table>` in Cofre); Phase 4: stage rail rendering + stage
  state logic, the v2-pack degradation (generated prep layer + counters),
  pack v3 panorama stats + read-only beats + fixed secrets, candidate decision
  persistence (weave/loot-swap/map status/detail seals), stage completion
  counters, mapa brief composition, Detalle showing woven choices, Mesa
  summary, Live woven flags, decisions surviving a round-trip, red-thread
  knots tracking STAGE completion; Phase 4.1: the stats-strip wrap CSS pins,
  all four panorama stats rendering in the wrapping strip, and the Tejer
  picker's named beat + its live update on change; Phase 4.2: the same
  named-beat + live-update checks for the Tesoro picker; Phase 4.3:
  Panorama seals by beat decisions (§16 adapted), the inclusion controls
  (§18), and §21 — pack v4 card structure (big number, title standing
  alone, per-beat brief ≥120 chars, Va/No va/Sin decidir on the beat),
  the counter math, No va exclusion from the Tejer picker, Detalle
  blocks and secret assignment and the En vivo rail, the
  "en un tiempo fuera" flag on an item whose beat went out (decision
  preserved), the inclusion round-trip, the cast/DRAFT separator, and
  the v3 degradation (brief = forecast notes, who's-in derived, all
  beats undecided); Phase 4.4: §22 — pack v5 calibration caps at the
  data level (orientation ≤200 chars / ≤2 lines, every brief ≤350
  chars / ≤3 sentences / ≥120, every beat's npcs non-empty, all
  decisions null), the roster line's absence from the rendered
  Panorama, the orientation rendering as exactly two lines, and an
  En escena line on all six rendered cards (Tlahco on the first, la
  compañía on the last); Phases 4.5/4.6: §23 — the NPC chip's
  resolution order (v5 counts the authored `npcNames` = v4's roster,
  asserted name-for-name in the fixture, with NO roster line in the
  render; the v4 regression — roster count + rendered line; the 4.5
  beats/cast derivation kept as the fallback for a fixture with
  neither field, its expectation derived in-test from the pack's own
  cast list, never a literal; and the sourceless fallback to "—");
  Phase 5: §24 — La Ruta renders from the pack layer and degrades
  without it (spine, spurs, party marker, tonight's lit beats, node
  sheet, a state ruling's round-trip), Cobertura's accounting
  against an independent recount (covered ⇔ pendientes = 0, both
  ways), watch/item round-trips, brief3 on v6 and its absence on
  v5, the six trabajos at ≤8 words, and the Mesa gate on a fresh
  v6 pack (only the cast line green) and a fully decided clone
  (all green), with the En vivo door rendered under a red gate.
  jsdom is borrowed from the biblioteca harness's node_modules (absolute path).
- Run it twice before any push (playbook rule).

## File map

- `docs/` — index.html (the whole app), sw.js, version.json,
  manifest.webmanifest, icon.svg, .nojekyll.
- `_work/` — STATE.md, BUILD-NOTES.md, harness/smoke.js. Never served.

## Owed real-device checks (the ledger — a phase is not done until its checks are here)

0. **(Phase 4, TOP) Victor's flow verdict:** shell 4 exists because Victor
   rejected the old flow ("I don't understand the flow of the companion").
   He preps one real session (Jan 3) through the staged journey on the S25:
   does Panorama teach him the session at a glance, do the Tejer/Tesoro/Mapas
   decisions feel like deciding rather than form-filling, does Detalle read
   as HIS session once the choices land inside the beats, and does the rail
   tell him where he is without thinking? His verdict on the FLOW is the
   gate for everything the companion does next — nothing about the journey
   is proven until he walks it. Includes the 4.1 re-check: Panorama's four
   stats in a 2×2 grid at his phone's width with no sideways scroll, and a
   Tejer card's chosen beat readable as text beside its picker — and the
   4.2 equivalent: a Tesoro card's chosen beat readable beside its picker.
   Includes the 4.3 re-check: Panorama's beat cards on the real phone —
   big numbers readable at a glance, each beat's brief legible as a brief
   (not a summary), the Va / No va / Sin decidir buttons thumb-sized, a
   No va beat's strike-through unmistakable, and the "en un tiempo fuera"
   flag readable on an item whose beat went out. Includes the 4.4
   re-check (pack v5): the orientation reads as two short lines with no
   summary paragraph and no roster line above the beats, every brief
   reads as a brief at his phone's width (none running past a screen),
   the first and last cards carry their En escena lines, and the stats
   strip's NPC chip reads 5 on pack v5 (Phase 4.6: the authored
   `npcNames` count — no roster line above the beats) instead of the
   "—" the roster field's removal left behind, and instead of the 1
   Phase 4.5's cast-matching derivation briefly produced.
0c. **(Phase 5) La Ruta + Cobertura + the gate, on the real phone:**
   with pack v6 imported on the S25 — the Ruta diagram at 360 px:
   does the red thread read as a journey, do the Telemy/Cottage
   spurs read as branches rather than detours in the list, are the
   state seals legible at a glance, does the node sheet open/close
   by thumb without losing the diagram's scroll? Cobertura: does
   the accounting line read as an answer ("what's still pending?")
   rather than a report, and is ruling an item's state from its
   sheet one-thumb work? The gate: during the real Jan 3 prep, do
   its red lines name the true gaps (his recap draft, the undecided
   beats) without nagging — and does the three-line brief
   (Qué pasa / Qué cuesta / Qué siembra) read faster than the v5
   prose at table distance? His Saturday pilot verdict covers all
   of this; nothing in Phase 5 is proven until he walks it.
0b. **(Phase 3 + 3.1) Victor's own readability verdict + the Cofre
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
