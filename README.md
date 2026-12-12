# Evolution Sim — Primordial Pond

**Live site: https://primordialpond.com** — watch the pond at https://primordialpond.com/?watch

An open-ended artificial-life simulation: an early-Earth sea with a hydrothermal vent,
and DNA-based life evolving in it. Live page: https://mikewday.github.io/evolution-sim/

Runs entirely in the browser (Chrome or Edge). The official world runs on one PC and saves to a
folder on that PC (Choose saves folder); visitors who open the page start their own world.

## Documentation
**[Visitor’s guide (PDF)](docs/Primordial-Pond-Visitors-Guide.pdf)**: watching the live pond, exploring life, how it works, and starting your own pond.

**[Primordial Pond — Documentation (PDF)](docs/Primordial-Pond-Documentation.pdf)**: how to use the site, how the live pond is
published, the world, chemistry, DNA and evolution, everything that can evolve, viruses, how close it is to real life, versions,
files and the license. Its source is in `docs/source/` and it is kept up to date with each change.

## Now (Dec 2026, engine v2.4)
- Official world: **Pond 5** (seed 20261211, started 8 Dec 2026), running on the creator's PC at `?pond=5` and saving to
  `saves-pond5`. Watch it at https://mikewday.github.io/evolution-sim/?watch (snapshot and moments published every 6 hours).
- v2.4: shaped pond floor (sunlit shelf, slope, deep basin, beach), mud and mat drawing, phone panning, per-world moments
  published to watchers, selectable event diamonds.
- Earlier engines stay online: /v2.3/, /v2.2/, /v2.1/ and /v1/ (Pond 2).

## v2 (Dec 2026)
- Bodies built by genes: body size, length, walls and upright fronds; grazing; ageing; bigger bodies run slower per gram.
- Temperature: each strain's best temperature comes from its proteins' amino-acid make-up (I, V, Y, W, R, E, L share).
- Nitrogen cycle: N2 in the air, nitrate; nitrogenase, nitrification, denitrification and nitrate-to-ammonia can evolve.
- Viruses: they enter through the host's nutrient pump; hosts escape by changing it, viruses follow; CRISPR memory can evolve.
- Mutations sweep a colony at 60% of divisions (tuned on 50-day fresh-world runs).

## Status (v0.7, Dec 2026)
- Phase 1 done: water world (real substances and reaction energies, heat, light, currents,
  vent, sediment, finite atmosphere). Every element and every joule is conserved and checked.
- Save & resume: saves every 5 min to the saves folder (latest.evo, previous.evo, history-*.evo).
  Same save + same steps = identical world (deterministic).
- Phase 2 done: DNA cells. Genes start at a TATAAT promoter + ATG, are read with the real
  genetic code, and a protein's function comes from how closely it matches an active-site motif.
  Mutations (letter changes, insertions, deletions, gene duplications) happen on division.
  Cells really take matter and energy from the water. Life is seeded at the vent after day 1.
- v0.3.2: the pond exchanges water with the open sea (200-day flushing) so nutrients can't pile up;
  long-run conservation tolerance 1e-6; cells are lifted less by overturning water; the saves
  folder is shown and checked on both screens, with a Folder button on the main screen.
- v0.4: Moments — key events (new abilities, takeovers, die-offs, extinction, oxygen) are caught
  automatically and saved as replayable clips in saves\moments (*.evoclip + moments.json). A clip is a
  compressed save from ~12 h before the event; replaying re-runs it exactly. Living family tree view.
  Saves are gzip-compressed (about 4-5x smaller); older uncompressed saves still load.
- v0.5: Life forms screen (colonies grouped by abilities: how each lives, share of life, when it
  appeared, what it evolved from, extinct forms kept). Multi-core: water, chemistry and convection are
  split across up to 4 CPU threads with bit-identical results (needs the website version, which uses
  coi-serviceworker.js to enable shared memory on GitHub Pages). Faster life code.
- v0.6 (phase 3 begins): gene switches — regulator proteins bind a gene's operator DNA (the 4 bases
  after TATAAT) and turn it up or down with light, food, oxygen, hunger or signals; upkeep follows what
  is actually expressed. Signal molecules (made from stored sugar, sensed by receivers). Gene swapping
  via a pilus at division. Cell glue: daughters stay attached, clusters move together, share energy and
  are too big for small predators. All of these must evolve; the ledger stays exact.
- v0.7: real thermodynamics. Every substance has a standard Gibbs energy; reactions (in the water and
  in cells) run only when ΔG < 0 at the actual temperature and concentrations, and slow near
  equilibrium. Cells capture half of a reaction's free energy (needing at least 10 kJ/mol); the rest,
  and the enthalpy balance, become heat, so the energy ledger stays exact. Organics are acetate-like.
- The live run started its water world at 3 am Dec 6 and got life at day 1,533 (Year 43).

## Phases
1. Physics/chemistry sandbox ............ done (v0.1)
   Save & resume ......................... done (v0.2)
2. DNA cells, mutation, food web ......... done (v0.3)
3. Gene switches, signals, gene swapping, cell clusters .. started (v0.6)
4. Highlight detector, clips, family tree . done (v0.4)
5. Public site, link to this PC, 24/7 running
   (later) graphics-chip acceleration for speed

## Files
- index.html  the app (open this)        - test-run.html  self-starting test copy (browser-only saves)
- sim.js      the simulation core          - viewer.html    the page template
- saves\      world saves                 - ..\evolution-sim-versions\  every version

## Watch the live pond

https://mikewday.github.io/evolution-sim/?watch opens the newest snapshot of Pond 5, which runs on the creator's PC. It is published every few hours and plays forward in your browser exactly as it does on the PC (the simulation is deterministic). Nothing you do there changes the real pond.

Publishing: `node tools/publish-live.js <latest.evo> "Pond 5" pond5 --moments <moments folder>` checks the save and writes
`live/pond5.evo`, `live/pond5.json`, `live/pond5-moments.json` and the newest clips in `live/pond5-clips/`.

## Credits and license
Created by **Michael Day**, developed together with **Claude** (an AI model by Anthropic) as co-developer;
commits carry `Co-Authored-By: Claude` lines.

Copyright (c) 2026 Michael Day. All rights reserved — see [LICENSE](LICENSE). The code is public to view;
reusing it needs written permission.
