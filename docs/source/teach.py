# Primordial Pond — Teacher's Guide: lesson plans by grade range and a student sheet. Uses the shared styles in build.py.
import datetime, sys
sys.path.insert(0, '.')
from gene_bits import *
EDITION = 'Edition 6'
src = open('./build.py').read()
exec(src[:src.index('H = f"""')])
today = datetime.date.today().strftime('%B %-d, %Y')
S = SITE.split('//')[1]

def plan(kicker, title, lede, facts, objectives, steps, check, extend='', fig=None):
    fx = ''.join(f"<div class='stat'><div class='n' style='font-size:12.5pt'>{n}</div><div class='l'>{l}</div></div>" for n, l in facts)
    ob = ''.join(f'<li>{o}</li>' for o in objectives)
    st = ''.join(f"<tr><td class='fn' style='width:62pt'>{t}</td><td>{d}</td></tr>" for t, d in steps)
    ex = f"<p class='small' style='margin-top:6pt'><b>Going further.</b> {extend}</p>" if extend else ''
    return f"""<section class='chapter plan'><div class='kicker'>{kicker}</div><h1>{title}</h1><p class='lede'>{lede}</p>
<div class='stats'>{fx}</div>
{('<div class="two" style="align-items:flex-start"><div>' if fig else '')}<h3>Students will be able to</h3><ul>{ob}</ul>{(f'</div><figure style="flex:0 0 33%;margin:8pt 0 0"><img class="shot" src="img/{fig[0]}"><figcaption>{fig[1]}</figcaption></figure></div>' if fig else '')}
<h3>Lesson</h3><table class='tbl'><tr><th>Time</th><th>What happens</th></tr>{st}</table>
<div class='callout'><b>Check for understanding.</b> {check}</div>{ex}</section>"""

H = f"""<!DOCTYPE html><html><head><meta charset='utf-8'><title>Primordial Pond — Teacher’s Guide</title><style>{CSS}
.sheet h1 {{ font-size: 18pt; }} .plan {{ font-size: 9.3pt; }} .plan .lede {{ font-size: 10.6pt; margin-bottom: 6pt; }} .plan .stats {{ margin: 4pt 0 6pt; }} .plan .stat {{ padding: 5pt 8pt; }} .plan table.tbl {{ font-size: 8.5pt; line-height: 1.4; }} .plan table.tbl td {{ padding: 2.2pt 6pt; }} .plan .callout {{ margin: 6pt 0 4pt; padding: 5pt 9pt; }} .plan ul {{ line-height: 1.4; }} .plan h3 {{ margin: 8pt 0 3pt; }} .plan ul li {{ margin-bottom: 1pt; }} .line {{ border-bottom: 0.7pt solid #9fb3b0; height: 17pt; }} .box {{ border: 0.7pt solid #9fb3b0; border-radius: 4pt; height: 70pt; margin: 4pt 0 10pt; }}
.sheet .q {{ font-weight: 600; color: #0f3d3a; margin: 10pt 0 2pt; }} .sheet table.tbl td {{ height: 18pt; }}
</style></head><body>
<section class='cover'>{SVG_COVER}
<div class='inner'><div class='tag'>Teacher’s guide</div><h1>Primordial Pond</h1>
<div class='sub'>Lesson plans for grades 3 to college: watch evolution happen in a simulated early-Earth pond, then use its records as evidence.</div></div>
<div class='foot'><div><b>Michael Day</b><br>developed with Claude (Anthropic) as co-developer</div><div style='text-align:right'>{EDITION} · {today}<br>{S}</div></div>
</section>

<section>
<div class='kicker'>For teachers</div><h1>Using the pond in class</h1>
<p class='lede'>Primordial Pond is a free website where life evolves on its own in a simulated pond on the early Earth. Cells carry DNA, mutate, compete for food from a hot vent, and split into species that rise and die out. Nothing is scripted, and the pond keeps a complete record of what happened — which makes it a source of evidence students can question.</p>
<div class='stats'><div class='stat'><div class='n'>Free</div><div class='l'>no accounts, no ads</div></div><div class='stat'><div class='n'>Browser</div><div class='l'>nothing to install</div></div><div class='stat'><div class='n'>Private</div><div class='l'>no student data collected</div></div><div class='stat'><div class='n'>Grades 3+</div><div class='l'>demo to college</div></div></div>
<h2>What you need</h2>
<ul><li><b>Devices:</b> any up-to-date browser. Computers and laptops give the best view; a phone works held sideways. For whole-class lessons, one projected screen is enough.</li>
<li><b>The classroom pond:</b> <code>{S}/watch/?classroom</code>. Pond 7 in year 35, with swimmers, mats, clumps and virus defenses. It opens at the same moment for everyone, every day, and starts paused, so students can return to the same organisms all week. <b>Back to the start</b> resets it. Use this for any lesson longer than one class; there is an answer key at the end of this guide.</li>
<li><b>The live pond:</b> <code>{S}/watch</code> → <b>Watch the live pond</b>. This is Pond 8, running day and night on the creator’s PC; each visitor gets its latest snapshot, which then plays forward. It passes 40 to 110 pond years a day, so its organisms change completely between classes.</li>
<li><b>The pond’s story pages:</b> <code>{S}/ponds/8</code> — eras and species as ordinary web pages, handy for reading or homework without running anything. <code>{S}/ponds</code> keeps every earlier pond with its seed, including Ponds 6 and 7, which both died out.</li>
<li><b>Student ponds (optional):</b> students can start their own world from a seed number (see the high-school and AP plans). A new pond only runs while its browser tab is open.</li>
<li>Student sheets on the home page, free to copy and usable with any pond: <b>Pond Explorer</b> (grades 3–5), <b>Student guide</b> (6–10) and <b>Seed experiment lab</b> (AP, college). Notes and answers are at the end of this guide.</li>
<li>The <b>Visitor’s guide</b> (PDF on the home page) explains every button. The <b>Tour</b> button in the pond gives a one-minute quick tour or a five-minute full tour, which includes how to read a colony’s DNA.</li></ul>
<h2>Where things are</h2>
<table class='tbl'><tr><th>To show…</th><th>Use</th></tr>
<tr><td class='fn'>Variation and species</td><td><b>Life ▾</b> menu (species key; tap one to highlight it) and <b>Life forms</b> → <b>Living</b></td></tr>
<tr><td class='fn'>The whole ecosystem in words</td><td><b>Life forms</b> → <b>Summary</b>: what is alive, what it eats, where food and energy come from, how varied it is and what limits it</td></tr>
<tr><td class='fn'>How species differ</td><td><b>Life forms</b> → <b>Compare</b>: a table of abilities. ★ marks an ability only one living species has; it also names each species’ closest living relative.</td></tr>
<tr><td class='fn'>Common ancestry</td><td>Tap a colony → <b>Open cell view</b> → <b>Ancestry</b>; <b>History</b> → <b>Family tree</b></td></tr>
<tr><td class='fn'>Extinction and the fossil record</td><td><b>Life forms</b> → <b>Fossil record</b>; <b>History</b> → eras and <b>All moments</b> → <b>What was happening</b></td></tr>
<tr><td class='fn'>DNA → protein → ability</td><td>Tap a colony → <b>Open cell view</b> → tap a part or a gene</td></tr>
<tr><td class='fn'>One organism on paper</td><td>Tap a colony → <b>Report</b>: a PDF record with its DNA changes, or a class report with questions and an answer key</td></tr>
<tr><td class='fn'>The environment</td><td><b>Water ▾</b> views (temperature, light, oxygen, food…) and the readings panel</td></tr>
<tr><td class='fn'>Matter and energy</td><td><b>History</b> → <b>Lab data</b>: the pond’s chemistry and the checks that nothing is created from nothing</td></tr></table>
<div class='callout warn'><b>It is a model.</b> Colonies stand in for many cells, time runs thousands of times faster than on Earth, the pond is tiny, and species names are made up by the program from each species’ abilities. It shows how evolution works, not the actual history of life on Earth. Asking students how the model is like and unlike real life is a good lesson in itself.</div>
</section>

<section class='chapter'>
<h2 style='margin-top:0'>The lesson plans at a glance</h2>
<table class='tbl' style='font-size:8.7pt'><tr><th>Grades</th><th>Lesson</th><th>Time</th><th>Main standards</th></tr>
<tr><td class='fn'>3–5</td><td>Who survives in the pond? (teacher-led)</td><td>30–40 min</td><td>NGSS 3-LS4-2, 3-LS4-3, 3-LS4-4</td></tr>
<tr><td class='fn'>6–8</td><td>Pond detectives: traits, survival and the fossil record</td><td>Two 45-min periods</td><td>NGSS MS-LS4-1, MS-LS4-4, MS-LS4-6, MS-LS3-1, MS-LS2-1</td></tr>
<tr><td class='fn'>9–12</td><td>Evidence for evolution, from gene to species</td><td>Two to three 50-min periods</td><td>NGSS HS-LS1-1, HS-LS3-2, HS-LS4-1, HS-LS4-2, HS-LS4-4, HS-LS4-5</td></tr>
<tr><td class='fn'>7–12</td><td>Read a real gene: DNA, codons and mutations</td><td>Two 45–50 min periods</td><td>NGSS MS-LS3-1, HS-LS1-1, HS-LS3-2</td></tr>
<tr><td class='fn'>AP / IB / intro college</td><td>Chance or necessity? A seed experiment</td><td>One period plus a week of check-ins</td><td>AP Biology Units 3, 6, 7 and 8; science practices: questions and methods, data analysis, argumentation</td></tr>
<tr><td class='fn'>Any</td><td>Pond journal</td><td>5 min a class, for a week or more</td><td>Data collection and graphing</td></tr></table>
<p>Standards are suggestions; adapt to your own curriculum. Teachers may print and share this guide for their own classes. The student sheets and the observation sheet at the end are free to copy for classroom use.</p>
<h2>Good habits for every lesson</h2>
<ul style='font-size:9.4pt;line-height:1.4'><li>Decide which pond first. The <b>classroom pond</b> gives everyone the same organisms and the same numbers. The <b>live pond</b> is new every day, so answers differ between classes.</li>
<li>Write the <b>pond year</b> on the board and ask students to cite it with their evidence. In the classroom pond, anyone who has pressed ▶ can press <b>Back to the start</b> to match the rest again.</li>
<li>Use <b>Speed ▾</b>: <b>1–10 min/s</b> to watch colonies drift and swim, <b>Max</b> to see change over pond days.</li>
<li>Push for <b>claim, evidence, reasoning</b>: every answer should point to something on screen — a table row, a moment, a number.</li></ul>
<h3>Seed lab: pond year when each ability first appeared</h3>
<table class='tbl' style='font-size:8.6pt'><tr><th>Pond</th><th>Sensing</th><th>Organic eaters</th><th>Scavengers</th><th>Light-catching pigment</th><th>Swimming</th><th>Water-splitting photosynthesis</th></tr>
<tr><td class='fn'>7 (v3.2)</td><td>year 2</td><td>year 2</td><td>year 3</td><td>year 2</td><td>year 3</td><td>not by year 35</td></tr>
<tr><td class='fn'>8 (v3.3)</td><td>year 2</td><td>year 2</td><td>year 1</td><td>year 3</td><td>year 7</td><td>year 6</td></tr></table>
<p style='font-size:9.4pt'>An endpoint of year 5 to 10 catches most of these. The two ponds differ in engine as well as seed, so use them as examples, not as class data.</p>
</section>
""" + plan('Grades 3–5', 'Who survives in the pond?',
  'A teacher-led demonstration on a projected screen. Students notice that living things differ, that some do better in a place than others, and that when the place changes, who does well changes too.',
  [('30–40 min', 'one lesson'), ('1 screen', 'projected'), ('3-LS4-2', '3-LS4-3 · 3-LS4-4')],
  ['describe differences between kinds of life in the pond (swims or not, catches light or not, lives in clusters or alone);',
   'explain why some kinds do well in one part of the pond and not another;',
   'tell what happened when the pond changed, using what they saw.'],
  [('5 min', 'Open the classroom pond. Explain: this is a pretend pond from long ago, before plants or animals. The dots are tiny living things. Nobody tells them what to do; they copy themselves, and the copies are sometimes a little different. Press <b>Tour</b> if useful.'),
   ('10 min', '<b>Spot the differences.</b> Set speed to 1 min/s and zoom in. Students call out what they notice: tails, green spots (light catchers), clumps. Open <b>Life ▾</b> and tap the biggest species to highlight it — where does it live? Tap another. List the kinds on the board.'),
   ('10 min', '<b>Why there?</b> Switch <b>Water ▾</b> to light, then food. Ask: why might light catchers stay near the top? Why might others crowd near the glowing vent at the bottom? Match each kind to what it needs.'),
   ('10 min', '<b>When things change.</b> Open <b>History</b> and read the newest era’s name together, then <b>All moments</b>: find a die-off or a takeover and tap <b>What was happening</b>. Read the explanation aloud in simple words: what ran out, and who did well anyway?'),
   ('5 min', '<b>Wrap-up.</b> “If the vent stopped, who would have the hardest time? Who might be fine?”')],
  'Each student draws two pond creatures from the screen, labels one thing that is different about them, and writes one sentence on where each would do best. Or use the Pond Explorer sheet: pairs do sections 2–3 on devices, and the class does sections 1 and 4 together on the projector.',
  'Revisit the pond a week later and compare the list on the board: has a new kind appeared? Has one disappeared?', ('cp-pond.jpg', '<b>The classroom pond</b>, year 35: the vent glows at the bottom, colonies crowd the sunlit shelves.')) + plan('Grades 6–8', 'Pond detectives: traits, survival and the fossil record',
  'Students work in pairs to gather evidence from the live pond: how species differ, how traits help them survive, and what the fossil record shows when conditions change.',
  [('2 × 45 min', 'two periods'), ('Pairs', '1 device each'), ('MS-LS4', '-1, -4, -6 · MS-LS3-1 · MS-LS2-1')],
  ['use the Compare table to identify traits that make species different;',
   'explain how a trait can help a species survive and reproduce in a particular environment;',
   'use the fossil record and event history to describe how life changed when the environment changed;',
   'connect a change in DNA (a mutation) to a change in a protein and a trait.'],
  [('Day 1 · 10 min', 'Warm-up: “What would you need to know to tell two species apart?” Open the classroom pond; pairs take the one-minute <b>Tour</b>. Record the pond year.'),
   ('Day 1 · 20 min', '<b>Compare.</b> Open <b>Life forms</b> → <b>Compare</b>. Each pair picks two species and records on the student sheet: abilities they share, abilities only one has, and what each takes in and gives off. Find any ★ (only living species with that ability).'),
   ('Day 1 · 15 min', '<b>Where do they live?</b> Highlight each chosen species in the <b>Life ▾</b> menu and use <b>Water ▾</b> views (light, oxygen, food) to see where it lives. Claim: one trait that helps it survive there, with evidence.'),
   ('Day 2 · 15 min', '<b>The fossil record.</b> Open <b>Life forms</b> → <b>Fossil record</b>. Pairs pick one extinct species: when did it live, and what was happening when it died out? Then <b>History</b> → find the era it belonged to.'),
   ('Day 2 · 15 min', '<b>Mutations.</b> Tap a colony → <b>Open cell view</b> → <b>Ancestry</b>. Step back through the changes. Pairs write down one gain or loss and the ability it changed. Discuss: is every mutation helpful?'),
   ('Day 2 · 15 min', '<b>Graph it (MS-LS4-6).</b> From <b>History</b>, read the colony counts for 3–4 eras, or the share of the biggest species over time, and sketch a graph. What changed, and when?')],
  'Exit ticket: “Pick one species. Name a trait it has, where in the pond it lives, and why that trait helps it there. Cite the pond year.”',
  'A class “species fair”: each pair presents its species like a field guide entry.', ('cp-forms.jpg', '<b>Life forms</b>: each living species with what it does, what it takes in and gives off.')) + plan('Grades 9–12', 'Evidence for evolution, from gene to species',
  'Students follow evolution across three levels — a gene, an organism and a whole population — and argue from the pond’s records how new species arise and why others go extinct.',
  [('2–3 × 50 min', 'periods'), ('Pairs or 3s', '1 device each'), ('HS-LS4', '-1, -2, -4, -5 · HS-LS1-1 · HS-LS3-2')],
  ['explain how DNA sequence determines protein structure and function (HS-LS1-1);',
   'describe sources of variation — mutation, gene duplication, gene sharing (HS-LS3-2);',
   'use ancestry and the family tree as evidence of common ancestry (HS-LS4-1);',
   'explain natural selection in terms of variation, inheritance, competition for limited resources, and survival (HS-LS4-2, -4);',
   'evaluate how environmental change led to the rise of some species and extinction of others (HS-LS4-5).'],
  [('Day 1 · 10 min', 'Open the classroom pond; record the year. Quick look at <b>History</b>, <b>Life forms</b> and the colony panel.'),
   ('Day 1 · 20 min', '<b>Gene to protein.</b> Tap a colony → <b>Open cell view</b>. Tap a pump or enzyme to see its protein: a chain of amino acids colored by what each stretch does. Students record one protein and explain how its parts let it do its job (binding site, membrane anchor, reactive spot).'),
   ('Day 1 · 20 min', '<b>Variation.</b> Use <b>Ancestry</b> to list five changes on the way to this strain. Classify each: point mutation, deletion, duplication, gene picked up from others. Which ones changed an ability?'),
   ('Day 2 · 25 min', '<b>Common ancestry.</b> <b>History</b> → <b>Family tree</b>. Trace the living species back to a shared ancestor. In <b>Compare</b>, check each species’ “closest living relative”. Do shared abilities match the tree? Why might they not always?'),
   ('Day 2 · 25 min', '<b>Selection and extinction.</b> Choose one moment (a takeover or die-off) from <b>All moments</b>; read <b>What was happening</b>; replay it. Write a claim–evidence–reasoning paragraph: what limited resource or change drove it, which traits won, which lost.'),
   ('Day 3 (optional)', '<b>Is it a good model?</b> Read the “It is a model” box and the visitor’s guide section <i>How close to real life?</i> Debate: what does the pond get right about evolution? What does it leave out?')],
  'Written argument (one page): “Explain how one living species in the pond came to exist, using at least three pieces of evidence from the pond: a gene or protein, an ancestry step, and a population change.”',
  'Lab data: ask students to find the energy and element checks in <b>History</b> → <b>Lab data</b> and explain why a fair simulation of life must never create matter or energy from nothing (links to HS-LS2-5, cycling of matter).', ('g7-story-point.jpg', '<b>A gene’s real story</b>: one letter changed in year 4, turning histidine into glutamine.')) + plan('Grades 7–12', 'Read a real gene: DNA, codons and mutations',
  'Each student picks an organism in any pond, follows one of its genes from DNA to protein, then traces the real changes that made the gene what it is today. Uses student guide Missions 1–5 (the Genetics track).',
  [('2 × 45–50 min', 'two periods'), ('Pairs', 'student guide + 1 device'), ('HS-LS1-1', 'HS-LS3-2 · MS-LS3-1')],
  ['explain how the order of DNA letters sets the order of amino acids in a protein;',
   'use a codon wheel to translate a messenger strand, including start and stop codons;',
   'tell apart swapped-letter, silent, new-stop and frameshift mutations and predict their effect;',
   'read a real mutation history and explain which kinds of change matter most.'],
  [('Day 1 · 10 min', '<b>Mission 1.</b> Each pair picks an organism and fills in the field card. Play scenes 1–3 of <b>Watch how this gene works</b> for the class.'),
   ('Day 1 · 15 min', '<b>Mission 2.</b> Pairs copy the first six codons of one of their organism’s genes and write the messenger copy.'),
   ('Day 1 · 20 min', '<b>Mission 3.</b> Pairs decode the six codons with the wheel or table and check against <b>The protein it makes</b>. The pond is the answer key.'),
   ('Day 2 · 15 min', '<b>Mission 4.</b> Four practice puzzles on the example gene (answers at the end of this guide). Compare: which change did the most damage, and why?'),
   ('Day 2 · 25 min', '<b>Mission 5.</b> Predict, then watch scene 6 for their gene and record each real change. Pool the class data: what share of letter changes were silent?'),
   ('Day 2 · 5 min', 'Wrap-up: “Most changes do little or harm. Why does evolution still work?”')],
  'Exit ticket: “A letter is lost near the start of a gene. Explain, using the word codon, why the protein is likely to stop working.”',
  'Students pick a different gene in another species, watch its real story and report one change: what changed, when, and whether the protein changed.', ('g7-story-shift.jpg', '<b>Scene 6</b>, letters added: everything after is read in new groups of three. Every gene has its own history.')) + plan('AP Biology · IB · intro college', 'Chance or necessity? A seed experiment',
  'Is evolution predictable? Groups grow their own ponds from chosen seeds and compare the results. Ponds with the same seed turn out identical; ponds with different seeds show how much depends on chance mutations and how much on the environment.',
  [('1 period', '+ a week of check-ins'), ('Groups of 3–4', '1 computer each'), ('AP Units', '3 · 6 · 7 · 8')],
  ['design a controlled comparison and state a testable question about evolution;',
   'collect and compare data across replicate and non-replicate runs;',
   'distinguish contingency (chance mutations) from convergence (similar solutions to the same environment);',
   'relate observed metabolisms to cellular energetics (Unit 3), gene expression and mutation (Unit 6), natural selection (Unit 7) and population and community change (Unit 8).'],
  [('10 min', 'Pose the question: “If we restarted the tape of life, would it come out the same?” (S. J. Gould). Introduce seeds: the same seed on the same version grows the same pond.'),
   ('15 min', '<b>Set up.</b> Each group opens <code>' + S + '/watch</code> → <b>Start a new pond</b>. Two groups use the <b>same seed</b> (the control); the rest press <b>New number</b> for different seeds. Everyone records their seed. Set speed to <b>Max</b>, and in Chrome or Edge choose a saves folder so the pond is kept.'),
   ('15 min', '<b>Predictions.</b> Groups predict: which ability will appear first after the starting ones? Will oxygen-making photosynthesis appear? When?'),
   ('Check-ins', 'Over the week, leave the tabs running (school or home computers) and record at the same pond years: number of colonies, number of species, current era, the first appearance of each new ability (<b>History</b> → <b>All moments</b> lists firsts).'),
   ('Final 30 min', '<b>Compare.</b> Pool data in a class table. Did the same-seed ponds match? Which events happened in most ponds (convergence), and which in only one (contingency)? Discuss the live pond, Pond 8, as one more example.')],
  'Short report in the format of a lab write-up: question, method (seeds, speed, years sampled), results table, and a conclusion that uses the terms contingency, convergence and selection pressure.',
  'Use the Seed experiment lab sheet. Set an endpoint year N your computers can reach; <b>year 5 to 10</b> suits most classes. A small 4-core PC covers 2 to 4.5 pond years an hour; time yours for 30 minutes first. Then pool results across classes (aim for 15+ ponds); a lost pond can be regrown from its seed.', ('cp-history.jpg', '<b>History</b> of a pond: colonies over time with its eras shaded. Each seed gives its own.')) + f"""
<section class='chapter'><div class='kicker'>Any grade</div><h1>Pond journal</h1>
<p class='lede'>A few minutes in every class for a week or more. Students keep a running record of the live pond and graph it at the end.</p>
<ul><li><b>Mind the speed.</b> The live pond passes 40 to 110 pond years a day, and a species often lasts only a few years. Check once a day for a week, or in every class, and follow <b>ways of living</b> (swimmers, light-catchers) as well as named species. To follow one species closely, use the classroom pond: record it, run it forward for a few minutes at Max, and record again.</li>
<li>Each time, record: date, pond year, total colonies, number of living species, the biggest species and its share, the current era.</li>
<li>Note any new moments since last time (<b>History</b> → <b>All moments</b>).</li>
<li>Before a known change, ask for predictions. Vents in the pond strengthen, fade and shut down on a schedule set by the seed, and the pond’s event history shows when they do; a vent shutting down is a natural experiment in losing a food supply.</li>
<li>At the end, graph colonies and species over pond years and write up the biggest change.</li></ul>
<h2>Three natural experiments</h2>
<ul><li><b>A storm.</b> Storms are real in the pond: they dim the sunlight, lightning makes nitrate, and rain washes phosphate and iron in from the banks. Before a storm (watch the sky), note the sunlight, nitrate and phosphate in the readings panel (open <b>More ▾</b>, then <b>Show numbers</b>) and magnifier, and what the panel says is <b>holding growth back</b>; check again during and a day after. Which colonies dip, and which do well?</li>
<li><b>Pond 6 and Pond 7.</b> Both grew from the same seed; only the engine differed (Pond 7 had weather). Evolution took different paths: methane eaters filled Pond 6 and hydrogen eaters filled Pond 7. In year 210 the same iron-rich vent opened in both, iron made phosphate too scarce for cells to grow, and life died out (around year 216 in Pond 6, year 214 in Pond 7). Compare the two story pages: what was the same, what differed, and why did neither path save them?</li>
<li><b>Pond 8 and dormancy.</b> In the live pond, cells can evolve a protein that lets a few of a starving colony’s cells shut down and wait, as real bacteria do. It slows growth a little. Predict when natural selection would favor it, then look in <b>Life forms</b> → <b>Dormant</b> to see which species have shut down and how long they have waited.</li></ul>
<h2>How a gene works</h2>
<p>Open any colony, tap its DNA strip, pick a gene and press <b>Watch how this gene works</b>: six short animated scenes, built from that gene’s real letters, show reading, building and folding a protein, growing and dividing, a copying slip and the gene’s real history. Grades 3–5 can stop after the first scene; grades 6–8 can follow one codon to its amino acid; high school and AP can compare scene 5 (a made-up slip) with scene 6 (the gene’s real changes), which shows each change before and after, including frameshifts, DNA taken in from other cells and changes to how strongly the gene is read. The lesson <i>Read a real gene</i> and student guide Missions 2–5 are built on it.</p>
<figure style='width:64%;margin:6pt auto'><img class='shot' src='img/g7-tu.jpg'><figcaption><b>Scene 2</b>: the messenger copy, with the T → U note. The pond’s engine reads genes straight into protein; the messenger is shown because real cells use it.</figcaption></figure>
<h2>Where the pond simplifies</h2>
<ul><li>Each dot is a colony of identical cells, not one cell; the pond is two-dimensional and tiny; time runs thousands of times faster than on Earth.</li>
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
<p>Email <b>hello@primordialpond.com</b> — feedback from classrooms is very welcome. The full documentation, visitor’s guide and student guide are linked from <code>{S}</code>. Earlier editions of every guide stay available at <code>{S}/docs/archive/</code>, so a lesson planned with an older edition still works. What the site does and does not keep about visitors is at <code>{S}/privacy</code>.</p>
</section>


<section class='chapter'><div class='kicker'>Student guide</div><h1>Teaching with the student guide</h1>
<p class='lede' style='font-size:10.4pt;margin-bottom:6pt'>The student guide works with any pond. The classroom pond is the easiest choice: each student picks an organism in Mission 1 and can return to the same species in every mission. Only the practice puzzles in Mission 4 use a fixed example gene.</p>
<table class='tbl' style='font-size:8.8pt'><tr><th>Track</th><th>Missions</th><th>Time</th><th>Standards</th></tr>
<tr><td class='fn'>Genetics</td><td>1 → 5</td><td>4–5 periods</td><td>MS-LS3-1, HS-LS1-1, HS-LS3-2; AP Bio Unit 6</td></tr>
<tr><td class='fn'>Evolution</td><td>1, 6, 7, 8</td><td>3 periods + journal check-ins</td><td>MS-LS4-4, MS-LS4-6, HS-LS4-1, -2, -4; AP Bio Unit 7</td></tr>
<tr><td class='fn'>Short on time</td><td>1, 2–3, 7</td><td>2–3 periods</td><td>MS-LS3-1, MS-LS4-4</td></tr></table>
<p class='small'>Grades 6–7: Missions 1, 6, 7, 8 and the Mission 4 puzzles. Grades 8–10: either track. AP: add the Challenge boxes.</p>
<h3>Points to make before students start</h3>
<ul style='font-size:9pt;line-height:1.4'>
<li><b>Coding strand.</b> The pond shows each gene’s coding strand. The messenger matches it with U for T, because the copier reads the opposite (template) strand. Students taught “TAC → AUG” will be checking template-strand pairing; both are right.</li>
<li><b>Species.</b> These cells copy themselves without mating, so “can they interbreed” does not apply. The program names a species once several colonies share a new set of abilities.</li>
<li><b>Amino-acid types.</b> The pond groups glycine and proline with the polar (water-loving) amino acids; many textbooks list them as nonpolar. Either is defensible; accept both.</li>
<li><b>Mutations are random.</b> The Mission 6 challenge (did an ability appear before or after it was needed?) is designed to surface the misconception that cells mutate on purpose.</li>
<li><b>Pond choice.</b> Use the classroom pond for Missions 1 to 7. For the journal (Mission 8), use the live pond daily for a week, or run the classroom pond forward. School computers may clear a pond students start themselves.</li>
<li><b>Printing.</b> The guide reads in black and white. Skip the cover page to save toner.</li>
<li><b>Sharing.</b> Students are not asked to post online; you can send class finds to hello@primordialpond.com.</li></ul>
<h3>Common mistakes</h3>
<ul style='font-size:9pt;line-height:1.4'><li>Reading codons from the wrong starting letter: always start at ATG.</li><li>Forgetting T → U before using the wheel.</li><li>Calling every substitution “silent”: silent means the amino acid is unchanged.</li><li>Recording promoter (“before the gene”) changes as protein changes: they change how much protein is made.</li></ul>
<h3>Claim, evidence, reasoning: a four-point guide (Mission 7)</h3>
<table class='tbl' style='font-size:8.2pt'><tr><th>Points</th><th>The answer…</th></tr>
<tr><td class='fn'>4</td><td>makes a clear claim; cites at least two pieces of evidence with pond years (a trait and an environmental factor); explains with natural selection or limiting resources; considers another explanation.</td></tr>
<tr><td class='fn'>3</td><td>clear claim, one piece of dated evidence, reasoning that links the trait to survival.</td></tr>
<tr><td class='fn'>2</td><td>claim with evidence but no reasoning, or reasoning without evidence from the pond.</td></tr>
<tr><td class='fn'>1</td><td>a claim only.</td></tr></table>
</section>
<section class='chapter'><div class='kicker'>Answer key</div><h1>Student guide answers</h1>
<p class='lede'>Most answers come from each student’s own organism: check them against <b>The protein it makes</b> in the gene panel. Fixed answers are below.</p>
<h3>Mission 2 example</h3><p>DNA <code>ATG GCA GAA AGT CTA ACA</code> → messenger <code>AUG GCA GAA AGU CUA ACA</code>.</p>
<h3>Mission 3</h3><p>The first amino acid is always <b>M</b> (methionine), type N. The rest must match the first letters of <b>The protein it makes</b>. The example gene decodes to <b>M A E S L T E V N Q V L S</b>, then stop (UGA).</p>
<h3>Mission 4 · practice puzzles</h3>
<table class='tbl'><tr><th>Puzzle</th><th>What changed</th><th>New protein</th><th>DNA · protein</th></tr>
<tr><td class='fn'>A</td><td>Codon 5: CTA → CCA (letter 14, T → C)</td><td>M A E S P T E V N Q V L S<br>leucine (N) → proline (P)</td><td>Substitution · missense</td></tr>
<tr><td class='fn'>B</td><td>Codon 7: GAA → GAG (letter 21, A → G)</td><td>Unchanged: both are glutamate</td><td>Substitution · silent</td></tr>
<tr><td class='fn'>C</td><td>Codon 10: CAG → TAG (letter 28, C → T)</td><td>M A E S L T E V N (9 amino acids)</td><td>Substitution · nonsense</td></tr>
<tr><td class='fn'>D</td><td>A C inserted after codon 3</td><td>M A E Q S N R S Q P G T I V … no stop in the letters shown</td><td>Insertion · frameshift</td></tr></table>
<p class='small'>Challenge: the third letter of a codon is most often safe to change. ATG and TGG have no silent change. To make a nonsense change, a codon must be one letter away from TAA, TAG or TGA (for example CAG → TAG).</p>
<h3>Missions 5 and 6 · challenges</h3>
<ul style='font-size:9.4pt'><li><b>Pooled data.</b> Expect more silent changes than the roughly one in four expected from random swaps: harmful changes tend to die out, so the colonies still alive carry fewer of them.</li>
<li><b>Generations per change</b> is only the changes kept in that family line. Many more mutations happened in lines that died out.</li>
<li><b>Random or needed?</b> Abilities appear by chance, sometimes long before or after the event they would help with; selection then decides whether they spread.</li></ul>
</section>
<section class='chapter'><div class='kicker'>Answer key</div><h1>The classroom pond</h1>
<p class='lede'>The classroom pond is Pond 7 at year 35, day 15. It opens at the same moment for everyone and starts paused, so these figures match every screen until ▶ is pressed.</p>
<div class='two'><div><ul style='font-size:9.4pt'><li><b>4,000 colonies</b>, 3,596 strains, 15 living species, 68 in the fossil record.</li>
<li><b>Era:</b> the age of virus-proof cells, since year 31. There are six eras in all.</li>
<li><b>Limiting resource:</b> phosphate, for about half of all colonies. The line appears a few seconds after ▶ is pressed.</li>
<li><b>Oxygen:</b> none. <b>Light, heat and food</b> can be checked in the <b>Water</b> menu.</li></ul></div>
<div><ul style='font-size:9.4pt'><li><b>Family tree:</b> <i>H. immunis</i> branched from <i>H. natans sentiens</i>, which branched from <i>H. rubra sentiens</i> (now down to one colony).</li>
<li><b>First member.</b> At the opening moment, <b>Life forms</b> → <b>Living</b> → <i>H. immunis</i> → <b>Inspect a member</b> opens strain #1456804: 19 genes, 5,327 letters, a tail, an eyespot and virus memory. It is a good shared example.</li></ul></div></div>
<table class='tbl' style='font-size:8.6pt'><tr><th>Species (all <i>Hydrogenovora</i>)</th><th>Colonies</th><th>Share</th><th>What sets it apart</th><th>Where most are</th></tr>
<tr><td class='fn'><i>immunis</i></td><td>2,294</td><td>57%</td><td>remembers viruses; swims</td><td>all through the basin</td></tr>
<tr><td class='fn'><i>natans sentiens</i></td><td>950</td><td>24%</td><td>swims and senses, but no virus memory</td><td>all through the basin</td></tr>
<tr><td class='fn'><i>immunis natans</i></td><td>400</td><td>10%</td><td>virus memory, and can use nitrate</td><td>all through the basin</td></tr>
<tr><td class='fn'><i>immunis stratosa</i></td><td>165</td><td>4%</td><td>virus memory; builds mats on the floor</td><td>the shallow shelf, far left</td></tr>
<tr><td class='fn'><i>immunis fermentans</i></td><td>71</td><td>2%</td><td>virus memory; builds mats</td><td>the edge of the shelf</td></tr>
<tr><td class='fn'><i>fermentans saprophila</i></td><td>65</td><td>2%</td><td>no virus memory; can use nitrate</td><td>the basin</td></tr>
<tr><td class='fn'><i>colonialis immunis</i></td><td>37</td><td>0.9%</td><td>cells stay stuck together in clumps</td><td>the basin</td></tr></table>
<p style='font-size:9.4pt'>All seven were measured taking in hydrogen and CO₂ and giving off methane. Eight more species have between one and eight colonies each.</p>
<h3>Model answer · claim, evidence, reasoning</h3>
<p style='font-size:9.4pt'><b>Claim:</b> <i>H. immunis</i> is doing well because it can remember viruses. <b>Evidence:</b> in year 35 it has 2,294 colonies (57%), more than twice as many as <i>H. natans sentiens</i> (950), the species it branched from, which has no virus memory; cells with virus memory passed half of all colonies in year 32. <b>Reasoning:</b> viruses kill colonies, so colonies whose DNA lets them cut up a virus leave more copies. <b>Another explanation:</b> chance also plays a part, and other changes spread at about the same time. Running the pond on would test it.</p>
<p style='font-size:9.4pt'><b>A question to extend it.</b> Virus memory shows up on two branches: in <i>H. immunis</i> (year 19), and again in <i>H. immunis natans</i> (year 31), whose parent species did not have it. Did it evolve twice, or was the gene passed between cells? Students can look for “DNA swapped in” in each one’s <b>Ancestry</b> and gene story.</p>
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
<p class='q'>5. Sketch: two creatures from the pond, labeled</p><div class='box'></div>
</section>
</body></html>"""
open('./teach.html', 'w').write(H)
print('ok')
