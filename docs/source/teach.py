# Primordial Pond — Teacher's Guide: lesson plans by grade range and a student sheet. Uses the shared styles in build.py.
import datetime
src = open('./build.py').read()
exec(src[:src.index('H = f"""')])
today = datetime.date.today().strftime('%B %-d, %Y')
S = SITE.split('//')[1]

def plan(kicker, title, lede, facts, objectives, steps, check, extend=''):
    fx = ''.join(f"<div class='stat'><div class='n' style='font-size:12.5pt'>{n}</div><div class='l'>{l}</div></div>" for n, l in facts)
    ob = ''.join(f'<li>{o}</li>' for o in objectives)
    st = ''.join(f"<tr><td class='fn' style='width:62pt'>{t}</td><td>{d}</td></tr>" for t, d in steps)
    ex = f"<p class='small' style='margin-top:6pt'><b>Going further.</b> {extend}</p>" if extend else ''
    return f"""<section class='chapter plan'><div class='kicker'>{kicker}</div><h1>{title}</h1><p class='lede'>{lede}</p>
<div class='stats'>{fx}</div>
<h3>Students will be able to</h3><ul>{ob}</ul>
<h3>Lesson</h3><table class='tbl'><tr><th>Time</th><th>What happens</th></tr>{st}</table>
<div class='callout'><b>Check for understanding.</b> {check}</div>{ex}</section>"""

H = f"""<!DOCTYPE html><html><head><meta charset='utf-8'><title>Primordial Pond — Teacher’s Guide</title><style>{CSS}
.sheet h1 {{ font-size: 18pt; }} .plan {{ font-size: 9.6pt; }} .plan .lede {{ font-size: 10.6pt; margin-bottom: 6pt; }} .plan .stats {{ margin: 4pt 0 6pt; }} .plan .stat {{ padding: 5pt 8pt; }} .plan table.tbl {{ font-size: 8.8pt; }} .plan table.tbl td {{ padding: 2.6pt 6pt; }} .plan h3 {{ margin: 8pt 0 3pt; }} .plan ul li {{ margin-bottom: 1pt; }} .line {{ border-bottom: 0.7pt solid #9fb3b0; height: 17pt; }} .box {{ border: 0.7pt solid #9fb3b0; border-radius: 4pt; height: 70pt; margin: 4pt 0 10pt; }}
.sheet .q {{ font-weight: 600; color: #0f3d3a; margin: 10pt 0 2pt; }} .sheet table.tbl td {{ height: 18pt; }}
</style></head><body>
<section class='cover'>{SVG_COVER}
<div class='inner'><div class='tag'>Teacher’s guide</div><h1>Primordial Pond</h1>
<div class='sub'>Lesson plans for grades 3 to college: watch evolution happen in a simulated early-Earth pond, then use its records as evidence.</div></div>
<div class='foot'><div><b>Michael Day</b><br>developed with Claude (Anthropic) as co-developer</div><div style='text-align:right'>{today}<br>{S}</div></div>
</section>

<section>
<div class='kicker'>For teachers</div><h1>Using the pond in class</h1>
<p class='lede'>Primordial Pond is a free website where life evolves on its own in a simulated pond on the early Earth. Cells carry DNA, mutate, compete for food from a hot vent, and split into species that rise and die out. Nothing is scripted, and the pond keeps a complete record of what happened — which makes it a source of evidence students can question.</p>
<div class='stats'><div class='stat'><div class='n'>Free</div><div class='l'>no accounts, no ads</div></div><div class='stat'><div class='n'>Browser</div><div class='l'>nothing to install</div></div><div class='stat'><div class='n'>Private</div><div class='l'>no student data collected</div></div><div class='stat'><div class='n'>Grades 3+</div><div class='l'>demo to college</div></div></div>
<h2>What you need</h2>
<ul><li><b>Devices:</b> any up-to-date browser. Computers and laptops give the best view; a phone works held sideways. For whole-class lessons, one projected screen is enough.</li>
<li><b>The live pond:</b> <code>{S}/watch</code> → <b>Watch the live pond</b>. This is the official world, Pond 7, running continuously on the creator’s PC; each visitor gets its latest snapshot, which then plays forward. Every student sees the same world.</li>
<li><b>The pond’s story pages:</b> <code>{S}/ponds/7</code> — eras and species as ordinary web pages, handy for reading or homework without running anything. <code>{S}/ponds</code> keeps every earlier pond with its seed, including Pond 6, which died out in year 216.</li>
<li><b>Student ponds (optional):</b> students can start their own world from a seed number (see the high-school and AP plans). A new pond only runs while its browser tab is open.</li>
<li>The <b>Visitor’s guide</b> (PDF on the home page) explains every button. The <b>Tour</b> button in the pond gives a two-minute walk-through.</li></ul>
<h2>Where things are</h2>
<table class='tbl'><tr><th>To show…</th><th>Use</th></tr>
<tr><td class='fn'>Variation and species</td><td><b>Life ▾</b> menu (species key; tap one to highlight it) and <b>Life forms</b> → <b>Living</b></td></tr>
<tr><td class='fn'>How species differ</td><td><b>Life forms</b> → <b>Compare</b>: a table of abilities. ★ marks an ability only one living species has; it also names each species’ closest living relative.</td></tr>
<tr><td class='fn'>Common ancestry</td><td>Tap a colony → <b>Open cell view</b> → <b>Ancestry</b>; <b>History</b> → <b>Family tree</b></td></tr>
<tr><td class='fn'>Extinction and the fossil record</td><td><b>Life forms</b> → <b>Fossil record</b>; <b>History</b> → eras and <b>All moments</b> → <b>What was happening</b></td></tr>
<tr><td class='fn'>DNA → protein → ability</td><td>Tap a colony → <b>Open cell view</b> → tap a part or a gene</td></tr>
<tr><td class='fn'>The environment</td><td><b>Water ▾</b> views (temperature, light, oxygen, food…) and the readings panel</td></tr>
<tr><td class='fn'>Matter and energy</td><td><b>History</b> → <b>Lab data</b>: the pond’s chemistry and the checks that nothing is created from nothing</td></tr></table>
<div class='callout warn'><b>It is a model.</b> Colonies stand in for many cells, time runs millions of times faster than on Earth, the pond is tiny, and species names are made up by the program from each species’ abilities. It shows how evolution works, not the actual history of life on Earth. Asking students how the model is like and unlike real life is a good lesson in itself.</div>
</section>

<section>
<h2>The lesson plans at a glance</h2>
<table class='tbl'><tr><th>Grades</th><th>Lesson</th><th>Time</th><th>Main standards</th></tr>
<tr><td class='fn'>3–5</td><td>Who survives in the pond? (teacher-led)</td><td>30–40 min</td><td>NGSS 3-LS4-2, 3-LS4-3, 3-LS4-4</td></tr>
<tr><td class='fn'>6–8</td><td>Pond detectives: traits, survival and the fossil record</td><td>Two 45-min periods</td><td>NGSS MS-LS4-1, MS-LS4-4, MS-LS4-6, MS-LS3-1, MS-LS2-1</td></tr>
<tr><td class='fn'>9–12</td><td>Evidence for evolution, from gene to species</td><td>Two to three 50-min periods</td><td>NGSS HS-LS1-1, HS-LS3-2, HS-LS4-1, HS-LS4-2, HS-LS4-4, HS-LS4-5</td></tr>
<tr><td class='fn'>AP / IB / intro college</td><td>Chance or necessity? A seed experiment</td><td>One period plus a week of check-ins</td><td>AP Biology Units 3, 6, 7 and 8; science practices: questions and methods, data analysis, argumentation</td></tr>
<tr><td class='fn'>Any</td><td>Pond journal (ongoing)</td><td>5 min a week</td><td>Data collection and graphing</td></tr></table>
<p>Standards are suggestions; adapt to your own curriculum. A student sheet that works with every plan is at the end — copy it freely.</p>
<h2>Good habits for every lesson</h2>
<ul><li>Open the live pond yourself a few minutes before class: it loads the newest snapshot and starts at the current pond date.</li>
<li>Write the <b>pond year</b> on the board. The pond changes every day, so answers differ between classes and weeks — that is the point. Ask students to cite the year with their evidence.</li>
<li>Use <b>Speed ▾</b>: <b>1–10 min/s</b> to watch colonies drift and swim, <b>Max</b> to see change over pond days.</li>
<li>Push for <b>claim, evidence, reasoning</b>: every answer should point to something on screen — a table row, a moment, a number.</li></ul>
</section>
""" + plan('Grades 3–5', 'Who survives in the pond?',
  'A teacher-led demonstration on a projected screen. Students notice that living things differ, that some do better in a place than others, and that when the place changes, who does well changes too.',
  [('30–40 min', 'one lesson'), ('1 screen', 'projected'), ('3-LS4-2', '3-LS4-3 · 3-LS4-4')],
  ['describe differences between kinds of life in the pond (swims or not, catches light or not, lives in clusters or alone);',
   'explain why some kinds do well in one part of the pond and not another;',
   'tell what happened when the pond changed, using what they saw.'],
  [('5 min', 'Open the live pond. Explain: this is a pretend pond from long ago, before plants or animals. The dots are tiny living things. Nobody tells them what to do; they copy themselves, and the copies are sometimes a little different. Press <b>Tour</b> if useful.'),
   ('10 min', '<b>Spot the differences.</b> Set speed to 1 min/s and zoom in. Students call out what they notice: tails, green spots (light catchers), clumps. Open <b>Life ▾</b> and tap the biggest species to highlight it — where does it live? Tap another. List the kinds on the board.'),
   ('10 min', '<b>Why there?</b> Switch <b>Water ▾</b> to light, then food. Ask: why might light catchers stay near the top? Why might others crowd near the glowing vent at the bottom? Match each kind to what it needs.'),
   ('10 min', '<b>When things change.</b> Open <b>History</b> and read the newest era’s name together, then <b>All moments</b>: find a die-off or a takeover and tap <b>What was happening</b>. Read the explanation aloud in simple words: what ran out, and who did well anyway?'),
   ('5 min', '<b>Wrap-up.</b> “If the vent stopped, who would have the hardest time? Who might be fine?”')],
  'Each student draws two pond creatures from the screen, labels one thing that is different about them, and writes one sentence on where each would do best.',
  'Revisit the pond a week later and compare the list on the board: has a new kind appeared? Has one disappeared?') + plan('Grades 6–8', 'Pond detectives: traits, survival and the fossil record',
  'Students work in pairs to gather evidence from the live pond: how species differ, how traits help them survive, and what the fossil record shows when conditions change.',
  [('2 × 45 min', 'two periods'), ('Pairs', '1 device each'), ('MS-LS4', '-1, -4, -6 · MS-LS3-1 · MS-LS2-1')],
  ['use the Compare table to identify traits that make species different;',
   'explain how a trait can help a species survive and reproduce in a particular environment;',
   'use the fossil record and event history to describe how life changed when the environment changed;',
   'connect a change in DNA (a mutation) to a change in a protein and a trait.'],
  [('Day 1 · 10 min', 'Warm-up: “What would you need to know to tell two species apart?” Open the live pond; pairs take the <b>Tour</b>. Record the pond year.'),
   ('Day 1 · 20 min', '<b>Compare.</b> Open <b>Life forms</b> → <b>Compare</b>. Each pair picks two species and records on the student sheet: abilities they share, abilities only one has, and what each takes in and gives off. Find any ★ (only living species with that ability).'),
   ('Day 1 · 15 min', '<b>Where do they live?</b> Highlight each chosen species in the <b>Life ▾</b> menu and use <b>Water ▾</b> views (light, oxygen, food) to see where it lives. Claim: one trait that helps it survive there, with evidence.'),
   ('Day 2 · 15 min', '<b>The fossil record.</b> Open <b>Life forms</b> → <b>Fossil record</b>. Pairs pick one extinct species: when did it live, and what was happening when it died out? Then <b>History</b> → find the era it belonged to.'),
   ('Day 2 · 15 min', '<b>Mutations.</b> Tap a colony → <b>Open cell view</b> → <b>Ancestry</b>. Step back through the changes. Pairs write down one gain or loss and the ability it changed. Discuss: is every mutation helpful?'),
   ('Day 2 · 15 min', '<b>Graph it (MS-LS4-6).</b> From <b>History</b>, read the colony counts for 3–4 eras, or the share of the biggest species over time, and sketch a graph. What changed, and when?')],
  'Exit ticket: “Pick one species. Name a trait it has, where in the pond it lives, and why that trait helps it there. Cite the pond year.”',
  'Hold a class “species fair”: each pair presents its species like a field guide entry, using the species’ story page at <code>' + S + '/ponds/7</code>.') + plan('Grades 9–12', 'Evidence for evolution, from gene to species',
  'Students follow evolution across three levels — a gene, an organism and a whole population — and argue from the pond’s records how new species arise and why others go extinct.',
  [('2–3 × 50 min', 'periods'), ('Pairs or 3s', '1 device each'), ('HS-LS4', '-1, -2, -4, -5 · HS-LS1-1 · HS-LS3-2')],
  ['explain how DNA sequence determines protein structure and function (HS-LS1-1);',
   'describe sources of variation — mutation, gene duplication, gene sharing (HS-LS3-2);',
   'use ancestry and the family tree as evidence of common ancestry (HS-LS4-1);',
   'explain natural selection in terms of variation, inheritance, competition for limited resources, and survival (HS-LS4-2, -4);',
   'evaluate how environmental change led to the rise of some species and extinction of others (HS-LS4-5).'],
  [('Day 1 · 10 min', 'Open the live pond; record the year. Quick tour of <b>History</b>, <b>Life forms</b> and the colony panel.'),
   ('Day 1 · 20 min', '<b>Gene to protein.</b> Tap a colony → <b>Open cell view</b>. Tap a pump or enzyme to see its protein: a chain of amino acids coloured by what each stretch does. Students record one protein and explain how its parts let it do its job (binding site, membrane anchor, reactive spot).'),
   ('Day 1 · 20 min', '<b>Variation.</b> Use <b>Ancestry</b> to list five changes on the way to this strain. Classify each: point mutation, deletion, duplication, gene picked up from others. Which ones changed an ability?'),
   ('Day 2 · 25 min', '<b>Common ancestry.</b> <b>History</b> → <b>Family tree</b>. Trace the living species back to a shared ancestor. In <b>Compare</b>, check each species’ “closest living relative”. Do shared abilities match the tree? Why might they not always?'),
   ('Day 2 · 25 min', '<b>Selection and extinction.</b> Choose one moment (a takeover or die-off) from <b>All moments</b>; read <b>What was happening</b>; replay it. Write a claim–evidence–reasoning paragraph: what limited resource or change drove it, which traits won, which lost.'),
   ('Day 3 (optional)', '<b>Is it a good model?</b> Read the “It is a model” box and the visitor’s guide section <i>How close to real life?</i> Debate: what does the pond get right about evolution? What does it leave out?')],
  'Written argument (one page): “Explain how one living species in the pond came to exist, using at least three pieces of evidence from the pond: a gene or protein, an ancestry step, and a population change.”',
  'Lab data: ask students to find the energy and element checks in <b>History</b> → <b>Lab data</b> and explain why a fair simulation of life must never create matter or energy from nothing (links to HS-LS2-5, cycling of matter).') + plan('AP Biology · IB · intro college', 'Chance or necessity? A seed experiment',
  'Is evolution predictable? Groups grow their own ponds from chosen seeds and compare the results. Ponds with the same seed turn out identical; ponds with different seeds show how much depends on chance mutations and how much on the environment.',
  [('1 period', '+ a week of check-ins'), ('Groups of 3–4', '1 computer each'), ('AP Units', '3 · 6 · 7 · 8')],
  ['design a controlled comparison and state a testable question about evolution;',
   'collect and compare data across replicate and non-replicate runs;',
   'distinguish contingency (chance mutations) from convergence (similar solutions to the same environment);',
   'relate observed metabolisms to cellular energetics (Unit 3), gene expression and mutation (Unit 6), natural selection (Unit 7) and population and community change (Unit 8).'],
  [('10 min', 'Pose the question: “If we restarted the tape of life, would it come out the same?” (S. J. Gould). Introduce seeds: the same seed always grows exactly the same pond.'),
   ('15 min', '<b>Set up.</b> Each group opens <code>' + S + '/watch</code> → <b>Start a new world</b>. Two groups use the <b>same seed</b> (the control); the rest press <b>New number</b> for different seeds. Everyone records their seed. Set speed to <b>Max</b>, and in Chrome or Edge choose a saves folder so the pond is kept.'),
   ('15 min', '<b>Predictions.</b> Groups predict: which ability will appear first after the starting ones? Will oxygen-making photosynthesis appear? When?'),
   ('Check-ins', 'Over the week, leave the tabs running (school or home computers) and record at the same pond years: number of colonies, number of species, current era, the first appearance of each new ability (<b>History</b> → <b>All moments</b> lists firsts).'),
   ('Final 30 min', '<b>Compare.</b> Pool data in a class table. Did the same-seed ponds match? Which events happened in most ponds (convergence), and which in only one (contingency)? Compare against the live pond, Pond 6.')],
  'Short report in the format of a lab write-up: question, method (seeds, speed, years sampled), results table, and a conclusion that uses the terms contingency, convergence and selection pressure.',
  'Discuss why identical seeds give identical ponds (the simulation is deterministic) and what that means for testing a model — a scientist can rerun an experiment exactly, which is impossible with real life.') + f"""
<section class='chapter'><div class='kicker'>Any grade</div><h1>Pond journal</h1>
<p class='lede'>A few minutes a week, all term. Students keep a running record of the live pond and graph it at the end.</p>
<ul><li>Each week, record: date, pond year, total colonies, number of living species, the biggest species and its share, the current era.</li>
<li>Note any new moments since last week (<b>History</b> → <b>All moments</b>).</li>
<li>Before a known change, ask for predictions. Vents in the pond strengthen, fade and shut down on a schedule set by the seed, and the pond’s event history shows when they do; a vent shutting down is a natural experiment in losing a food supply.</li>
<li>At the end of term, graph colonies and species over pond years and write up the biggest change.</li></ul>
<h2>Two natural experiments</h2>
<ul><li><b>A storm.</b> Storms are real in the pond: they dim the sunlight, lightning makes nitrate, and rain washes phosphate and iron in from the banks. Before a storm (watch the sky), note the sunlight, nitrate and phosphate in the readings panel (open <b>More ▾</b>) and magnifier, and what the panel says is <b>holding growth back</b>; check again during and a day after. Which colonies dip, and which do well?</li>
<li><b>Pond 6 and Pond 7.</b> Pond 7 grows from the same seed as Pond 6, so the two started identical; only the engine differs (Pond 7 has weather). In Pond 6 an iron-rich vent opened in year 210, iron locked away the phosphate cells need, and life died out by year 216. Pond 7 meets the same vent. Predict what will happen, then compare the two ponds’ story pages.</li></ul>
<h2>How a gene works</h2>
<p>Open any colony, tap its DNA strip, pick a gene and press <b>How a gene works</b>: six short animated scenes, built from that gene’s real letters, show reading, building and folding a protein, growing and dividing, a copying slip and the gene’s real history. Grades 3–5 can stop after the first scene; grades 6–8 can follow one codon to its amino acid; high school and AP can compare scene 5 (a made-up slip) with scene 6 (the gene’s real changes), which shows each change before and after, including frameshifts, DNA taken in from other cells and changes to how strongly the gene is read.</p>
<h2>Where the pond simplifies</h2>
<ul><li>Each dot is a colony of identical cells, not one cell; the pond is two-dimensional and tiny; time runs millions of times faster than on Earth.</li>
<li>Genes are read straight into protein (no messenger molecule or helper molecules in the engine), and the 3D fold is not calculated: what a protein can do is judged from patterns in its amino acid order.</li>
<li>Pumps carry molecules in without spending energy; real pumps usually do.</li>
<li>The chemistry uses a few dozen substances; matter and energy, though, are counted exactly.</li></ul>
<h2>Discussion questions for any lesson</h2>
<ul><li>Nobody designed the creatures in this pond. Where did their abilities come from?</li>
<li>Is the most common species the “best”? Best at what, and where?</li>
<li>Can a species lose an ability and do better? Find an example in Compare (“Lacks: …”).</li>
<li>Why do some abilities appear many times in different families?</li>
<li>What would we need to add to the pond to see animals or plants?</li>
<li>The pond counts every atom and every unit of energy. Why does that matter for whether its results are believable?</li></ul>
<h2>Questions or ideas?</h2>
<p>Email <b>hello@primordialpond.com</b> — feedback from classrooms is very welcome. The full documentation and visitor’s guide are linked from <code>{S}</code>.</p>
<figure style='width:66%;margin-left:auto;margin-right:auto'><img class='shot' src='img/p6-compare.jpg'><figcaption><b>Life forms → Compare</b>: each living species, what sets it apart, what it takes in and gives off, and a tick for each ability. Biggest species first.</figcaption></figure>
</section>

<section class='chapter sheet'><div class='kicker'>Student sheet</div><h1>Pond observation sheet</h1>
<p>Name ________________________________  Date ______________  <b>Pond year</b> ________</p>
<p class='q'>1. Two species I compared (Life forms → Compare)</p>
<table class='tbl'><tr><th style='width:26%'></th><th>Species A</th><th>Species B</th></tr>
<tr><td class='fn'>Name</td><td></td><td></td></tr><tr><td class='fn'>Number of colonies</td><td></td><td></td></tr>
<tr><td class='fn'>Takes in → gives off</td><td></td><td></td></tr><tr><td class='fn'>Abilities only it has</td><td></td><td></td></tr>
<tr><td class='fn'>Where it lives in the pond</td><td></td><td></td></tr></table>
<p class='q'>2. Claim: one trait that helps a species survive where it lives</p><div class='line'></div><div class='line'></div>
<p class='q'>Evidence (what I saw on screen, with the pond year)</p><div class='line'></div><div class='line'></div>
<p class='q'>Reasoning (why the evidence supports the claim)</p><div class='line'></div><div class='line'></div>
<p class='q'>3. An extinct species (Life forms → Fossil record): name, when it lived, and what was happening when it died out</p><div class='line'></div><div class='line'></div>
<p class='q'>4. One change in its ancestry (Open cell view → Ancestry) and what it changed</p><div class='line'></div>
<p class='q'>5. Sketch: two creatures from the pond, labelled</p><div class='box'></div>
</section>
</body></html>"""
open('./teach.html', 'w').write(H)
print('ok')
