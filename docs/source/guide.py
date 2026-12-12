# Primordial Pond — Visitor's Guide: the public, viewer-focused PDF. The full technical documentation stays in build.py.
import re, datetime
src = open('/home/claude/doc/build.py').read()
exec(src[:src.index('H = f"""')])          # shared styles, cover art and diagrams (CSS, SVG_*, SITE)
today = datetime.date.today().strftime('%B %-d, %Y')
S = SITE.split('//')[1]
H = f"""<!DOCTYPE html><html><head><meta charset='utf-8'><title>Primordial Pond — Visitor’s Guide</title><style>{CSS}</style></head><body>
<section class='cover'>{SVG_COVER}
<div class='inner'><div class='tag'>Visitor’s guide</div><h1>Primordial Pond</h1>
<div class='sub'>A pond on the early Earth, a hot vent at the bottom, and life that evolves on its own from a single simple cell. Watch it, explore it — or start your own.</div></div>
<div class='foot'><div><b>Michael Day</b><br>developed with Claude (Anthropic) as co-developer</div><div style='text-align:right'>{today}<br>{S}</div></div>
</section>

<section>
<div class='kicker'>Welcome</div><h1>What this is</h1>
<p class='lede'>Primordial Pond is a slice of an early-Earth pond, about the size of a garden pond, simulated in your web browser. Nothing about the life in it is scripted. Cells carry real-style DNA; their proteins do whatever their chemistry allows; they mutate, compete, eat each other, share genes, catch viruses — and over simulated years, new ways of living appear that nobody designed.</p>
<div class='stats'><div class='stat'><div class='n'>8 × 2.4 m</div><div class='l'>pond slice</div></div><div class='stat'><div class='n'>1 cell</div><div class='l'>to start</div></div><div class='stat'><div class='n'>0</div><div class='l'>scripted outcomes</div></div><div class='stat'><div class='n'>7</div><div class='l'>elements tracked</div></div><div class='stat'><div class='n'>Free</div><div class='l'>in your browser</div></div></div>
<figure style='width:86%;margin-left:auto;margin-right:auto'><img class='shot' src='img/p6-desktop.jpg'><figcaption><b>The official world, Pond 6, at year 64</b> — about 4,000 colonies of thousands of strains, all descended from one ancestor. It runs day and night on the creator’s PC; you watch a copy.</figcaption></figure>
<h2>Three ways to enjoy it</h2>
<ul><li><b>Watch the live pond</b> at <code>{SITE}/?watch</code>. You get the newest snapshot of the official world (updated every 30 minutes) and your browser plays it forward from there.</li>
<li><b>Explore any organism</b>: tap a colony to see what it eats and makes, open its cell to see the proteins inside, and step back through the mutations that made it.</li>
<li><b>Start your own pond</b> at <code>{SITE}</code>: a brand-new world, running in your browser, saved on your own computer if you like (chapter 4).</li></ul>
</section>

<section class='chapter'>
<div class='kicker'>Chapter 1</div><h1>Reading the pond</h1>
<p class='lede'>The picture is a cross-section, like looking through the glass side of an aquarium.</p>
<div class='two'><div>
<ul><li><b>The water</b>: sunlit at the top, dark at the bottom. Night falls and seasons turn. A shallow shelf on the left, a deep basin, a beach on the right.</li>
<li><b>The vent</b>: the glowing spot in the basin. Hot water rich in hydrogen, sulfide and iron seeps out — food for the first life, just as scientists think it was on Earth. Vents surge, fade and new ones open; a gentle background of venting never stops.</li>
<li><b>The mud</b>: alive too — dead matter settles, rots and slowly releases gas and nutrients back into the water.</li>
<li><b>Dots</b> are colonies of single cells (or, later, many-celled bodies), coloured by strain: close relatives share similar colours.</li>
<li><b>The header</b> shows the world’s date and time, when it was started and when the snapshot was last updated.</li>
<li><b>The news strip</b> shows the latest event; <b>diamonds</b> mark where recent moments happened — gold for a first, red for a die-off.</li>
<li><b>The tiles</b> count colonies, strains, oxygen in the air and viruses.</li></ul>
<p><b>New here?</b> Press <b>Tour</b> at the bottom for a one-minute walk-through.</p>
</div><figure style='flex:0.62'><img class='shot' src='img/p6-phone.jpg' style='max-height:4.6in;width:auto;max-width:100%'><figcaption><b>On a phone</b>: the pond is wider than the screen — drag the strip at the top to pan, or turn the phone sideways.</figcaption></figure></div>
<h2>Speed</h2>
<p>The buttons at the bottom set how fast simulated time runs: from <b>1 min/s</b> (one simulated minute per real second — watch individual colonies drift and swim) up to <b>Max</b> (as fast as your device can go). Life’s big changes take simulated weeks and years, so the faster speeds are where evolution happens.</p>
</section>

<section class='chapter'>
<div class='kicker'>Chapter 2</div><h1>Exploring life</h1>
<div class='two'><div>
<p><b>Tap any colony</b> to open its panel: its strain, how many mutations separate it from the first ancestor, what it measurably takes in and gives off, its age, where it lives, its best temperature, how viruses can get in, and a bar for everything its proteins can do. The <b>How it works</b> diagram animates the molecules going in and out.</p>
<p>Use ◀ ▶ (or the arrow keys) to step through colonies, <b>Show follow cam</b> to keep it in view, and <b>Show relatives</b> to light up its kin.</p>
<p><b>Is that an eye?</b> Only if the panel says <i>eyespot</i>: a light-sensing protein with pigment beside it — the first step toward an eye, and it evolved on its own. The one shown here senses light but has no tail or nerves to act on it yet. Evolution often builds a part before anything uses it.</p>
</div><figure style='flex:0.58'><img class='shot' src='img/p6-colony.jpg'><figcaption><b>A colony panel.</b> “zz” means a virus is asleep in its DNA.</figcaption></figure></div>
<h2>The cell view</h2>
<p>Press <b>Open cell view</b> for a full-screen cutaway of one cell. Only parts the colony really has are drawn: pumps and sensors in the membrane, enzymes inside, the DNA as a figure-eight loop with one arc per gene. Molecules move in and out at the colony’s measured rates. Drag to turn the cell; <b>tap a part or a gene</b> to see the protein behind it — its chain of amino acids, coloured by what each stretch does; <b>tap a molecule</b> to name it and see what it is doing.</p>
<div class='two'><figure><img class='shot' src='img/p6-cell-protein.jpg'><figcaption>A tapped enzyme and its protein.</figcaption></figure><figure><img class='shot' src='img/p6-cell-molecule.jpg'><figcaption>A tapped molecule: carbon dioxide docking on an enzyme.</figcaption></figure></div>

<div class='two'><figure><img class='shot' src='img/p6-body.jpg'><figcaption><b>Body view</b> of a 32-cell colony: every cell has the same DNA, but its place in the body decides which genes are on.</figcaption></figure>
<figure><img class='shot' src='img/p6-ancestry.jpg'><figcaption><b>Ancestry</b>: drag back through the changes that made this strain; the cell redraws as it was.</figcaption></figure></div>
<h2>Many-celled life and ancestry</h2>
<p>When daughter cells stay stuck together, a colony becomes a <b>body</b>. Opening one shows its cells coloured by region — front, middle, back, surface and core — and you can tap into any region’s cells. Under the cell view, <b>Ancestry</b> steps back through every gain and loss on the way from the first ancestor to this organism.</p>
<h2>Life forms and the fossil record</h2>
<div class='two'><div>
<p><b>Life forms</b> groups colonies by what they can do — “hydrogen eater”, “light-catching mat-former” — with how many are alive, their peak, and <b>How did it evolve?</b></p>
<p>The <b>Fossil record</b> tab keeps every form that has died out, with its genes, so you can still open its cell and trace its history, and a note on <i>what was happening when it died out</i>. Rare one-off experiments are kept too, marked <i>rare</i>.</p>
<p><b>Family tree</b> draws the living tree of strains; <b>Rewind</b> steps back through the last few simulated hours.</p>
</div><figure style='flex:0.8'><img class='shot' src='img/p6-fossils.jpg'><figcaption>The fossil record.</figcaption></figure></div>
<h2>Moments — and why they happened</h2>
<div class='two'><div>
<p>The pond records its big moments by itself: a new metabolism, a takeover, a mass die-off, a volcanic eruption. <b>Moments</b> lists them; the newest can be replayed from about half a day before.</p>
<p>Tap <b>What was happening</b> under any moment for an explanation built from the pond’s own measurements: who bloomed, what ran out, who used it up, whether the vents kept up, and what the dead died of. For example: <i>“A vent surge had ended 30 hours earlier… all colonies together were using 99% of what the vents supplied, so colonies away from the vents went hungry. 613 colonies died, mostly from starvation.”</i></p>
</div><figure style='flex:0.62'><img class='shot' src='img/p6-moments.jpg'><figcaption>Moments, with an explanation opened.</figcaption></figure></div>
</section>

<section class='chapter'>
<div class='kicker'>Chapter 3</div><h1>How it works — the cool parts</h1>
<p class='lede'>Most “evolution games” give creatures a menu of abilities. Here there is no menu: abilities come out of chemistry and genetics, the way they do in real cells.</p>
<h2>Real DNA, real genetic code</h2>
<p>Each cell has a genome made of the four DNA letters. Genes start at a promoter and are read with the real genetic code, three letters to an amino acid, into proteins. Mutations change letters, delete or duplicate stretches, and copy whole genes — the raw material evolution works with on Earth.</p>
<figure>{SVG_DNA}<figcaption>From DNA to protein to ability.</figcaption></figure>
<h2>Proteins do what their chemistry allows</h2>
<p>A protein’s job isn’t assigned — it emerges from its amino acids. Each has real properties (how oily it is, its charge, size, rings). Stretches that fit a molecule’s shape bind it; an oily stretch anchors the protein in the membrane; a reactive amino acid next to a binding site makes it an enzyme. So a membrane protein that holds phosphate becomes a phosphate pump; one that holds CO<sub>2</sub> and hydrogen next to a reactive spot becomes a carbon-fixing enzyme. Swimming tails, sticky surfaces, gene switches, sensors, nerve cells — all come from protein shapes, all evolvable, none handed out.</p>
<h2>Every atom and joule is counted</h2>
<p>The pond has a strict ledger: carbon, hydrogen, oxygen, nitrogen, phosphorus, sulfur, iron and energy are tracked everywhere — water, mud, air, crust and inside every cell. Reactions only run when they release energy (real thermodynamics), and a cell can only grow from what it actually took out of the water. Nothing appears from nowhere, so when food runs out, it really has run out.</p>
<figure style='width:82%;margin-left:auto;margin-right:auto'>{SVG_CYCLES}<figcaption>The pond’s chemistry: what the vent supplies, what life does with it.</figcaption></figure>
<h2>Things that have evolved on their own</h2>
<ul><li><b>Eating the vent:</b> hydrogen eaters that build sugar from CO<sub>2</sub>, methane makers, fermenters.</li>
<li><b>Light:</b> pigments that catch sunlight; in earlier ponds, water-splitting photosynthesis that put oxygen into the air.</li>
<li><b>Predators, scavengers and virus wars:</b> cells that eat cells; viruses that slip in through a pump, sleep in the DNA, and wake under stress; immunity that remembers them.</li>
<li><b>Gene sharing:</b> cells picking up DNA from the dead, or passing it to neighbours.</li>
<li><b>Bodies, nerves and eyespots:</b> stuck-together colonies with regions, nerve cells that <b>learn</b> from reward, and light sensors that can tell which way the light comes from.</li></ul>
<h2>Same seed, same world</h2>
<p>The simulation is exactly repeatable: the same starting number (the <i>seed</i>) on the same version always grows the same world, on any computer. That is why you can watch the live pond: your browser plays the PC’s snapshot forward and gets exactly what the PC got. Each save carries a <i>fingerprint</i> of the whole world, so this is checked, not hoped.</p>
<h2>How close to real life?</h2>
<p>Closer than most simulations, but still a model. Cells are tracked as colonies rather than one by one; the water is a grid of patches; time runs millions of times faster than on Earth; and the pond is tiny compared with an ocean. The chemistry, energy accounting and genetics are where it is most faithful. The full documentation has an honest scorecard.</p>
</section>

<section class='chapter'>
<div class='kicker'>Chapter 4</div><h1>Start your own pond</h1>
<p class='lede'>Your own world runs entirely in your browser. Nothing is uploaded; it’s yours.</p>
<h2>Starting</h2>
<ol><li>Open <code>{SITE}</code> on a computer (a phone works, but is slower and stops when the screen sleeps).</li>
<li>Choose <b>Start a new world</b>. You can type a seed number — the same seed always grows the same world, so you can compare with a friend — or keep the one offered. Click again to confirm.</li>
<li>On Chrome or Edge on a computer you’ll be offered a <b>saves folder</b>: make or pick a folder (for example <code>Documents\\My pond</code>) and choose <b>Allow</b> (“on every visit” lets it resume by itself next time). Other browsers save inside the browser instead.</li>
<li>Press <b>Max</b> and leave the tab open. Life is seeded at the vent on the first day; give it time.</li></ol>
<h2>Saving and coming back</h2>
<ul><li>The world saves every 5 minutes — to your folder (<code>latest.evo</code>, plus older <code>history-</code> copies) or to the browser. <b>Save now</b> saves straight away; the dot beside it shows when it last saved.</li>
<li>Next time, the start screen offers <b>Resume from saves folder</b> or <b>Resume save in this browser</b>.</li>
<li><b>Open a save file…</b> loads any <code>.evo</code> file — an older history copy, or a world a friend sent you.</li>
<li>Your world’s <b>moments</b> are saved too, in a <code>moments</code> folder beside the saves, so you can replay them later.</li>
<li>Browser storage can be cleared by the browser (for example when clearing site data), so a folder is the safer choice for a long run.</li></ul>
<h2>Keeping it running</h2>
<ul><li>The world only runs while its tab is open and the computer is awake. Set the computer not to sleep for a long run, and pin the tab so it isn’t closed by accident (the page asks before closing).</li>
<li>Speed depends on your computer: it uses several CPU cores when it can (the header shows how many). A world with thousands of colonies runs slower than a young one.</li>
<li>Expect a quiet start: the first cells cling to the vent; within simulated days they spread and the first die-offs and new metabolisms appear; big changes — new ways of living, bodies, eyespots — take simulated years, which at Max is hours to days of real time.</li></ul>
<div class='callout'><b>Tip:</b> to run more than one world, open the site with <code>?pond=</code> and a name, for example <code>{SITE}/?pond=mine</code> — each name keeps its own saves, moments and speed.</div>
</section>

<section class='chapter'>
<div class='kicker'>Chapter 5</div><h1>Questions</h1>
<p><b>Why does nothing move at the slowest speed?</b> At 1 min/s a simulated minute passes each second; colonies drift a few centimetres, so look closely — swimmers move most.</p>
<p><b>Is the live pond really live?</b> It is a copy, refreshed from the creator’s PC every 30 minutes. If you leave the page open and the real pond gets more than an hour ahead, a <b>catch up</b> button appears.</p>
<p><b>Can I change the live pond?</b> No — anything you do while watching happens only in your copy. Start your own pond to experiment.</p>
<p><b>Why did everything die?</b> Open the moment and tap <b>What was happening</b>. Usually a boom used up the vent’s supply, or a vent surge ended. Sometimes almost everything dies — and the survivors are often the most interesting.</p>
<p><b>Does it work offline?</b> Once the page has loaded, your own pond runs without the internet.</p>
<p><b>Where can I read everything?</b> The full technical documentation, linked from the site, describes every ability, reaction, rule and version.</p>
<h2>Credits and licence</h2>
<p>Primordial Pond is created by <b>Michael Day</b>, developed with Claude (Anthropic) as co-developer. © 2026 Michael Day. All rights reserved. The site is published so that people can watch the pond, explore it and run their own ponds on it; the code, engine and documents may not be copied, modified or republished without written permission from Michael Day (ask by opening an issue on the GitHub repository).</p>
<p class='small'>Site: {SITE} · Visitor’s guide, {today}.</p>
</section>
</body></html>"""
open('/home/claude/doc/guide.html', 'w').write(H)
print('ok', len(H))
