# Primordial Pond — saved to-do list (Dec 13, 2026)

Every change goes to the test address (primordialpond.com/preview/) first and goes live only after review. Wording stays plain and factual.

## ORDER OF WORK (each step: test address → review → approve → live, one at a time)
1. Quick fixes: big numbers as "21.4 trillion"; "Feeds on the remains of the dead" → "Feeds on dead organisms"; "1 colonies / 1 strains" → "1 colony / 1 strain"; many-celled colonies sized like any colony with the same amount of life; "dot size = how much life" note.
2. Species names saved by the engine (used everywhere) + colour by species as the default view, abilities drawn as features (green specks = photosynthesis, purple rim = pigment, tail = swimming, red eyespot = sensing, jagged edge = predator, shown when zoomed in), legend strip with tap-to-highlight; colours must be clearly different from each other yet work well together (artistic, colour-blind friendly; see the year-63 mock-up); user chose palette A "Reef" (#3fb6c4 #f28f6b #f2c14e #8fd16a #c77dda #5b8def #f06c9b #e8e3a1 #7ad1b4), kept as bright as today's colours, with some pop for newcomers; final look judged on the test build; View options "Light use" (today's colouring) and "Family line". View menu gets two sections: "Water" (Natural, temperature, light, oxygen…) and "Life — colour by" (Species [default], Light use, Family line); each remembered separately. Also in step 2: live readings on the rock area — "Vent output" (nearest vent: H2, CO2, sulfide, iron, phosphate + strength bar and surging/fading note) and "Whole pond" (pond-wide H2, O2, CH4, organics, CO2 with ↑↓ trends — the magnifier stays the tool for reading one spot; no duplicate local readings); 5–6 rows max, faint, only over rock; phones get a "Readings" chip; "Hide readings" in View; tapping a vent shows its timeline. Bars, not percentages.
3. Population booms as moments; die-off replays circle colonies as they die.
4. History view inside the app (preview 2 design), replacing the Moments button; "Now: era · year" line.
5. Family tree rework as a History tab.
6. "Watch a typical day" per era, with live gauges and notes while it plays.
7. Home page at /, app moves to /watch; "Keeping your pond going" section; Download a backup button; reminder after starting a pond.
8. DONE Dec 15: Search basics (robots.txt, sitemap, page descriptions), Google Search Console + Bing (imported), Cloudflare Web Analytics on.
9. DONE Dec 15: /contact/ with hello@primordialpond.com (Cloudflare Email Routing → Gmail; Gmail filter 'never spam' advised).
10. DONE Dec 15: /ponds/6/ story pages (overview, eras, species) drawn on request by functions/ponds/[[path]].js + lib/ponds-pages.js from live/pond6-story.json (written each publish by tools/pond-story.js); /ponds/sitemap.xml lists them. On a restart: Pond 7 gets /ponds/7/ automatically; keep or delete pond6-story.json (R2 + repo) to archive or remove Pond 6's pages; update the home-page 'Story' links (ponds/6/). Idea: era names for 'Cells running X' without an arrow read 'a new metabolism' — could be clearer.
11. Update documentation and visitor's guide, new screenshots, new tour video from the PC for smoother motion.
12. Later: sponsor page, art exhibit mode, prints, curated on-PC clips, history-save cleanup on the PC.

## 1. History view (the design in "How Pond 6 changed (preview 2)")
- Population chart with eras shaded; tap a band to jump to that era.
- Eras listed newest first; any list over the years runs newest first.
- Era card: plain lead line with exact date (year, day), main species chips with share, ▶ Watch a typical day, More detail.
- More detail: how it began / ended (dated, short, "more" for full chemistry), new and extinct species, moments, ledger & events.
- Scientific-style species names (genus = way of life, species = rarest trait), assigned once and saved by the engine, used everywhere.
- Species card: name, one-line description, years, peak share, lifespan bar, how it lives, how it died out, all traits behind a toggle.
- No "who lived when" lanes.
- History button replaces Moments (moments, eras, ledger and events live inside); small "Now: era · year" line on the pond screen.

## 2. Family tree rework (a tab in History)
- One branch per species with the new names; extinct species kept, greyed and marked †.
- Time axis with eras shaded; tap a branch for its species card.

## 3. Replays
- "Watch a typical day" per era: future eras record their own clip; past eras use the closest saved moment, labelled as such.
- On-screen info while playing: live gauges (colonies, hydrogen, oxygen) and short notes.
- Die-off replays: circle or flash colonies as they die (and mark new ones in recoveries).
- Population booms recorded as moments, like die-offs (pond or one species at least doubles in a pond day).

## 4. Home page and search
- Home page at /, pond app moves to /watch (old links keep working).
- Opening: "Primordial Pond: an open-ended evolution simulation", live image, Watch Pond 6 / Run your own pond.
- "Pond 6 now" from live data; How it works (from the visitor's guide); Run your own pond.
- "Keeping your pond going": which browser, which files save where (latest.evo, previous.evo, history-*.evo, moments folder), how to resume, keep the computer awake, back up or move by copying the folder. Add a "Download a backup" button for Safari/Firefox/phones, and a one-time reminder after starting a pond.
- Search basics: titles and descriptions, share image, sitemap, robots, Google Search Console and Bing (user signs in), Cloudflare Web Analytics.
- Later: auto-generated /history, /species/…, /era/…, /moment/… pages.

## 5. Contact, sponsors, exhibit (later)
- Contact page using Cloudflare Email Routing (e.g. hello@primordialpond.com).
- Sponsors: small, basic credit or link on the home page and guide; never over the pond.
- Art exhibit: exhibit mode (full screen, no buttons, slow camera, captions), signed print editions of family trees and timelines, commissioned ponds; artist statement and image page.

## 6. Housekeeping
- Backlog: moment replay doesn't move on the user's Windows work PC ("Methane makers evolve" moment; video 20261215_191620.MOV); works on iPhone and in testing. Investigate later (slow machine / clip load / browser). Also make replay end clearer (dim + "Replay finished — paused here").
- Vents (user chose looks-only): when a vent dies, its mound darkens and slowly settles into rubble on screen — no change to the pond floor; the readings panel lists every vent on screen, including inactive ones ("Vent 1 · inactive since year 188"), and switches between them (step through or show the nearest two).
- Cloudflare: turn on "Always Use HTTPS" (user's dashboard). New domain may be blocked by work-network filters until categorised.
- Many-celled colonies: draw the cell cluster at the same overall size as any colony with the same amount of life, cells packed like one body; explain "dot size = how much life the colony holds" in the tour and colony panel.
- Big numbers read naturally: "21.4 trillion" instead of "21444.4 billion" (virus count and similar).
- History-save cleanup on the PC (keep recent copies plus one a day).
- Expose curated "on PC" moment clips (firsts, takeovers, big die-offs; about 300 clips).
- If the main watch page ever moves to a new pond: clean up the snapshot and pointer, moments and clips, History/era/species pages, and docs that mention Pond 6.

## Done Dec 13 (live)
Full tour of the site, close buttons stay visible, cell-view Close on phones, "✕ End ancestry", ledger panel fix, no documentation link for visitors, small shares shown as 0.4% / <0.01%, daily history rows in the engine.

## Ideas (Dec 15, not scheduled — think through before building)
- **Share an organism.** Step 1 (no server): "Share this organism" in the colony panel downloads a small file (genome, species name, traits, family line, pond and year) plus a picture card; "Open an organism" shows its cell, proteins and traits. Step 2: public gallery (Cloudflare Worker + R2/D1), page per organism, optional nickname credit; traits recomputed from the DNA so abilities can't be faked. Step 3: "Nobody has shared this kind before — share it?" prompt, checked against a published list of known kinds. Optional later: release a shared organism into your own pond (opt-in, recorded in that pond's history).
- **Hosting ponds.** A: "Publish my pond" — their computer runs it, saves go to our storage, they get a watch link and story pages; pennies per month in storage, so $1–2/month or a small yearly fee. B: fully hosted on a rented server (~$40–60/month runs ~6–10 ponds, ~$10/pond/month); needs accounts, billing, support. Payments: a merchant-of-record service (Lemon Squeezy/Paddle) or Stripe; check tax side. Start with A only if people are running their own ponds.
- **Arena pond (game idea).** People enter organisms they evolved into a shared pond and see how they compete and keep evolving. Run in seasons: entries close, every entry starts with the same small founding group, the arena runs for a set number of pond years, results published with replays and story pages (deterministic, so anyone can re-run and check). Several arenas with fixed, published conditions (vent-dark, sunlit shallows, oxygen-rich…) so people choose where their organism has a chance. Score by the share of the arena held by each entry's descendants after N years, plus "longest survivor" and "most new species descended from it". Entries carry the pond seed and fingerprint they came from; hand-made genomes possible, so either an open class or verification by provenance. Needs: organism file format (sharing step 1), an engine call to seed colonies from a genome, a headless runner (node, like publish-live), somewhere to run it (not the Pond 6 PC while it runs at Max).

## Real storms — engine v3.2 plan (Dec 16; for new ponds only, Pond 6 keeps v3.1)
Today storms are physical only in the water (stronger currents, mud stirred up); the sky effects (cloud, rain, lightning, hidden sun) are looks-only (live Dec 16).
Goal: make the weather real, with every atom and joule still on the ledger. Build in this order, each step testable on its own:
1. **Clouds dim the sun.** Multiply sunlight by (1 − 0.7 × storm) in `sunAt` (storm from `stormAt`, already seeded and deterministic). Light-catchers and oxygen-makers get less energy; the water is darker for real. Also add ordinary overcast days (a smooth seeded cloud factor, 0–40% dimming).
2. **Lightning makes nitrate.** During storms, convert air N₂ + O₂ (or N₂ + CO₂ before oxygen) into nitrate delivered with the rain: N moves from the air reservoir into surface-water NO₃; O and energy balanced on the ledger. Size it so a storm adds a small, noticeable pulse (early-Earth lightning was a real source of fixed nitrogen). Logged as a moment: "Lightning storm adds nitrate to the pond".
3. **Rain from the air.** Rain carries air gases into the surface layer at equilibrium with the air (CO₂, O₂ once there is any, N₂): a bigger air→water flux at the top row during storms. Rain is slightly cooler (air temperature) and slightly fresher: dilute the top row by mixing in rain water at air equilibrium; the same volume leaves by overflow at the beach (carrying its dissolved load out of the pond, counted as leaving).
4. **Runoff from land.** Rain washes in phosphate, iron and fine mud from a new "land" reservoir (topped up slowly by weathering of the crust), entering at the beach side; the mud adds to water cloudiness (POM/minerals already shade light).
5. **Faster gas exchange.** Wind raises the air–water exchange rate at the surface during storms (piston velocity × (1 + 3 × storm)).
6. **Sky drawing** reads the same storm/cloud values, so what you see matches what the cells feel (replace the looks-only overlay).
Checks before release: element and energy ledger balanced over a whole storm; determinism (same seed → same fingerprint, two runs); speed cost measured (expect <2%: one extra pass over the top row and the beach column during storms); a test pond from the same seed on v3.1 vs v3.2 to show the difference (light-catchers dip in storms, nitrate pulses after lightning).
Docs to update: visitor's guide (weather), documentation (environment table, ledger, honest scorecard), teacher's guide (a storm makes a natural experiment), tour text.
Release: as v3.2 alongside v3.1 (keep all versions); new ponds default to v3.2; Pond 6 continues on v3.1 until the user decides to start a new official pond.
- Dec 16: sandbox set up at /sandbox/ (engine v3.2, own browser storage and file names: sandbox-latest.evo etc., no live pond, noindex). Step 1 done there: clouds dim the sun (storm up to 70%, overcast days up to 40%), the sky reads the engine's own values, a sandbox-only "Storm now" button (saved with the pond). Checked: ledger balanced, same seed gives the same fingerprint, save/reload mid-storm matches an unbroken run, no speed cost outside storms. Older saves loaded into v3.2 are upgraded and logged ("Upgraded to v3.2: real weather…"). Next: step 2 (lightning nitrate, rain gases).
- Dec 17: v3.2 step 2 done in the sandbox: lightning fixes N2 into nitrate during storms (about 150-160 mmol a storm, washed into the surface row; oxygen route once O2 is in the air, water-splitting route before), with its energy counted in ledger.boltIn; storms mix gases into the water up to 4x faster. Checked: ledger balanced (drift ~1e-8), same fingerprint twice, about 2-4% slower outside storms. Sound built but parked (button hidden). Plan: everything stays in the sandbox for one big update later.
- Dec 17: v3.2 step 3 done in the sandbox: storm runoff washes phosphate (~0.5 mmol), iron (~5 mmol) and fine rusty mud (~1 mmol) a storm into the water at both banks, taken from the crust account; rain (10 mm/h at full strength) dilutes the top layer (pushed-out solutes go to the open-water account) and cools it toward air temperature minus 3 °C (counted in surfOut). One log line after each storm sums lightning nitrate and runoff. Checked on a Pond 6 copy: ledger balanced, same fingerprint twice, save/reload mid-storm matches, no speed cost outside storms, about 3% during. Top water about 1 °C cooler at the end of a storm than in step 2. Next: step 4.
- Dec 17: sandbox notes done: on sideways phones messages sit at the bottom of the pond, the Now line stops short of the tiles, and a small readings panel (vent output + whole pond) sits on the left rock as on computers. Event diamonds replaced: an event that happened to one colony puts a pulsing ring on that colony that follows it and fades over three pond days (the engine now records the colony id with each "first"); an event in a place (die-off) shows a faint dashed circle. Tapping a ring replays its moment if there is one, otherwise shows the message and opens that colony. Colony panel: new "What it takes in" line splits the picture's inputs into food and energy vs building materials (ammonia, phosphate, nitrogen gas). At the big update: change the visitor's guide sentence about diamonds to rings.
- Dec 17: sideways phones: the readings panel is now one small card on the rock with three tabs — Pond (default), Vent, Here. Holding a finger on the water (the magnifier) switches it to Here and shows that spot; when the magnifier goes, it returns to the last tab chosen (remembered on the device). Computers unchanged.
- Dec 17: the phone readings card now slides down the left bank to the highest spot that is all rock (edges checked), so it never covers water.
- Dec 17: the phone readings card is now centred in the rock of the left bank (middle of the band where it fits, then centred across the rock at that height); messages kept narrower so they do not reach it.
- Dec 17: v3.2 step 4 (side-by-side test) done: a Pond 6 copy run 3 pond days on v3.1 and v3.2 with the same storm (test-only copy of v3.1 that accepts the forced storm). v3.2: sunlight during the storm about a quarter of v3.1 (peak 76 vs 291 W, next day 228 vs 304); nitrate 0 -> 141 mmol and it stays; phosphate pulse to 3.35 mmol (v3.1 0.48) taken up again by life within about a day; iron +2 mmol then drawn down; surface about 2 °C cooler through the next day; the trace O2 in the air (2 mmol) used up by lightning. Colony count is at the 4,000 cap in both, so the effect on numbers will show in a fresh pond. Next: step 5 = a fresh sandbox pond on v3.2 next to the same seed on v3.1 (long run), then docs.
- Dec 17: sandbox "Storm now" button now shows only with ?test in the address (primordialpond.com/sandbox/?test), so the long comparison run is not disturbed by accident.
- Release checklist (big update): remove the Storm now button and its worker command (stormNow) from the production viewer; keep only the engine's stormX save field so sandbox saves still load. Also: the visitor's guide sentence about diamonds -> rings; weather docs (visitor's guide, documentation, teacher's guide, tour).
- Dec 17: phone magnifier fix: it was closing when the finger slid under the readings card (the card took the touch and the page treated it as the pointer leaving the pond). Now the card lets touches through while the magnifier is out, the magnifier ignores that, its centre snaps to the nearest water within 60 px (thin shallows), and the card moves out of the way: elsewhere on the rock if there is room, otherwise beside the lens while you look.
- Dec 17: cell view wording: enzymes now say "a reactive amino acid sits right next to the binding site, where it helps break and create chemical bonds" (was "…so it can do chemistry"); pumps that happen to carry a reactive amino acid say they do not need it (in the engine a pump only needs the membrane helix and the binding site). Sideways phones: the cell-view title stays on one line. Live v3.1 still has the old wording until the big update.
- Dec 17: pump note now says "in this pond" and adds "(a simplification: real pumps usually also spend energy, often by breaking down ATP, to push molecules through)". Sideways phones: cell-view buttons get a solid background so labels do not show through.
- Dec 17: How a gene works: Back always goes to the previous scene (greyed on scene 1); new Replay button restarts the current scene.
- Dec 17: How a gene works fixes: "Copying the DNA" froze at the start (scene lengths were off by one after "The big idea" was added; the slip scene also ran 10 s instead of 13) — fixed. Back is hidden on scene 1. Amino-acid names under "Read in threes" shrink to fit and drop a line if they still touch.
- Dec 17: Building the protein: on short screens the messenger line moves up so the "codon → amino acid" line under the ribosome is not cut off.
- Dec 17: gene animation wording: a codon "stands for" one of 20 amino acids (was "picks one", which sounded random, and "means one").
- Dec 17: A copying slip: the wrong letter now lands in the copy that reads like the gene (copy 2), with the changed codon boxed and copies labelled, so the codon change in the text is visible in the DNA; caption says it is a made-up example on the gene's real letters (scene 6 is the real history). DNA shrinks only on short screens. Fixed: the scene tabs had disappeared (a comment cut off code in the Back change this morning).
- Dec 17: Building the protein: the fold now explains why it folds (water clings to itself and to water-loving/charged amino acids, pushing the oily ones together; opposite charges attract; many small attractions hold the shape). Fold animates over 2.6 s and the text stays about 5 s; the scene is 5 s longer.
- Dec 17: gene animation "Simplified:" note now also says the engine does not compute the 3D fold; it judges proteins from sequence patterns, and the fold shown is a picture of the real idea.
- Dec 17 (to look at later): sometimes, reopening a pond from its last save leaves a dark screen with "Waiting for news…" and nothing draws (desktop browser; the user saw it in the sandbox while checking wording). Next time: note the address, whether the date/time in the header moves, and the console (F12) errors. Possibly related to the Pond 6 drawing freeze seen Dec 16.
- Dec 17: How a gene works scene 4 renamed "Growing and dividing": a 5.5 s opening shows a cell taking in food and growing, copying its DNA loop, and pinching in two (the pond splits a cell when it has grown to twice its starting size), then zooms into the DNA copying. Scene is 15.5 s.
- Dec 17: cut-over plan written: docs/cutover-v3.2.md (Pond 6 archived with a Past ponds page and archive card, Pond 7 on v3.2, rehearsal at /preview/, 9-step switch, rollback).
