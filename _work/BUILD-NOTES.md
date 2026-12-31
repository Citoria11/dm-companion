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

## Phase 2 — Arcos, pack v2, UX alignment, grimoire palette (2026-12-30)

Three directives landed in one phase: the Arcos layer + research integration
(Victor), the biblioteca interaction lessons applied to prep (Victor, 22:48),
and a new visual identity (Victor, 22:52). Shell 1 → 2.

**Arcos (sixth view)**
- One folding card per arc, all content from the pack's `arcs` section — the
  shell stays name-free. Fields: holder, title, premise, bookAnchor, seeds
  (text + session tag + planted checkbox — checkboxes, not forms, per the UX
  directive), beats (dated entries), payoff, and the El Libro state vocabulary
  (as-written / adapted / replaced / skipped / not-yet) as a select whose edits
  write back into the pack. Add/remove arcs, seeds and beats in place.
- Forecast beats carry an optional `arcId`; Prep and the Live rail render it as
  a small "⌒ <arc title>" tag resolved from the pack at render time. The link
  wired cleanly into the v1 structures, so it shipped rather than becoming a
  seam.
- Pack v2 (v1 file untouched): 9 arcs — the five PC Lost Thing arcs (book
  recovery structure from the research over Victor's ledger: keeper weighting,
  thief, the realm-entry tell, bargain/heist/weakness paths), the watch arc
  (adapted), the disease arc (adapted, payoff [por decidir]), the frozen
  archfey spine arc (as-written; its premise carries the PROTECT instruction —
  the identity chain is assembled from clues, never announced), and the
  unicorn horn arc (not-yet; location [por decidir], the research's
  first-realm merchant-stall recommendation recorded as a suggestion in the
  arc and in a loose end, NOT a decision). All ten appendix arc seeds are
  distributed across the arcs, unplanted. The sourcebook section grew from 8
  to 13 elements (the hill, the wells, the bullywug town's moving parts, the
  regional power's cottage with its chores/bargain/hoard, the two later
  realms' strongholds as skeleton-plus, and the endgame palace with its
  criticism and story-tracker note), with the research's source attributions
  and every [unverified] flag carried into the pack verbatim for Victor's
  verification against his physical book.

**UX alignment (the 22:48 directive, item by item)**
- Prep is reviewing: every step still arrives pre-filled; the new surfaces add
  no required typing anywhere. Arc seeds are checkboxes; states are selects.
- Prep progress spine: slim sticky header in Preparación — "N de 7 pasos
  listos", a progress bar, and a Continuar button that unfolds the next
  unfinished step and scrolls to it (the biblioteca's find-me rule). Marking
  the sixth step Listo unfolds Publicar and scrolls to it.
- Fold law completed: the chevron is now a 40px gold-ringed—now crimson-ringed—
  target; fold state is keyed by section id and is NOT reset by pack imports
  (harness-proven), so a manual fold survives reloads and new packs alike.
- One-thumb Live: a `main.live` rule raises every Live control to ≥44px and
  the spotlight tiles to ≥72px; Live remains one tap from anywhere via the
  persistent tab bar. On the pack's session date the app opens (once per date)
  on the "Esta noche" card above Preparación: tonight's starred beats + one
  big door into En vivo.
- Honest states: import failures now land as a dismissible one-sentence notice
  ("no es un JSON válido / no es un paquete del Compañero — nada cambió") and
  change nothing — the two v1 `alert()`s are gone. Empty sections (beats,
  secrets, cast, rules, loose ends, ledger, threads, book elements, arcs)
  explain themselves in one line instead of showing a void.
- No traps: there are still no modals anywhere; the notice dismisses with ✕.
- v1 contradictions fixed under this heading: the 38px base button and the
  32px small button inside Live (now ≥44px there), the 40px star (now 44px),
  and the text-only ▾ chevron (now the ringed 40px target).

**Palette — "grimoire desk" (the 22:52 directive)**
- Tokens first, components inherit: base plum-charcoal #17121d, surfaces
  #1e1626/#251b31/#2e2139 (aubergine side of brown), bone text #ece5d8,
  wax-seal crimson #b03a2e with #d4695e as its text-grade lightening, muted
  arcane violet #9a86c8 reserved for El Libro / table-state / arc-map
  elements, ember (#eda25f + crimson-amber shadows) for the spotlight glow,
  gold retired to low-opacity hairlines (header/nav rules only). The accent
  class is still named `.gold` internally; it renders crimson.
- Contrast checked numerically for every text pairing in both schemes — all
  ≥4.5:1 after one fix: the light scheme's ember started at #b3541e (4.24:1
  on the light panel) and was darkened to #9e4a15 (5.17:1). Crimson-hi on the
  darkest panel is the tightest dark pairing at 4.67:1.
- Light scheme added (v1 had none): `prefers-color-scheme: light` = the
  grimoire page — bone parchment, plum ink, crimson seals, darker crimson-hi
  #9c3226. Focus rings are two-tone in both schemes (bone/plum outline +
  crimson halo). The manifest and theme-color metas wear the new base.
- The harness now pins the palette: grimoire tokens must be present and
  eighteen biblioteca walnut/gold hexes must stay absent from the shell.

**Verification**
- Smoke harness: 73 checks, 0 failures — run twice, identical (30 v1 checks
  plus palette tokens, arcs render/round-trip, beat→arc tags in Prep and Live,
  spine counting, fold persistence across imports, tonight-card date logic,
  and the v1-pack-without-arcs honest empty state).
- Spoiler grep over the whole repo tree: **zero hits**. One real catch during
  the sweep: the v1 harness itself held two party first names as spotlight
  fixtures — replaced with the pack's own party ids read dynamically, so the
  workshop is as clean as the served tree.
- index.html is 49,250 B against the 120,000 B pin.
- NOT proven here (owed, STATE.md ledger items 7–10): Arcos at the phone,
  the Esta noche card on a real session day, Continuar's landing feel, and
  the light scheme in daylight.

**Research handling notes (for the report)**
- Nothing from the research was dropped outright. Its four [unverified] flags
  (the wells' wisp origin, the bronze-frog statue's destruction, the third
  realm power's storage of Lost
  Things, the hags' palace endgame flight "in part") are carried verbatim.
- Two softening choices: one designer quote in the research frames the first
  realm's power in visible tension with that realm's own theme — the pack
  carries it as an attributed designer quote, not as asserted realm doctrine.
  And no claim attributed solely to the guide the research itself flags as
  secondhand-sourced was promoted into the pack: pack notes cite the
  structural summaries, the named chapter-guide author, the reference wiki,
  community consensus, the balance-guide publisher and the designer preview
  only.

## Phase 3 — the elegance pass (2026-12-30)

Victor used shell 2 on his phone and judged it "clunky, text hard to read";
he then approved ALL of K's redesign suggestions (2026-12-30 23:10). This
phase is a PRESENTATION rebuild: the v2 pack schema and all data behavior are
unchanged — pack v2 imports into shell 3 with identical content, proven by the
unchanged round-trip checks. Shell 2 → 3.

**Typography is the elegance**
- Reading content (recap, beats, secrets, book entries, arc premises, rules
  text, diagnosis, ledger values) wears a serif stack — Georgia, "Iowan Old
  Style", Palatino, "Noto Serif" — at `--read-size` with line-height 1.6 and a
  ~38em measure. UI chrome (header, tabs, buttons, labels, form controls)
  stays in a system sans. A five-step letter-size control (A−/A+ in the
  header, 15.5–21px, default 17px) persists in `S.fontStep`.
- Every muted/secondary pairing was re-verified numerically in BOTH schemes
  (table below). One token moved: plum crimson-hi #d4695e → #da7567, because
  as small text on the panel2 surface it computed 4.29:1; it now reads 4.83:1
  there and ≥5.25:1 on panel/bg. The harness's grimoire token pin moved with
  it. Final worst pairs: plum 4.75:1 (violet on panel2), parchment 4.67:1
  (violet on panel2); body ink is 12–15:1 in both schemes, muted ink 5.1–7.7:1.

**Prep as a document, not a cabinet**
- Preparación is one flowing brief read downward: small-caps serif step
  titles with hairline rules, the progress spine reduced to one slim line
  ("N de 7 pasos listos" + thread-bar + Continuar). Stars, Listo seals and
  detail buttons live in the right margin (≥40px targets, visually small —
  the Listo control is a 44px seal button whose visible wax ring is 25px).
- THE RED THREAD: a crimson line runs down the document's left margin with a
  knot per step (drill + 7). A knot seals (fills crimson) when its step is
  Listo; the next unfinished knot wears an ember glow ring. Continuar scrolls
  to the next knot and flashes its step.
- NO inline expansion remains in Prep: beat notes, the full cast card, the
  full rules text and arc detail all open in a bottom SHEET (scrim, ✕,
  swipe-down, Esc; focus moves to the sheet's close button and returns to the
  opener on close — the opener is passed explicitly, since click-focus is not
  reliable on every browser). Cast and rules appear in the document as one
  quiet line each.

**Two rooms, two lights**
- Schemes are now explicit (`<html data-scheme>`), no longer driven by
  `prefers-color-scheme`: reading views default to the parchment grimoire
  page, En vivo defaults to dark plum for the table at night. The header
  toggle flips the CURRENT view's scheme and persists it per view in
  `S.schemes` — manual beats automatic, crossfaded, theme-color follows.

**The ledger becomes a ledger; arcs become threads**
- Cofre's Lost Things `<table>` is gone. Each lost thing is a stacked ledger
  entry: ruled hairlines, small-caps plum labels, borderless serif values,
  and the recovered mark rendered as a rotated crimson seal stamp. No
  horizontal scrolling anywhere in Cofre. The watch card wears the same
  ledger styling.
- Arcos keep their content but take the document treatment: serif premise in
  the open, seeds as a stitched list (a dashed checkbox that takes a crimson
  ✕ stitch when planted), the state as a small seal tag, and all editing
  (holder, state, premise, anchor, seeds, beats, payoff) in the sheet. The
  forecast beat→arc tag is unchanged.

**Also in this phase**
- The manifest description no longer names the module — the shell now carries
  zero campaign references even in its metadata, per the privacy invariant.
- Invariants kept: name-free shell (grep below), fold law where folds remain
  (El Libro, En vivo, Sesiones, DM threads), honest states, ≥44px Live
  controls, Esta noche card, import/export, the publish step and its
  ledger-derived gate.

**Verification**
- Smoke harness: 106 checks, 0 failures — run twice, identical (prior checks
  adapted where the surfaces moved — prep sections→steps, ledger
  table→entries, arc folds→cards+sheets, fold persistence now proven on El
  Libro — plus new Phase 3 checks: typography tokens, the letter control's
  effect on `--read-size`, scheme defaults + override persistence, sheet
  open/close/focus-return for beats/cast/rules/arcs, knot states).
- Contrast (computed from the shipped tokens; fg on bg): PLUM — ink 14.70,
  muted 7.72, crimson-hi 5.89, violet 5.80, ember 8.71; on panel/panel2 the
  tightest are crimson-hi 5.25/4.83 and violet 5.17/4.75. PARCHMENT — ink
  12.59, muted 5.72, crimson-hi 5.79, violet 4.92, ember 4.87; on panel2
  violet 4.67 is the floor. Every reading pair ≥4.5:1 in both schemes.
- Spoiler grep over the whole repo tree (proper names: the party, the three
  powers, the archfey, places, the module title): **zero hits**.
- index.html is 63,671 B against the 120,000 B pin.
- NOT proven here (owed, STATE.md ledger item 0 — the new TOP item): the
  real-phone readability pass. Shell 3 exists to be read on Victor's phone;
  until he reads a full prep in both schemes, readability is a claim, not a
  result.

## Phase 3.1 — fingerprint fixes (2026-12-30, corrective; shell stays v3)

K's real-browser fingerprint of v3 confirmed the pass and caught four defects;
this corrective fixes exactly those, nothing else.

**The ledger reads; the sheet edits (headline fix)**
- Cofre's ledger entries no longer render their values as single-line inputs —
  on the phone the long values were clipped at the card edge ("Desventaja en
  Carisma (…"), unreadable without focusing the field. Display mode is now
  reading: every field renders as wrapped serif text (`.le-val`, pre-wrap,
  break-word) so the full value is always on the page. Tapping an entry (or
  its Ficha button) opens its edit SHEET with the seven fields as proper
  inputs and the Recuperado checkbox as the sheet's control. The watch card
  takes the same split: status/stage/note display as wrapped text, editing in
  its own sheet. Closing a ledger/watch sheet repaints the vault behind it, so
  what you edited is what you read.
- The recovered mark is now an actual wax seal: a crimson disc (rotated −8°,
  double-ring inset) with a ✓, beside the small-caps "Recuperado" — in display
  mode, the moment the entry is marked. (In v3 the seal existed but only
  appeared after an unrelated re-render; the fingerprint ticked the box and
  saw only a red checkbox.)

**En vivo nits**
- Party stat line: the missing separator is fixed — "AC 14 · HP 21/21 · PP 14
  · Nv 3" (PP was glued to the HP fraction).
- Beat meta: the rail's "· 60 min meta" tail is gone (it wrapped mid-phrase);
  the meta is now just "· 60 min".
- The party strip scroll-snaps (`x proximity`, chips snap to start) and wears
  a 30px mask fade on its overflowing right edge, so the cut card reads as a
  scroll affordance, not a rendering accident.

**Paso cero optics**
- Paso cero's knot and Listo seal now carry a `drill` class: dashed violet
  ring instead of the solid crimson of the seven counted steps (violet is the
  shell's book/table-state hue; the drill is apparatus, not a step). The spine
  still counts only the 7 — the counting logic is untouched; it just no longer
  looks like a bug.

**Verification**
- Smoke harness: 127 checks, 0 failures — run twice, identical. Section 2's
  editable-cells check moved with the surface (wrapped `.le-val` values, zero
  inputs in the display); new section 17 pins each fix: a 200-char ledger
  value rendering in full, the sheet carrying all 7 inputs + the recovered
  checkbox, the seal's presence/absence by state, the watch sheet, the
  HP · PP separator string, the absent "min meta", the strip's mask/snap CSS,
  the drill classes, and the untouched "0 de 7" count.
- Spoiler grep over the whole repo tree (pack proper names): **zero hits**.
- index.html is 66,344 B against the 120,000 B pin.
- NOT proven here: the fixes on the real phone — they join owed-check #0 in
  STATE.md, narrowed accordingly.

## Phase 4 — the staged prep flow (2026-12-30)

Victor used shell 3 and rejected its FLOW (2026-12-30 23:30): "I don't
understand the flow of the companion." His specification, in his words:
prep goes from general to specific as a journey of decisions — first learn
what's next (an overview in beats, with stats), then choose which loose
threads, choosable secrets and backstory references weave into which beat,
then decide items/loot, then decide maps (with an AI generation pipeline
for gridded maps uploadable to D&D Beyond Maps), and only then add detail —
ending with a full prep he can use during the session. Shell 3 → 4. The
Phase 3 skin (typography, parchment/plum, sheets, ledger, thread) is
unchanged; what changed is the ORGANIZATION of Preparación.

**The stage model (as built)**
- A stage rail sits at the head of Preparación — Panorama → Tejer → Tesoro
  → Mapas → Detalle → Mesa — each chip carrying a mini-knot and its state
  (✓ Listo / N sin decidir / — / →). Below it, the slim progress line counts
  the five completable stages and Continuar jumps to the next unfinished
  one. The document's red thread now carries a knot per STAGE, sealing as
  that stage's decisions complete. No stage locks another: the rail is
  guidance, not a gate, and any stage can be revisited at any time.
- **Panorama (learn).** DM-eyes overview from the pack's `prep.panorama`:
  book anchor (module + section), a stats strip (NPCs appearing, maps
  needed, secrets in play, estimated length), the NPC roster line, the
  overview prose, and the beats in order — read-only: no stars, no editors,
  no choices. It completes on Victor's "Lo leí" seal (his word, stored in
  the pack), exactly like every other mark in this app.
- **Tejer (decide).** One choice card per candidate, grouped: biblioteca
  loose threads / choosable secrets / backstory & arc hooks. Each card
  carries a one-line why and a beat picker pre-set to the suggested beat;
  Tejer assigns it, Dejar fuera sets it aside, Cambiar takes a decision
  back. Secrets the story fixes are NOT choices: they render in their own
  dashed group, marked Fijo, with no controls. The stage completes when
  every candidate has a decision; the counter shows what is pending.
- **Tesoro (decide).** Loot suggestion cards (name, description, why,
  suggested beat): Aceptar attaches to a beat, Saltar sets aside, Cambiar
  opens the swap sheet — edit name/description and the card wears a
  "cambiado" mark while the original stays saved in the pack.
- **Mapas (decide).** Map cards (name, purpose, beat, grid, style note):
  Elegir moves a map sugerido → elegido and reveals its generation brief —
  composed in-app from the map's purpose + the beat it serves + grid
  constants (square grid, 100 px per square canvas, D&D Beyond Maps-ready)
  + its style note. Status then advances by hand (generado → listo) and a
  note field lives in the map's sheet. The app records choices and briefs;
  it never fakes a generation — generation stays K-side, later.
- **Detalle (specify).** The v3 prep document, reorganized: the diagnosis
  drill (dashed-violet seal kept), the read-aloud recap, then per-beat
  blocks — star, Ficha sheet (now headed by what was woven into that beat),
  and a per-beat "Detalle listo" seal — with the woven threads, accepted
  loot, chosen maps and assigned secrets rendered as chips INSIDE their
  beat. Secrets fine-placement (the assign select, woven ones marked),
  cast lines, rules lines, the loose-ends checklist and Publicar close the
  stage, as before. Detalle completes per beat: stage pending = beats
  without their seal.
- **Mesa.** A summary line (beats, detailed beats, woven threads, accepted
  loot, chosen maps — or an honest "no decisions yet") and the big door
  into En vivo. Live consumes the finished prep: its pacing rail flags
  beats carrying woven material (⌒ N tejidos), its secrets list flags
  woven secrets, and the beat sheet in Detalle lists the woven contents.
- Arcos content surfaces inside Tejer as backstory candidates; El Libro
  feeds Panorama's anchor (module position). Sesiones/Cofre unchanged.

**Pack v3 (authored, all drafts, zero decisions taken)**
- `~/workspace/dm-companion-pack/pack-2027-01-03-v3.json` (built by
  `build-pack-v3.py` alongside it; every v2 section carried over byte-equal
  — the builder asserts it). New `prep` layer: panorama for Jan 3 (anchor:
  module chapter 3, from the Crooked Tower to Downfall; ≈240 min = the sum
  of the six forecast beats; 5 NPCs; a three-paragraph DM-eyes overview);
  17 tejido candidates — the 6 loose ends (the blindfold delivery, Tlahco's
  level gap, Divad's archetype, the leaf's unclaimed price, Ana Elizabeth's
  unconfirmed character, the unicorn horn's undecided home), 2 choosable
  secrets (revealing Talavar; teaching the widdershins weakness), 9
  backstory hooks (Arlet's region tell, Braunduril's seismic sense, Groto
  the court chef, Divad–Agdon, Tlahco's empty chair, the reverse eye-flash,
  the watching lornling, Talavar naming the Cauldron, the horn's rumor) —
  each with a one-line why and a suggested beat; 4 fixed secrets (the
  watching eyes, the carved chair, Tinsel's friendship, the hags' literal
  truths); 6 loot suggestions (water-breathing potion, trackless swamp
  boots, swamp-gas lantern, Soggy Court tokens, waterproof inkwell,
  swamp antidote — level-3, book-flavored, each with its why); 3 maps
  (the tower interior 20×24, the marsh crossing 30×22, Downfall 28×28 —
  with purposes and style notes). Every decision field starts null.

**Compatibility: extend, don't break**
- The pack schema only grew (new `prep` section; `detailDone` on beats).
  v1/v2 packs still import: `ensurePrep` grows a degraded layer at import
  from the forecast (panorama: module = campaign name, section = the book
  position, length = the beats' sum, NPCs = the cast), the loose ends, the
  secrets deck (all choosable — fixed-ness is pack-v3 knowledge) and the
  arcs; Tesoro/Mapas start empty and report "empty", never fake-done.
  Decisions persist in the pack state and survive export/import round-trips
  (harness-proven).

**Verification**
- Smoke harness: 175 checks, 0 failures — run twice, identical (127 prior,
  adapted where surfaces moved: prep steps→stages in §2, spine→rail +
  degradation in §11, knots-per-stage in §16, drill/detail seals in §17;
  new §18 covers the whole Phase 4 surface on pack v3: rail order, stage
  counters, panorama stats + read-only proof, fixed secrets without
  controls, weave/loot/map/detail decision flows and their Detalle/Mesa/
  Live reflections, brief composition, round-trip persistence).
- Spoiler grep over the whole repo tree (word-boundary, pack proper
  names): **zero hits**. (A substring sweep flags "D&D Beyond Maps" — the
  platform name Victor's own brief requires, not campaign content; one
  harness fixture that held a realm name as a literal was rewritten to read
  the value from the pack, per the Phase 2 precedent.)
- index.html is 92,980 B against the 120,000 B pin.
- NOT proven here (owed, STATE.md ledger item 0 — the new TOP item):
  Victor's flow verdict on a real prep. Shell 4 is a claim about how prep
  should FEEL; only his walk through the Jan 3 journey settles it.

## Phase 4.1 — stats strip wrap fix (2026-12-30, corrective; shell stays v4)

K's real-browser fingerprint of v4 caught one defect: Panorama's stats strip
was a single non-wrapping row — at a 540px viewport the third stat's label
clipped mid-word and the fourth stat (estimated length) sat off-screen,
reachable only by sideways scrolling.

**Fix**
- The strip gains a `.wrap` variant used ONLY by Panorama (En vivo's party
  strip keeps its deliberate scroll + snap + edge fade): `flex-wrap: wrap`,
  `overflow-x: visible`, snap and mask removed. Chips flex `1 1 40%` with
  `min-width: 0` — a 2×2 grid at phone widths — and their labels become
  block-level with `overflow-wrap: break-word`, so a label wraps inside its
  card in full words and can never clip. No horizontal scrolling anywhere in
  Panorama.
- Same class of issue, in Tejer: a closed native select shortens a long beat
  title at phone width, hiding which beat a candidate is assigned to. The
  card now names the chosen beat as text beside the picker (`→ <beat
  title>`), initialized from the suggested beat and updated live by the
  picker's change handler — the assignment stays identifiable even when the
  closed select truncates. (Tesoro's loot picker shares the pattern and was
  left untouched per this corrective's scope; flagged for a follow-up call.)

**Verification**
- Smoke harness: 183 checks, 0 failures — run twice, identical (175 prior +
  new §19: the wrap CSS pins, all four stats rendering inside the wrapping
  strip, the picker's named beat and its live update on change).
- Spoiler grep (word-boundary, pack proper names): zero hits in the served
  tree and the harness; the sweep's only whole-tree hits are prose in this
  file's Phase 4 chapter, pre-existing and untouched by this corrective.
- index.html is 93,495 B against the 120,000 B pin.
- NOT proven here: the 2×2 wrap on Victor's real phone at his width — it
  joins owed-check #0 in STATE.md.

## Phase 4.2 — Tesoro picker beat label (2026-12-30, corrective; shell stays v4)

The follow-up Phase 4.1 flagged: Tesoro's loot cards share Tejer's native
select pattern, so at phone width the closed picker truncates the beat
title and the card never says which beat a suggestion is aimed at. The card
now names its assigned beat as text beside the picker (`→ <beat title>`,
`data-loot-cur`), initialized from the suggestion and updated live by the
picker's change handler — the identical remedy 4.1 gave Tejer, nothing else
changed. Smoke harness: 186 checks, 0 failures, run twice identical (183
prior + new §20: the tesoro card's named beat and its live update on
change). Spoiler grep (word-boundary, pack proper names) over `docs/`:
zero hits — the sweep flags only generic words and the "D&D Beyond Maps"
platform name, as in Phase 4. NOT proven here: the label on Victor's real
phone — it joins owed-check #0 in STATE.md.

## Phase 4.3 — Choosable beats, a real brief (2026-12-31; shell stays v4)

Victor's correction (2026-12-30 23:59): he could no longer choose which
beats; he still couldn't tell which beats were in, clearly; and he wanted
the brief of what's next in beats — he got "TLDR vibes."

**Fix**

1. **Beats are choosable in Panorama.** The decision moved onto the beat
   itself: Va / No va / Sin decidir (default), stored on the beat as
   `inclusion` ("in" / "out" / null), so it round-trips through
   export/import like `star` and `detailDone` do. Panorama's stage now
   completes when every beat has a decision, and its counter counts
   undecided beats. The old "Lo leí" seal is retired as the completion
   mechanism (the `panorama.read` field stays in the data, unused). A
   beat marked No va is struck through in Panorama and excluded
   everywhere downstream: the Tejer/Tesoro beat pickers (picker defaults
   and the weave/loot handlers now fall back to the first included beat),
   the Detalle beat blocks and secret assignment (a secret already
   assigned to an out beat keeps it as its current value, marked
   "(fuera)"), the Mesa counts, the "Esta noche" card and the En vivo
   rail. Candidates, loot and maps already assigned to a beat that later
   goes No va stay assigned in the data and render flagged
   "en un tiempo fuera" in their stage — never silently deleted.
2. **Beats read as beats.** Panorama's beat list is now numbered cards:
   a big serif beat number, the title ALONE on its line, a meta line
   (minutes · target · star), a "En escena" line naming who is in the
   beat, and the book-anchor tag — the sourcebook element's own name
   ("El Libro: La Torre Torcida (Slanty Tower)") — in its own tag row.
   The title/tag concatenation the fingerprint caught is fixed at the
   root and swept everywhere it occurred: `draftTag()` now leads with a
   space (Detalle cast lines read "Bavlorna Blightstraw DRAFT", not
   "BlightstrawDRAFT"), Detalle beat blocks and the Live rail moved
   their pills into the meta line behind " · " separators.
3. **A real brief, not a TLDR.** The three-paragraph panorama overview
   is gone from the pack. In its place: a 2–3 line orientation (where
   the party is, where the night is heading, what hangs over it) and a
   2–4 sentence DM-brief PER BEAT — what happens, who is there, what it
   sets up or pays off, what to watch for — plus an authored who's-in
   list per beat. Briefs were authored ONLY from pack v3 and
   `sourcebook-research.md` (the tower's recapture branch, Agdon's
   rob-don't-murder temperature and the multiattack cap, the O'-Wells,
   Downfall's coup baron / Morgort / the darkling merchants, Bavlorna's
   lornlings, three chores and widdershins weakness); nothing invented.

**Pack v4** — `pack-2027-01-03-v4.json` (75,250 B), built by
`build-pack-v4.py` from v3: packVersion 4; `prep.panorama.overview`
replaced by `orientation` (437 chars); each beat gains `inclusion:
null`, `brief` (357–816 chars) and `npcs`. The builder asserts every
decision in v3 is still null and verifies section-by-section that
everything else is identical to v3. The app still imports v2/v3 packs:
their beats get cards too — briefs fall back to the forecast notes and
who's-in is derived from the cast + panorama roster matched against
beat title + notes.

**Verification**

- Smoke harness: 234 checks, 0 failures — run twice, identical (186
  prior; §16 now seals Panorama by deciding its beats and §18 expects
  the inclusion controls; new §21 adds 47: card structure with the title
  standing alone, brief ≥120 chars per beat, the counter math, No va
  exclusion from pickers/Detalle/Live, the flagged assignment
  round-trip, v3 degradation).
- Spoiler grep (word-boundary, pack proper names) over `docs/`: zero
  hits.
- index.html is 98,218 B against the 120,000 B pin. Shell stays v4 —
  version.json untouched.
- NOT proven here: the beat cards on Victor's real phone — the big
  numbers, the struck-through No va, the Va/No va buttons under his
  thumb. It extends owed-check #0 in STATE.md.
