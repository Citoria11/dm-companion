# BUILD-NOTES — Compañero del DM

History lives here, never as comments in the shipped file.

## Phase 1 — v1 (2026-12-30)

Commissioned by Victor 2026-12-30 ("its own little app, like the biblioteca"),
with the same-day design refinement: a two-way feed with the biblioteca and the
sourcebook layer ("El Libro") as the companion's core.

**Built**
- Five views in one `docs/index.html` (~28 KB): **Preparación** (step zero = the
  current diagnosis drill; steps 1–6 = recap, forecast with star-to-expand beats,
  secrets deck with beat assignment, cast with voice levers/signature lines/clip
  playback, 60-second rules cards with suggested flags, loose ends; step 7 =
  Publicar), **En vivo** (pacing rail + session timer, 7-minute spotlight clock,
  party stat strip, secrets in play, rules one tap deep), **El Libro** (module
  arc map with the party's position pinned; every element carries a table state —
  as-written / adapted / replaced / skipped / not-yet — plus Victor's version
  note), **Cofre** (Lost Things ledger, the watch card, DM threads — all
  pack-only), **Sesiones** (Craig drop zone + pipeline checklist, diagnosis
  mini-panel, pack feeds record).
- Shell discipline from the playbook: version trio (version.json is the source),
  network-first navigations raced at 5 s, stale-while-revalidate shell assets,
  validate-before-cache on install, version probe never intercepted, foldable
  sections with persisted fold state, bilingual STR (ES first), no blue,
  phone-first, full offline function after first load.
- Privacy architecture: the shell contains no campaign content at all. Content
  arrives as an imported pack (localStorage), exports back out the same way.
  The publish spoiler gate derives its terms from the imported ledger at runtime.

**Two-way feed (refinement 1)**
- Inbound: the pack schema carries a `feeds` section (sources, what each gave,
  when). The Jan 3 pack was generated from the biblioteca's campaign.json (DDB
  layer + public threads), the finalized La Torre text, the private Drive prep
  doc, and the DM diagnosis files.
- Outbound: Prep step 7 shows the publish candidates (teaser, prediction,
  status line, session confirmation), each individually markable; the preview
  renders exactly the marked text as players will see it; export writes
  `publish-<date>.json` OUTSIDE the repo (alongside the pack) after the spoiler
  gate passes.
- **v1.1 seam (documented, not built):** a biblioteca-side ingest that reads a
  publish bundle and applies teaser → book/campaign teaser slot, prediction →
  campaign.json poll, statusLine → status board, sessionConfirm → nextSession
  note — each behind the biblioteca's own spoiler sweep and its phase rig.
  No live Firestore wiring in v1 by design.

**Sourcebook layer (refinement 2)**
- The pack's `sourcebook` section: the module's arc (five regions, carnival to
  palace) as skeleton entries, the party's position pinned, and per-element
  table states. The Jan 3 pack seeds the current region (the tower, the marsh,
  the tollway, the bullywug town, the regional power's cottage, the regional
  power herself) plus Victor's known deltas seeded as ADAPTED (the
  disease/watch canon; the one-shot host's mementos). Module facts not in the
  verified sources are flagged draft/[por confirmar] in the pack — Victor
  verifies against his physical book, and his corrections become the companion's
  truth via pack export.
- Forecast defaults were drafted FROM the book layer at the party's position
  (each beat records its `fromBook` element id); prep edits write back into the
  same pack, so the next pack inherits Victor's version.

**Verification**
- Smoke harness: 30 checks, 0 failures — run twice with identical results
  before the push (playbook rule). Covers: empty boot, pack import rendering
  all five views, spotlight glow at 6 vs 8 quiet minutes and tap-to-clear,
  import/export round-trip (incl. table-state edits), publish bundle
  marked-fields-only + spoiler gate (synthetic vault term), version trio,
  120,000 B size pin.
- Spoiler grep over the whole repo tree — hag names, thief names, hiding
  places, recovered items, NPC and location names from the pack: **zero hits**.
  (Two early hits were designed out: the vault's watch card label was made
  generic — the pack supplies the full title on-device — and the publish gate's
  term list stopped being hardcoded and is now ledger-derived.)
- NOT proven here (owed, in STATE.md's ledger): everything a real phone, a real
  network, and a real table can see — import feel, offline cold start, glow
  readability, clip playback, install rendering.

**First pack:** `~/workspace/dm-companion-pack/pack-2027-01-03.json` (outside the
repo, by architecture). All content drafted from the sources in its `feeds`
section and flagged draft for Victor's edit.
