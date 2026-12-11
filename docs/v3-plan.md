# Primordial Pond v3.0 — plan

Copyright (c) 2026 Michael Day. All rights reserved.

Two big steps toward real life, built side by side with v2.4 so Pond 5 keeps running untouched:

- **Living mud**: the pond floor becomes active, layered sediment with its own chemistry and life.
- **Tier 1, physical proteins**: abilities come from general protein properties (binding, membrane spanning,
  catalysis) instead of a fixed menu of 38 named abilities.

v3.0 starts a new world, **Pond 6**. Saves from v2.x cannot be loaded by v3.0 (and the other way round);
every v2 version stays online and on the PC.

## Where it is built

| | v2.4 (Pond 5) | v3.0 (in development) |
|---|---|---|
| Engine source | `evo/v2/sim.js` | `evo/v3/sim.js` (a copy that diverges) |
| Site | root (`/`) | `/v3-preview/` until release |
| PC | `?pond=5` tab, `saves-pond5` | test worlds only until release |

At release, root becomes v3.0, v2.4 is archived at `/v2.4/`, and Pond 5's tab moves to `/v2.4/?pond=5`
(same browser storage, so it resumes where it was) or is retired, as Michael decides.

## Part M — Living mud

| Step | What | Realism | Speed |
|---|---|---|---|
| M1 | Mud layers: under every floor column, 4 layers (0–1, 1–3, 3–10, 10–30 cm) with pore water and solids. Settling feeds the top layer; burial moves the bottom layer into the crust; storms resuspend the top. | Real sediment profile | small |
| M2 | Diffusion between the bottom water cell and the layers (molecular diffusion with tortuosity, about 10× slower than in water), so mud and water exchange dissolved substances. | Benthic flux | small |
| M3 | The same reaction engine runs in the mud, at its own pore-water volume: dead matter rots slowly, iron sulfide and vivianite form and dissolve with the local chemistry, rust is reduced back to dissolved iron where oxygen is absent and releases its phosphate. | Internal phosphorus loading | ~5% |
| M4 | Bubbles: when dissolved methane, hydrogen or nitrogen in the mud passes saturation, the excess rises straight to the air as bubbles. | Ebullition | tiny |
| M5 | Life in the mud: colonies can live in the top two layers (sticky or burrowing cells), with the mud's own chemistry and no light. | Most real microbes live in mud | ~3–8% |
| M6 | Drawing: banded mud coloured by its chemistry (rusty top, black sulfide, grey depths), rising bubbles, mats on top. New moments: first bubbles, phosphorus returning from the mud. | | none |

## Part P — Tier 1: physical proteins

| Step | What |
|---|---|
| P1 | Every amino acid gets real physical properties (water-repelling, charge, size, aromatic, flexibility). A protein's properties come from its sequence: membrane-spanning stretches, a binding pocket profile, overall charge. |
| P2 | Every substance gets a matching physical profile (size, charge, polarity, aromatic, gas). Binding strength of any protein to any substance = how well pocket and substance fit. No named abilities. |
| P3 | Generic functions: a membrane-spanning protein that binds X moves X across the membrane (powered when coupled to energy) — any pump for any substance. A soluble protein that binds the reactants of an atom-balanced, energy-releasing reaction speeds that reaction — any metabolism the chemistry allows. The reaction list is generated from chemistry (every balanced reaction among the tracked substances with up to 2 inputs and 3 outputs), not chosen by us. Light-binding (aromatic, conjugated) proteins capture light; coupled to a water-oxidising reaction they become photosynthesis. |
| P4 | Regulation and behaviour from the same rules: DNA-binding proteins switch genes by sequence match to operators; a regulator that also binds a substance (or light) becomes a sensor for it; motor proteins (repeated rigid motif + energy) push. Behaviour is the gene network itself — the fixed lists of 20 senses, 13 actions and the separate neuron system go. |
| P5 | Bodies and partners: adhesion = surface proteins that bind each other; walls = cross-linking structural proteins; differences between body cells come from gene switches responding to neighbours. Engulfing and digesting arise from membrane/motor and enzymes that break down biomass. |
| P6 | Viruses bind whatever surface protein their own sequence fits (no list of six doors); CRISPR-style memory stays as a genome-level ability. |
| P7 | Names by behaviour: the viewer labels colonies from what they actually take in and give out ("makes methane from hydrogen and CO₂"), and life forms are grouped by those measured roles. |
| P8 | No designed ancestor: the starting cell is found by a search for a short random genome that can survive at the vent (a "nursery"), not written by hand. |
| P9 | Calibration: rates scaled to real enzyme and transporter ranges; the benchmarks rerun; speed measured. |

Expected cost: 1.5–3× slower per colony than v2.4 (protein properties are computed once per genome and
cached; the extra work per step is the larger set of reactions). Living mud adds ~10–15%.

## Sessions

1. **M1–M3**: mud layers, exchange and chemistry; exact ledger with the mud included. Test on a copy of Pond 5.
2. **M4–M6**: bubbles, life in the mud, drawing, moments.
3. **P1–P3**: physical proteins, generated reaction list, generic transport, enzymes and light.
4. **P4–P6**: generic regulation, sensing, motors, adhesion, walls, viruses.
5. **P7–P8**: labels by behaviour, nursery ancestor, viewer updates.
6. **P9 + release**: calibration, benchmarks, speed, documentation update, preview at `/v3-preview/`, then Pond 6.

Every session ends with a commit and backups of the previous state, so work can stop at any point.

## Not in v3.0

Individual cells as physical particles, emergent molecules, origin of life (Tier 2–3: needs a graphics card).

## Status: session 3 (P1–P3) done in dev/v3

- Amino acids carry physical properties (Kyte-Doolittle water-repelling, charge, size, rings, hydrogen bonding).
- 15 substances plus light have an ideal 4-amino-acid binding site modelled on real ones; any 4-residue window binds as well as its properties match. Binding radii are set so a random 60-amino-acid protein holds a given substance about 1 time in 30 (1 in 60 for the hard gases and light).
- A 15-residue water-repelling stretch spans the membrane. Membrane protein + binding site = pump (ammonia, phosphate, organics). Membrane protein + light site = pigment.
- Enzymes: a protein holding every starting substance of a library reaction and at least one product, with a catalytic residue (H/C/D/E/K) beside a substrate site, speeds that reaction — in both directions, whichever way is downhill (uphill only with light).
- Nitrogenase: holds N2 next to an iron-sulfur site with a catalytic residue.
- Named metabolism blocks are off; all energy metabolism runs through the enzyme library. Named abilities remain only as labels for the news and forms.
- The ancestor is grown in a "nursery": binding loops selected from random ones and joined by random linkers (domain shuffling) into a carbon-fixing enzyme and two pumps. No hand-written motifs for metabolism or transport.
- Tests: ledger exact, save/resume identical, life survives and evolves new enzymes; speed about the same as v2.4.
- Still motif-based until session 4: movement, senses, neurons, switches, adhesion, walls, bodies, predation, CRISPR and the rest.

## Status: session 4 (P4–P6) in dev/v3

- Gene switches: a soluble protein with a DNA-binding helix (7 amino acids, at least four lysines/arginines, strong positive charge) that also holds a molecule. What it holds decides what it senses: light, food (organics), oxygen, hunger (the phosphates of ATP), the neighbours' signal molecule, cell-surface sugar (touching neighbours: inner/outer position), or one of two body-gradient molecules (head, tail). The amino acids after the helix pick the DNA word it binds, as before.
- Steering sensor: a membrane receptor that holds food, oxygen or light.
- Swimming: a coiled-coil rod (amphipathic heptad repeats) driven by a membrane stator.
- Engulfing: a soluble filament motor with an ATP (phosphate) site; rarer than swimming.
- Sticking: a membrane adhesin that grips cell-surface sugar. Cell glue: a secreted protein that grips it.
- Cell wall: collagen-like glycine-every-third repeats. Tough membrane: proteins with two or more membrane helices.
- Digesting dead matter: a soluble protein that grips organic chains at two places with a catalytic residue. Oxygen shield: an iron site beside a catalytic residue that holds oxygen.
- Viruses: the receptor a virus must fit is the loop a protein shows outside the cell (just after its membrane helix), so resistance and escape come from the protein's real sequence.
- The ancestor no longer carries half-made motifs for swimming, sticking, switches or walls; those must be found by mutation.
- Still motif-based (next session): neurons and the fixed behaviour lists, DNA repair, gene swapping, DNA uptake, partner keeping, light making, signal making, body length and size, CRISPR.

## Status: session 5 (P7–P8) in dev/v3

- Measured roles: every colony records what its enzymes actually take in and give off. The inspector and each life-form card show it ("Measured: takes in hydrogen + CO₂, gives off organics").
- More abilities from protein physics: glowing (luciferase: oxygen and organics beside a ring-rich light emitter), signal making (a synthase holding organics and the signal molecule), DNA repair (a DNA-gripping helix with a catalytic residue beside it; a switch has none), DNA uptake (a membrane channel that grips DNA, pulled by a pilus rod).
- Nursery ancestor (P8) was done in session 3; its repair protein is now physical too.
- Deferred to session 6: neurons and the fixed behaviour lists. Replacing them needs physical versions of the non-chemical senses (prey, threat, kin, depth, flicker) or those behaviours would be lost; this is designed with calibration. Also still keyword-based: gene swapping, partner keeping, body length and size, CRISPR.

## Status: session 6 — preview released at /v3-preview/

- Neuron inputs whose stretch is a binding site now sense what they hold (membrane neurons read the gradient ahead).
- Mats are slowly buried into the mud (a few % a day), so mud life persists when sticky surfaces take over.
- Life-form names no longer repeat a way of life as a reaction.
- The preview keeps its own browser storage ("v3:") and asks for its own saves folder, so it cannot touch Pond 5.
- Documentation PDF has a new Chapter 13 on the v3.0 preview.
- Open items before Pond 6: the remaining keyword abilities (neuron keyword and behaviour lists, gene swapping, partners, body length and size, CRISPR); boom-and-bust swings in the first two years need more calibration runs.

## Status: session 7 — all 38 abilities physical

- Gene swapping (pilus + relaxase), CRISPR (two-sided nuclease), partner keeping, long and bigger bodies, and neurons (ion channel with a T-x-G-Y/F-G filter) now come from protein physics. No ability uses a keyword motif in v3.
- The ancestor carries no keyword genes.
- What remains fixed: the lists of 20 senses and 13 actions neurons connect, and the wiring code for non-chemical inputs, outputs and links.
- Calibration (2 seeds, 1.75 years): populations 230–890 with recoveries after each crash; organic-food pumps, sensors, digestion, DNA repair, sticky surfaces and glue spread; mud life 2–57 colonies; ledger exact.
- Leakage (exudation): cells lose about 2e-6 of their organic store a second to the water (about 6% of what a hydrogen-eater makes), halved by a tough membrane; organic uptake and leaks are measured separately.
- Smell: neuron inputs whose site holds any dissolved substance sense it (29 senses). Release transmitter action (14 actions) drives nerve switches, so neurons can switch any gene.
- Exact resume: saves only on every 10th step (cached rate refresh), fixing a small drift after resume that also exists in v2.4.
- Visitor tour; "How did it evolve?" on life-form cards.

## v3.1 (dev/v3.1, /v3.1-preview/)
- Freer wiring: synapses of 3 amino acids after the channel filter (kind, target from 400 combinations, strength); up to 6 inputs, 3 outputs, 6 links to any of 64 neurons.
- Learning: neurons with a transmitter-receptor site change their own connection weights with a reward (energy rise) three-factor rule; learned changes saved per colony, not inherited; decay toward the genetic weights.
- Directional sight: 4 senses (see front/left/right/back) from sun, glow and shadows of colonies in 3 patches each way; sensitivity from pigment by body region (single cell: eyespot ahead only).
- Tests: ledger exact, exact resume across processes, learning observed, ~15% slower with ~1,700 brained colonies.
