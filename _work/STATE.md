# STATE — Compañero del DM (DM Companion)

Facts only. Every work brief starts here.

## Now

- **Shell 2** (Phase 2, 2026-12-30). The number lives ONLY in `docs/version.json`;
  `SHELL_VERSION` (index.html) and the worker CACHE name (sw.js) must match it —
  the smoke harness checks the trio.
- **Six views:** Preparación, En vivo, El Libro, **Arcos**, Cofre, Sesiones.
- **Identity — "grimoire desk":** plum-charcoal base, bone text, wax-seal
  crimson accent, muted arcane violet for book/table-state elements; gold
  survives only as low-opacity hairlines. Deliberately NOT the biblioteca's
  walnut/gold. Light scheme = the grimoire page (bone parchment, plum ink,
  crimson seals) via `prefers-color-scheme`.
- **Current pack: v2** (`~/workspace/dm-companion-pack/pack-2027-01-03-v2.json`)
  — adds the `arcs` layer and the research-enriched sourcebook; the v1 pack
  file stays untouched alongside it, and the app degrades honestly without arcs.
- **Repo:** intended `Citoria11/dm-companion` (local: this folder). **BLOCKER
  (2026-12-30):** repo creation via the GitHub connector returned 403 — the Muse
  GitHub App lacks the repository-creation permission. The local tree is complete
  and push-ready; creation + the first push + setting Pages to serve /docs need
  the browser route under Victor's account.
- **Served tree = `docs/` only** (GitHub Pages will serve /docs). Everything else
  (`_work/`) is the workshop and is never served.
- **Expected Pages URL once created:** https://citoria11.github.io/dm-companion/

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

- `node _work/harness/smoke.js` — boot/import render of all six views, spotlight
  glow logic, pack round-trip (incl. arc edits), publish-bundle gate, version
  trio, size pin, grimoire token sanity (biblioteca hexes stay out), prep spine,
  fold persistence across imports, the "Esta noche" card's date logic.
  jsdom is borrowed from the biblioteca harness's node_modules (absolute path).
- Run it twice before any push (playbook rule).

## File map

- `docs/` — index.html (the whole app), sw.js, version.json,
  manifest.webmanifest, icon.svg, .nojekyll.
- `_work/` — STATE.md, BUILD-NOTES.md, harness/smoke.js. Never served.

## Owed real-device checks (the ledger — a phase is not done until its checks are here)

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
