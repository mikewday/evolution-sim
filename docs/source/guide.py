# Primordial Pond — Visitor's Guide: the public, viewer-focused PDF. The full technical documentation stays in build.py.
import re, datetime
src = open('/home/claude/doc/build.py').read()
exec(src[:src.index('H = f"""')])          # shared styles, cover art and diagrams (CSS, SVG_*, SITE)
SVG_DNA3 = SVG_DNA[:SVG_DNA.index("<line x1='200' y1='168'")].replace("≥ 8 amino acids to count; its make-up also", "at least 8 amino acids to count; its make-up").replace("sets the cell’s best temperature", "also sets the cell’s best temperature") + """<line x1='200' y1='168' x2='200' y2='196' stroke='#2a9d8f' stroke-width='1.6' marker-end='url(#a3)'/><text x='208' y='186' fill='#2a9d8f' font-size='9.5'>judge it by its chemistry: what fits it, what is oily, what is reactive</text>
<text x='10' y='212' font-weight='700' fill='#0f3d3a' font-size='11.5'>3  Ability</text>
<rect x='10' y='220' width='700' height='30' rx='5' fill='#eef7f5' stroke='#9cc9c0'/>
<text x='18' y='239' fill='#0f3d3a'>holds CO₂ and hydrogen beside a reactive amino acid → an <tspan font-weight='700'>enzyme</tspan> that builds food · strength = fit × how loud the gene</text>
</svg>"""
today = datetime.date.today().strftime('%B %-d, %Y')
S = SITE.split('//')[1]
H = f"""<!DOCTYPE html><html><head><meta charset='utf-8'><title>Primordial Pond — Visitor’s Guide</title><style>{CSS}</style></head><body>
<section class='cover'>{SVG_COVER}
<div class='inner'><div class='tag'>Visitor’s guide</div><h1>Primordial Pond</h1>
<div class='sub'>A pond on the early Earth, a hot vent at the bottom, and life that evolves on its own from a single simple cell. Watch it, explore it — or start your own.</div></div>
<div class='foot'><div><b>Michael Day</b><br>developed with Claude (Anthropic) as co-developer</div><div style='text-align:right'>Edition 6 · {today}<br>{S}</div></div>
</section>

<section>
<div class='kicker'>Welcome</div><h1>What this is</h1>
<p class='lede'>Primordial Pond is a slice of an early-Earth pond, about the size of a garden pond, simulated in your web browser. Nothing about the life in it is scripted. Cells carry real-style DNA; their proteins do whatever their chemistry allows; they mutate, compete, eat each other, share genes, catch viruses — and over simulated years, new ways of living appear that nobody designed.</p>
<div class='stats'><div class='stat'><div class='n'>8 × 2.4 m</div><div class='l'>pond slice</div></div><div class='stat'><div class='n'>1 cell</div><div class='l'>to start</div></div><div class='stat'><div class='n'>0</div><div class='l'>scripted outcomes</div></div><div class='stat'><div class='n'>7</div><div class='l'>elements tracked</div></div><div class='stat'><div class='n'>Free</div><div class='l'>in your browser</div></div></div>
<figure style='width:46%;margin-left:auto;margin-right:auto'><img class='shot' src='img/cp-pond.jpg'><figcaption><b>Pond 7 in year 35</b>, the classroom pond: 4,000 colonies of thousands of strains, all descended from one ancestor, colored by species.</figcaption></figure>
<h2>Five ways to enjoy it</h2>
<ul><li><b>Watch the live pond</b> at <code>{S}/watch</code> (or press <b>Watch the live pond</b> on the home page, <code>{S}</code>). You get the newest snapshot of the official world (updated every 30 minutes) and your browser plays it forward from there.</li>
<li><b>Explore any organism</b>: tap a colony to see its species and what it eats and makes, open its cell to see the proteins inside, and step back through the mutations that made it.</li>
<li><b>Read the pond’s story</b> at <code>{S}/ponds/8</code>: a page for every era and every species, written automatically from the pond’s own records (chapter 3). Earlier ponds, with their seeds and final saves, are at <code>{S}/ponds</code>.</li>
<li><b>Open the classroom pond</b> at <code>{S}/watch/?classroom</code>: Pond 7 in year 35. It opens at the same moment for everyone, every time.</li>
<li><b>Start your own pond</b> at <code>{S}/watch</code>: a brand-new world, running in your browser, saved on your own computer if you like (chapter 5).</li></ul>
</section>

<section class='chapter'>
<div class='kicker'>Chapter 1</div><h1>Reading the pond</h1>
<p class='lede'>The picture is a cross-section, like looking through the glass side of an aquarium.</p>
<div class='two'><div>
<ul><li><b>The water</b>: sunlit at the top, dark at the bottom. Night falls, seasons turn, and the weather is real: clouds and storms dim the sunlight the cells live on, lightning turns nitrogen from the air into nitrate, and storm rain washes phosphate, iron and mud in from the banks and cools the surface while strong winds churn the whole pond. A shallow shelf on the left, a deep basin, a beach on the right.</li>
<li><b>The vent</b>: the glowing spot in the basin. Hot water rich in hydrogen, sulfide and iron seeps out — food for the first life, just as scientists think it was on Earth. Vents surge, fade and new ones open, each with its own mix; a gentle background of venting never stops. A new vent can change everything: in Pond 6 an iron-rich vent opened in year 210, iron locked away the phosphate cells need, and life died out.</li>
<li><b>The mud</b>: alive too — dead matter settles, rots and slowly releases gas and nutrients back into the water.</li>
<li><b>Dots</b> are colonies of single cells (or, later, many-celled bodies), <b>colored by species</b>. A dot’s size shows how much life it holds. Zoomed in, abilities show as features: green specks for photosynthesis, a purple rim for pigment, a tail for swimming, a red eyespot for sensing, red barbs for a predator. Many-celled colonies are drawn as packed clusters of cells.</li>
<li><b>The header</b> shows the pond’s date, season and number of colonies. Tap the date for more: how many colonies are dormant, strains, the pond’s seed, when it started, the engine version and how fast it is running. The links beside the title go to the home page, the pond’s story, these guides and the teachers’ page.</li>
<li><b>The news strip</b> shows the latest event; the <b>Now</b> line under it names the current era (tap it to open History; it is hidden while a colony’s panel is open); <b>rings</b> mark recent moments: a ring that follows the colony a moment happened to (gold for a first), or a dashed circle on the spot for something that happened in a place (red for a die-off). They fade over three pond days; tap one to replay it.</li>
<li><b>The readings panel</b>, on the rock at the side, shows what the nearest vent is putting out and the whole pond’s chemistry in words (low, normal or high compared with earlier ponds), with arrows for rising and falling. <b>Show numbers</b> switches to exact amounts. Under the pond’s readings, <b>Holding growth back</b> names what is limiting growth for most colonies right now (nitrogen, phosphate, sulfide, stored food or energy), and <b>More ▾</b> opens every other substance: sulfide, ammonia, nitrate, phosphate, nitrogen gas and iron. On a phone held sideways it is a small card on the rock with three tabs — <b>Pond</b>, <b>Vent</b> and <b>Here</b>; press and hold on the water for the magnifier and the card shows that spot.</li>
<li><b>The tiles</b> count colonies and strains (dormant ones included), oxygen in the air and viruses.</li></ul>
<p><b>New here?</b> On your first visit the pond offers a <b>one-minute tour</b>. The <b>full tour</b>, about five minutes, adds DNA, the inside of a cell and the pond’s history. Press <b>Tour</b> at the bottom to see either again. Words with a dotted underline, such as <i>strain</i> or <i>organics</i>, explain themselves when tapped.</p>
</div></div><figure style='width:60%;margin-left:auto;margin-right:auto'><img class='shot' src='img/p7-phone-side.jpg'><figcaption><b>On a phone, turn it sideways</b>: the whole pond fits, with the same buttons as on a computer. Held upright, the page shows a picture, asks you to turn the phone, and has links to read instead. If turning does nothing, switch off the phone’s rotation lock. The pond is easiest to enjoy on a larger screen: a computer or tablet.</figcaption></figure>
<h2>The buttons along the bottom</h2>
<ul><li><b>History</b> — the pond’s story: eras, species, the family tree and the numbers behind it (chapter 3).</li>
<li><b>Life forms</b> — the whole pond in a few sentences, then every living, dormant and extinct species (chapter 2).</li>
<li><b>Speed ▾</b> — how fast simulated time runs: from <b>1 min/s</b> (one simulated minute per real second — watch colonies drift and swim) up to <b>Max</b> (as fast as your device can go). Life’s big changes take simulated weeks and years, so the faster speeds are where evolution happens.</li>
<li><b>Water ▾</b> — recolor the water to show one thing at a time: temperature, light, oxygen, food and more. It also turns the readings panel on or off.</li>
<li><b>Life ▾</b> — the species key and how colonies are colored (below).</li>
<li><b>Rewind</b> steps back through the last few simulated hours; <b>Tour</b> walks you through everything. On a phone, the less-used buttons are under <b>More</b>.</li></ul>
<p>Opening one of these panels closes the others, so the pond stays in view.</p>
<div style='break-inside:avoid'><h2>Species and colors</h2>
<div class='two'><div>
<p>Every species gets a permanent, scientific-style name the moment it appears. The first word says how it lives — <i>Hydrogenovora</i>, a hydrogen eater; <i>Photocystis</i>, a photosynthesizer; <i>Phagovorax</i>, a predator — and the second names its most unusual trait — <i>natans</i>, it swims; <i>colonialis</i>, it forms clusters; <i>immunis</i>, it resists viruses. A name is never reused, even after the species dies out. In new ponds the first word follows what the species was measured living on. In Pond 8, most of the early names came from what its genes allow instead, so a <i>Methanovora</i> there may live on hydrogen; the panel says so when they differ.</p>
<p>The <b>Life</b> menu lists the biggest species with their share of the pond. Tap one to highlight it: everything else fades. You can also color colonies by <b>light use</b> or by <b>family line</b>, and choose a <b>Bright</b>, <b>Soft</b> or <b>Earthy</b> palette. Your choices are remembered.</p>
</div><figure style='flex:0.5'><img class='shot' src='img/cp-lifemenu.jpg'><figcaption>The Life menu: species key, coloring and palette.</figcaption></figure></div></div>
</section>

<section class='chapter'>
<div class='kicker'>Chapter 2</div><h1>Exploring life</h1>
<div class='two'><div>
<p><b>Tap any colony</b> to open its panel: its species and strain, how many mutations separate it from the first ancestor, what it measurably takes in and gives off, its age, where it lives, its best temperature, how viruses can get in, and a bar for everything its proteins can do. The <b>How it works</b> diagram animates the molecules going in and out.</p>
<p>Use ◀ ▶ (or the arrow keys) to step through colonies, and <b>Show relatives</b> to light up its kin. While the panel is open, the magnifier follows the colony around the pond. <b>Share</b> makes a picture card of it (chapter 5). <b>Report</b> makes a PDF record of it: the cell and its parts, its ancestors, and the DNA changes that made it.</p>
<p><b>Is that an eye?</b> Only if the panel says <i>eyespot</i>: a light-sensing protein with pigment beside it — the first step toward an eye, and it evolved on its own. The one shown here also has a tail, so it can steer toward the light. Others sense light with no tail or nerves to act on it yet: evolution often builds a part before anything uses it.</p>
</div><figure style='flex:0.58'><img class='shot' src='img/cp-colony.jpg'><figcaption><b>A colony panel</b> for <i>Hydrogenovora immunis</i> from the classroom pond. “zz” means a virus is asleep in its DNA.</figcaption></figure></div>
<h2>The cell view</h2>
<p>Press <b>Open cell view</b> for a full-screen cutaway of one cell. Only parts the colony really has are drawn: pumps and sensors in the membrane, enzymes inside, the DNA as a figure-eight loop with one arc per gene. Molecules move in and out at the colony’s measured rates. Drag to turn the cell; <b>tap a part or a gene</b> to see the protein behind it — its chain of amino acids, colored by what each stretch does; <b>tap a molecule</b> to name it and see what it is doing.</p>
<h2>The DNA view and How a gene works</h2>
<p>Tap the DNA strip in a colony’s panel, or the DNA loop in the cell view, to open the <b>DNA view</b>: every gene laid out by what it does, with its letters read three at a time and each codon linked to the amino acid it stands for. From any gene, <b>How a gene works</b> plays six short scenes built from that gene’s real letters: the big idea, reading the gene, building and folding the protein, growing and dividing (with the DNA copied letter by letter), a copying slip, and the gene’s real story — the changes it actually went through, traced back through every ancestor. Each change is shown before and after: a changed letter and the amino acid it swapped, letters added or lost (with the rest of the gene read in new groups of three), a piece of DNA taken in from another cell, or a slip in the switch letters that sets how strongly the gene is read. A timeline fills in as you go. The scenes are simplified on purpose, and each one says where.</p>
<div class='two'><figure><img class='shot' src='img/p7-dna.jpg'><figcaption><b>The DNA view</b>: genes by what they do; the letters of one gene read three at a time.</figcaption></figure><figure><img class='shot' src='img/p7-gene.jpg'><figcaption><b>How a gene works</b>: the ribosome reading a real gene and building its protein.</figcaption></figure></div>
<div class='two'><figure><img class='shot' src='img/p6-cell-protein.jpg'><figcaption>A tapped enzyme and its protein.</figcaption></figure><figure><img class='shot' src='img/p6-cell-molecule.jpg'><figcaption>A tapped molecule: carbon dioxide docking on an enzyme.</figcaption></figure></div>
<div class='keep'><h3>One gene’s real story</h3>
<p>For example, by year 62 the first gene of <i>Hydrogenovora immunis</i>, then the most common species in Pond 7, had gone through three changes. Every gene has its own story; scene 6 shows each change: </p>
<figure><img class='shot' src='img/g7-story-point.jpg'><figcaption><b>Year 4 · a changed letter.</b> CAT became CAG, so amino acid 6 went from histidine (positively charged) to glutamine (water-loving). The changed letter flashes in the pond.</figcaption></figure>
<div class='two'><figure><img class='shot' src='img/g7-story-shift.jpg'><figcaption><b>Year 33 · a letter added.</b> Everything after it is read in new groups of three, a frameshift. Every amino acid from there on changed, which is how the protein got the ending it has today.</figcaption></figure>
<figure><img class='shot' src='img/g7-story-switch.jpg'><figcaption><b>Year 59 · a change just before the gene.</b> The switch letters that set how strongly the gene is read; here it is still read at full strength and the protein is unchanged.</figcaption></figure></div></div>
<p class='small'>For classroom activities that work with any organism in any pond, see the <b>Student guide</b> and <b>Teacher’s guide</b> on the home page.</p>

<div class='two'><figure><img class='shot' src='img/p6-body.jpg'><figcaption><b>Body view</b> of a 32-cell colony: every cell has the same DNA, but its place in the body decides which genes are on.</figcaption></figure>
<figure><img class='shot' src='img/p6-ancestry.jpg'><figcaption><b>Ancestry</b>: drag back through the changes that made this strain; the cell redraws as it was.</figcaption></figure></div>
<h2>Many-celled life and ancestry</h2>
<p>When daughter cells stay stuck together, a colony becomes a <b>body</b>. Opening one shows its cells colored by region — front, middle, back, surface and core — and you can tap into any region’s cells. Under the cell view, <b>Ancestry</b> steps back through every gain and loss on the way from the first ancestor to this organism.</p>
<h2>Life forms and the fossil record</h2>
<div class='two'><div>
<p><b>Life forms</b> opens on a <b>Summary</b>: a few sentences on what is alive, what it eats, where its food and energy come from, how varied the pond is and what is holding it back. <b>Living</b> lists each species with how many are alive, their peak, and <b>How did it evolve?</b> <b>Dormant</b> appears when some colonies have shut down: how long they have waited, what for, and the most time they have left.</p>
<p>The <b>Fossil record</b> tab keeps every form that has died out, with its genes, so you can still open its cell and trace its history, and a note on <i>what was happening when it died out</i>. Rare one-off experiments are kept too, marked <i>rare</i>.</p>
<p>The family tree of every species is in <b>History</b> (chapter 3).</p>
</div><figure style='flex:0.8'><img class='shot' src='img/g9-summary.jpg'><figcaption>The Summary for Pond 8 in year 44.</figcaption></figure></div>
</section>

<section class='chapter'>
<div class='kicker'>Chapter 3</div><h1>The pond’s story</h1>
<p class='lede'>The pond keeps its own history: every era, every species and every big moment, recorded as it happens.</p>
<div class='two'><div>
<h2>History</h2>
<p>Press <b>History</b> for the story so far. A chart shows the number of colonies over time, with the <b>eras</b> shaded. A new era begins when a new way of living — swimming, photosynthesis, eating methane — spreads to more than half of all colonies. The eras are listed newest first, each with the years it covers, how many species appeared and died out, and the species that led it.</p>
<p>Tap a species to open its <b>card</b>: what it is, when it lived, its peak size, a bar showing its lifetime against the pond’s eras, and all its traits.</p>
<p><b>Watch a typical day</b> replays an ordinary day from that era, five pond days after it began, with notes on what is happening. Where no typical day was recorded, <b>Watch a moment from this era</b> replays the nearest saved moment instead.</p>
</div><figure style='flex:0.85'><img class='shot' src='img/cp-history.jpg'><figcaption>History: the eras of the classroom pond, newest first.</figcaption></figure></div>
<figure style='width:78%;margin-left:auto;margin-right:auto'><img class='shot' src='img/p6-species-card.jpg'><figcaption>A species card. The bar runs from the start of the pond to now, shaded by era.</figcaption></figure>
<div class='two'><figure><img class='shot' src='img/p6-tree.jpg'><figcaption><b>Family tree</b>: each line is a species, branching off the one it evolved from.</figcaption></figure><figure><img class='shot' src='img/p6-lab.jpg'><figcaption><b>Lab data</b>: the numbers behind the pond.</figcaption></figure></div>
<h2>Family tree and Lab data</h2>
<p>The <b>Family tree</b> tab draws every species as a line from when it appeared to when it died out (gray) or now (green); thicker lines had more colonies at their peak. The <b>Lab data</b> tab holds the numbers behind the pond — life, the air, the water and the mud, the checks that no matter or energy is ever created from nothing, and the full event log.</p>
<div style='break-inside:avoid'><h2>Moments — and why they happened</h2>
<div class='two'><div>
<p>The pond records its big moments by itself: a new metabolism, a takeover, a <b>population boom</b> (the pond doubling in a day, or one species doubling and gaining at least 100 colonies), a mass die-off, a volcanic eruption. <b>All moments</b> in History lists them; saved ones can be replayed from about half a day before.</p>
<p>During a replay, <b>red rings</b> mark colonies as they die and <b>green rings</b> mark newborns in a boom, and a <b>Happening now</b> list shows events as they come up.</p>
<p>Tap <b>What was happening</b> under any moment for one or two plain sentences on the cause. <b>Show the numbers</b> opens the full explanation, built from the pond’s own measurements: who bloomed, what ran out, who used it up, whether the vents kept up, and what the dead died of.</p>
</div><figure style='flex:0.62'><img class='shot' src='img/cp-moments.jpg'><figcaption>Moments, with an explanation opened.</figcaption></figure></div></div>
<h2>The story on the web</h2>
<div class='two'><div>
<p>The same story is published as ordinary web pages at <code>{S}/ponds/8</code> (and kept for every earlier pond under <code>{S}/ponds</code>): an overview with a chart of species alive over time, a page for every era, and a page for every species — how it lives, what it evolved from, what evolved from it, and the moments it took part in. Each species has a small drawing of what it can do: a tail for swimming, a purple rim for catching light, a red spot for a sensor, dark bars for virus memory. The pages are written automatically from the live pond’s records every 30 minutes, so they are always current, and they can be shared or found through a search engine.</p>
</div><figure style='flex:0.8'><img class='shot' src='img/site-story8.jpg'><figcaption>The story pages: Pond 8 in year 17.</figcaption></figure></div>
</section>

<section class='chapter'>
<div class='kicker'>Chapter 4</div><h1>How it works — the cool parts</h1>
<p class='lede'>Most “evolution games” give creatures a menu of abilities. Here there is no menu: abilities come out of chemistry and genetics, the way they do in real cells.</p>
<h2>It all runs in your browser</h2>
<p>Primordial Pond is a single web page. The whole simulation — water, chemistry, genes, proteins, colonies and viruses — is written in plain JavaScript and runs inside your own browser, using several of your device’s processor cores at once. There is no simulation server. The live pond is this same page running day and night on one PC; the site hands out copies of its latest save, and because the simulation is exactly repeatable (see <i>Same seed, same world</i> below), your copy plays forward exactly as the original did.</p>
<h2>Real weather</h2>
<p>Clouds drift over on ordinary days, and storms come with the seasons. While a storm lasts, the sun is dimmed by up to 70%, wind stirs the water and speeds up the exchange of gases with the air, lightning turns nitrogen into nitrate that the rain carries in, and runoff from the banks adds phosphate, iron and fine mud. All of it is on the ledger: every atom the rain brings in or washes out is counted.</p>
<h2>Real DNA, real genetic code</h2>
<p>Each cell has a genome made of the four DNA letters. Genes start at a promoter and are read with the real genetic code, three letters to an amino acid, into proteins. Mutations change letters, delete or duplicate stretches, and copy whole genes — the raw material evolution works with on Earth.</p>
<figure>{SVG_DNA3}<figcaption>From DNA to protein to ability.</figcaption></figure>
<h2>Proteins do what their chemistry allows</h2>
<p>A protein’s job isn’t assigned — it emerges from its amino acids. Each has real properties (how oily it is, its charge, size, rings). Stretches that fit a molecule’s shape bind it; an oily stretch anchors the protein in the membrane; a reactive amino acid next to a binding site makes it an enzyme. So a membrane protein that holds phosphate becomes a phosphate pump; one that holds CO<sub>2</sub> and hydrogen next to a reactive spot becomes a carbon-fixing enzyme. Swimming tails, sticky surfaces, gene switches, sensors, nerve cells — all come from protein shapes, all evolvable, none handed out.</p>
<h2>Every atom and joule is counted</h2>
<p>The pond has a strict ledger: carbon, hydrogen, oxygen, nitrogen, phosphorus, sulfur, iron and energy are tracked everywhere — water, mud, air, crust and inside every cell. Reactions only run when they release energy (real thermodynamics), and a cell can only grow from what it actually took out of the water. Nothing appears from nowhere, so when food runs out, it really has run out.</p>
<figure style='width:82%;margin-left:auto;margin-right:auto'>{SVG_CYCLES}<figcaption>The pond’s chemistry: what the vent supplies, what life does with it.</figcaption></figure>
<h2>Things that have evolved on their own</h2>
<ul><li><b>Eating the vent:</b> hydrogen eaters that build sugar from CO<sub>2</sub>, methane makers, fermenters.</li>
<li><b>Light:</b> pigments that catch sunlight, and water-splitting photosynthesis that makes oxygen.</li>
<li><b>Predators, scavengers and virus wars:</b> cells that eat cells; viruses that slip in through a pump, sleep in the DNA, and wake under stress; immunity that remembers them.</li>
<li><b>Gene sharing:</b> cells picking up DNA from the dead, or passing it to neighbors.</li>
<li><b>Bodies, nerves and eyespots:</b> stuck-together colonies with regions, nerve cells that <b>learn</b> from reward, and light sensors that can tell which way the light comes from.</li></ul>
<h2>Same seed, same world</h2>
<p>The simulation is repeatable: the same starting number (the <i>seed</i>) on the same version grows the same world. That is why you can watch the live pond: your browser takes the PC’s latest snapshot and plays it forward by the same rules. Each save carries a <i>fingerprint</i> of the whole world, so two copies can be compared. In versions before v3.3, a pond reopened from a save could drift slightly from one that never stopped; that is fixed in v3.3. The seed also sets the vents, the weather, the strength of the first vent and which of two hydrogen-eating microbes starts life.</p>
<h2>How close to real life?</h2>
<p>Closer than most simulations, but still a model. Cells are tracked as colonies rather than one by one; the water is a grid of patches; time runs thousands of times faster than on Earth, with mutation sped up about a million times to match; and the pond is tiny compared with an ocean. The chemistry, energy accounting and genetics are where it is most faithful. The full documentation has an honest scorecard.</p>
</section>

<section class='chapter'>
<div class='kicker'>Chapter 5</div><h1>Start your own pond</h1>
<p class='lede'>Your own world runs entirely in your browser. Nothing is uploaded; it’s yours.</p>
<h2>Starting</h2>
<ol><li>Open <code>{S}/watch</code> on a computer (a phone works, but is slower and stops when the screen sleeps).</li>
<li>Choose <b>Start a new pond</b>. A random seed number is filled in for you. Keep it, press <b>New number</b>, or type any whole number up to 4,294,967,295 — the same seed always grows the same world, so note it down to share or compare with a friend. Click again to confirm.</li>
<li>On Chrome or Edge on a computer you’ll be offered a <b>saves folder</b>: make or pick a folder (for example <code>Documents\\My pond</code>) and choose <b>Allow</b> (“on every visit” lets it resume by itself next time). Other browsers save inside the browser instead.</li>
<li>Press <b>Max</b> and leave the tab open. The first pond day has no life, so the page runs through it quickly (<b>Warming up your pond</b>, usually well under a minute). Life then starts at the vent; give it time.</li></ol>
<h2>Saving and coming back</h2>
<ul><li>The world saves every 5 minutes — to your folder (<code>latest.evo</code>, plus older <code>history-</code> copies) or to the browser. <b>Save now</b> saves straight away; the dot beside it shows when it last saved.</li>
<li>Next time, the start screen offers <b>Resume from saves folder</b> or <b>Resume save in this browser</b>.</li>
<li><b>Open a save file…</b> loads any <code>.evo</code> file — an older history copy, or a world a friend sent you.</li>
<li>Your world’s <b>moments</b> are saved too, in a <code>moments</code> folder beside the saves, so you can replay them later.</li>
<li><b>Download a backup</b> (top of the screen) saves a copy of the world as a single file you can keep anywhere.</li>
<li>Browser storage can be cleared by the browser (for example when clearing site data), so a folder is the safer choice for a long run.</li></ul>
<h2>Keeping it running</h2>
<ul><li>The world only runs while its tab is open and the computer is awake. Set the computer not to sleep for a long run, and pin the tab so it isn’t closed by accident (the page asks before closing).</li>
<li>Speed depends on your computer: it uses several CPU cores when it can (tap the date to see how many). A world with thousands of colonies runs slower than a young one.</li>
<li>Expect a quiet start: the first cells cling to the vent; within simulated days they spread and the first die-offs and new metabolisms appear; big changes — new ways of living, swimming, eyespots — take simulated years, which at Max is hours to days of real time. For scale, the live pond runs on a small 4-core PC (Intel N100) and covers 40 to 110 pond years a day. Tap the date to see your own speed.</li></ul>
<h2>The files in your saves folder</h2>
<table class='tbl'><tr><td><code>latest.evo</code></td><td>The world as it is now. This is the one file you need to keep your pond.</td></tr>
<tr><td><code>history-….evo</code></td><td>Older copies, kept automatically. Useful if something goes wrong; safe to delete when space is short.</td></tr>
<tr><td><code>moments/</code></td><td>The moment list and replay clips. Without it the pond still runs, but old moments can no longer be replayed.</td></tr></table>
<p>To move a pond to another computer, copy the whole folder, then choose <b>Resume from saves folder</b> there. The home page’s <i>Keeping your pond going</i> section covers the same ground.</p>
<div class='callout'><b>Tip:</b> to run more than one world, open the site with <code>?pond=</code> and a name, for example <code>{S}/watch/?pond=mine</code> — each name keeps its own saves, moments and speed.</div>
<h2>Sharing what you find</h2>
<p>Found an organism you haven’t seen before, or a moment worth keeping? Open the colony and press <b>Share</b>: the pond makes a picture card with its story, what it can do and the pond’s seed, in a size for feed posts or for stories. The card is made on your device; nothing is uploaded. Post it on Instagram and tag <b>@primordialpond</b>, or use <b>#primordialpond</b>. Say which pond and year it is from, and for your own pond add its seed, so anyone can grow the same pond. For something fuller to print or keep, press <b>Report</b> beside it for a PDF about the colony.</p>
</section>

<section class='chapter'>
<div class='kicker'>Chapter 6</div><h1>Questions</h1>
<p><b>Why does nothing move at the slowest speed?</b> At 1 min/s a simulated minute passes each second; colonies drift a few centimeters, so look closely — swimmers move most.</p>
<p><b>Is the live pond really live?</b> It is a copy, refreshed from the creator’s PC every 30 minutes. If you leave the page open and the real pond gets more than an hour ahead, a <b>catch up</b> button appears.</p>
<p><b>Why has everything changed since yesterday?</b> The live pond passes 40 to 110 pond years a day, so most of yesterday’s organisms are gone. To come back to the same organisms, use the classroom pond.</p>
<p><b>Can I change the live pond?</b> No — anything you do while watching happens only in your copy. Start your own pond to experiment.</p>
<p><b>What does “dormant” mean?</b> The colony has shut down to wait for better conditions. It does not eat, grow, move or divide, and it is drawn faded. Cells can only do this if they have evolved a protein that switches them off, only a few of a colony’s cells survive the change, and about 3 in 100 of those waiting die each pond day. None lasts beyond 4 pond years (12 with a cell wall). <b>Life forms</b> → <b>Dormant</b> lists them, and <b>Show them in the pond</b> outlines where they are.</p>
<p><b>Why did everything die?</b> Open the moment and tap <b>What was happening</b>. Usually a boom used up the vent’s supply, or a vent surge ended. Sometimes almost everything dies — and the survivors are often the most interesting.</p>
<p><b>I printed an older copy of a guide. Is it still available?</b> Yes. Earlier editions of every guide stay at <code>{S}/docs/archive/</code>, so lessons built on them keep working.</p>
<p><b>Does it work offline?</b> Once the page has loaded, your own pond runs without the internet.</p>
<p><b>Where can I read everything?</b> The full technical documentation describes every ability, reaction, rule and version.</p>
<p><b>Where can I see what others found?</b> On Instagram at <b>@primordialpond</b> and under <b>#primordialpond</b>. The pond also has a Facebook page, <b>PrimordialPond</b>, a YouTube channel, <b>@PrimordialPond</b>, a TikTok account, <b>@primordialpond</b>, and an X account, <b>@Primordial_Pond</b>.</p>
<p><b>How do I get in touch?</b> Email <b>hello@primordialpond.com</b> — questions, problem reports and ideas are all welcome. For a problem, say which device and browser you used, whether you were watching the live pond or your own, and the pond year on screen. The contact page, <code>{S}/contact</code>, has the details.</p>
<p><b>What do you know about me?</b> No account, no name, nothing typed is sent to us. Your pond and settings stay on your device, and visits are only counted. Details: <code>{S}/privacy</code>.</p>
<h2>Credits and license</h2>
<p>Primordial Pond is created by <b>Michael Day</b>, developed with Claude (Anthropic) as co-developer. © 2026 Michael Day. All rights reserved. The site is published so that people can watch the pond, explore it and run their own ponds on it; the code, engine and documents may not be copied, modified or republished without written permission from Michael Day (ask at hello@primordialpond.com).</p>
<p class='small'>Site: {SITE} · Visitor’s guide, {today}.</p>
</section>
</body></html>"""
open('/home/claude/doc/guide.html', 'w').write(H)
print('ok', len(H))
