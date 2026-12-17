# Cut-over plan: sandbox (engine v3.2) → the live site, Pond 6 → archive, Pond 7 begins

Written Dec 17, 2026. Status (Dec 17, 11 am): everything prepared and on the preview address; the switch is tonight. Pond 6 died out around year 216 (iron-rich vent, see TODO-next.md), so the archive tells that story.

## The idea in one paragraph
Pond 6 (engine v3.1, Year 213 on Dec 17) is stopped at a planned moment and kept as an archive: its final save, its seed, its last day, its full story pages and a way to open it again. A new official pond, Pond 7, starts on engine v3.2 (real weather plus everything built in the sandbox). Nothing from Pond 6 is deleted. The switch is done in one sitting, after the whole new site has been checked at the preview address.

## Already in place (we reuse it)
- `/ponds/6/` story pages (overview, eras, species) are drawn from `live/pond6-story.json`. If that file is kept, the pages stay as an archive; Pond 7 gets `/ponds/7/` automatically.
- Earlier ponds' final saves are still kept: `live/pond2.evo` … `live/pond5.evo` with their `.json` cards (seed, year, colonies).
- The app can already open any save read-only: `?load=<address of an .evo file>`.
- The old engine can stay available: all versions are kept (v1, v2.x … and `dev/v3.1` source).

## Decisions for Michael (before we start)
1. **New pond or continue Pond 6?** Recommended: new Pond 7 on v3.2, with Pond 6 archived. (Pond 6 *could* be upgraded to v3.2 and keep going, but then its first 213 years and the rest would follow different rules, which is harder to explain.)
2. **Pond 7's seed.** Earlier ponds used a date (Pond 6: 20261217). Suggest the start date, or any number you like.
3. **When.** Any evening when the PC "tiny" is free for about an hour of checks. The switch itself takes about 15 minutes.
4. **Long comparison first?** Optional: run the same seed on v3.1 and v3.2 side by side for a few days before the switch. Not required to go ahead.

## Phase 1: prepare (nothing visible on the live site)
Engine and app
- [ ] Main-site build of v3.2 (a new build script, like deploy32.sh but from `evo/v32`): the watch page, `LIVE_POND = 'pond7'`, subtitle "v3.2 · real weather…".
- [ ] Remove the sandbox-only parts from the main build: the Storm now button **and** its worker command (`stormNow`); keep the engine's `stormX` save field so sandbox saves still open. The sound code stays switched off.
- [ ] `/v3.1/` page (read-only capable) so Pond 6 and older v3.1 saves can always be opened on the engine they ran on.
- [ ] Fix or understand the "dark screen when resuming from a save" seen in the sandbox (Dec 17). This matters more now: the official pond's tab resumes by itself after any restart.
- [ ] Optional: a small watchdog in the pinned tab that reloads it if drawing stops for a long time (only if the Pond 6 freeze from Dec 16 comes back).

Archive
- [ ] **A "Past ponds" page at `/ponds/`** listing every official pond: name, engine version, seed, dates it ran, how far it got (years, colonies, strains, species), top species, and links. Pond 6 links to its story pages; Ponds 2–5 show their cards and final save.
- [ ] **Pond 6's archive card** (top of `/ponds/6/`): "This pond ended on <date> at Year 213", seed, engine v3.1, hardware, run time, and three buttons:
  - *Open its final day* → opens the final save read-only on the v3.1 engine.
  - *Download the final save* (.evo).
  - *Recreate it*: "Start a new world on v3.1 with seed 20261217 and it grows the same pond." (Check first: replay the seed for a pond year or two and compare fingerprints with Pond 6's early saves, so this claim is tested, not assumed. Re-growing all 213 years would take about 140 hours on the N100.)
- [ ] Freeze Pond 6's story file and moments/clips (no more publishes to them).

Website and docs
- [ ] Home page: "The live pond" now Pond 7; "Story" links → `ponds/7/`; add "Past ponds" link; one short notice for the first weeks: "Pond 6 ended at Year 213 — read its story. Pond 7 began on <date> with real weather."
- [ ] Visitor's guide: weather (clouds, storms dim the sun, lightning makes nitrate, runoff and rain), event rings instead of diamonds, phone layout (readings card with Pond / Vent / Here), How a gene works.
- [ ] Documentation PDF: engine v3.2 (weather rules and numbers, the ledger's new lightning term, runoff and rain accounting), honest scorecard updated, what is simplified.
- [ ] Teacher's guide: a storm as a natural experiment (sunlight, nitrate, phosphate before/after), How a gene works for each grade band, a short "Where the pond simplifies" list.
- [ ] Tour text: mention weather and the gene animation.

PC (tiny)
- [ ] `tools/publish-local.ps1`: pond name, slug and saves folder for Pond 7 (`saves-pond7`), so switching ponds is a three-line change.
- [ ] Create `Documents\evolution-sim\saves-pond7` (new, empty).

## Phase 2: rehearsal at the preview address
- [ ] Put the whole new site at `primordialpond.com/preview/` (home, watch on v3.2, Past ponds, Pond 6 archive card, new docs).
- [ ] Start a throw-away "Pond 7 test" on a laptop from the chosen seed, publish it once under a test name, and check: watching, story pages, the archive buttons, phones held sideways, desktop.
- [ ] Michael reviews and approves. Nothing goes live before this.

## Phase 3: the switch (one sitting, about 15 minutes, in this order)
1. Let a scheduled publish finish (:07 or :37), then **Save now** in the Pond 6 tab and **Download a backup**.
2. **Pause the scheduled publish task** in Windows Task Scheduler, so nothing publishes halfway.
3. Copy the whole `saves-pond6` folder to an archive zip (kept on the PC and uploaded to Cloudflare R2 under `archive/pond6/`).
4. Run one last Pond 6 publish by hand, marking it ended (date, final year). Pond 6's pages become the archive.
5. Close the Pond 6 tab. (Never reopen `?pond=6` after this; the archive is read-only.)
6. Push the approved site: the watch page now shows Pond 7, the home page, Past ponds, docs.
7. In the pinned tab on tiny, open the Pond 7 address, choose the new `saves-pond7` folder, start the world with the chosen seed, speed Max.
8. Switch `publish-local.ps1` to Pond 7, run it once by hand, and check `/watch/`, the home page numbers, and `/ponds/7/`.
9. **Turn the scheduled task back on.**

## Rollback (if Pond 7 misbehaves in its first day)
- The watch page can point back to Pond 6's final save in one line; v3.1 is kept.
- Pond 6 can even be resumed on v3.1 from its final save, since nothing was deleted.
- Pond 7 can be restarted from its seed at any time (it is deterministic).

## Speed
v3.2 runs about 2–4% slower than v3.1 outside storms and about 3% slower during storms. On the N100 that is roughly 1.5 pond years an hour, as now.

## After the switch
- Watch the first 24 hours (the publisher already checks the element and energy ledger every run).
- The sandbox stays for the next round of experiments (it can move to v3.3 later).
- Ideas parked: sound (off), DNA compare with closest relative, era wording.

## Tonight's switch (what actually happens)
Prepared: `/home/claude/build-main32.sh live` builds and pushes the whole v3.2 site (watch, home, /v3.1/, /ponds/ function, docs, sitemap, publish-local.ps1 set to Pond 7, publish-live.js reading Pond 6 with v3.1). `Documents\evolution-sim\saves-pond7` already exists on tiny (with a README).
On tiny (Michael), about 10 minutes:
1. In Task Scheduler, right-click the Primordial Pond publish task → **Disable**.
2. Close the Pond 6 tab (it is an empty pond now; its saves folder stays as the archive — don't delete it).
3. Tell Claude "go": Claude pushes the live build (about 2 minutes for Cloudflare and GitHub Pages).
4. Open **https://mikewday.github.io/evolution-sim/watch/?pond=7** in a new tab and pin it.
5. **Folder…** → choose `Documents\evolution-sim\saves-pond7` → Allow (choose "Allow on every visit" if offered).
6. **Start a new world**, seed **20261217**, start. Set **Speed: Max**.
7. Wait one save (5 minutes), then Task Scheduler → the publish task → **Enable**, then **Run**.
8. Claude checks the watch page, home page, /ponds/, /ponds/6/ and /ponds/7/.
