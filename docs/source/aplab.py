# Primordial Pond — Seed experiment lab sheet (AP Biology / IB / intro college). Works with any seeds and any dates.
import datetime, sys
sys.path.insert(0, '.')
src = open('./build.py').read()
exec(src[:src.index('H = f"""')])
today = datetime.date.today().strftime('%B %-d, %Y')
S = SITE.split('//')[1]
EDITION = 'Edition 2'
def lines(n): return "<div class='line'></div>" * n
def table(cols, rows, h=19, fs=8.6):
    th = ''.join(f"<th style='width:{w}'>{c}</th>" for c, w in cols)
    return f"<table class='tbl' style='font-size:{fs}pt'><tr>{th}</tr>" + ''.join("<tr>" + ''.join(f"<td style='height:{h}pt'></td>" for _ in cols) + "</tr>" for _ in range(rows)) + "</table>"

CHK = ['Organic eaters', 'Scavengers', 'Swimming', 'Light-catching pigment', 'Sensing', 'Gene swapping', 'Methane makers', 'The first predator', 'Viruses', 'Water-splitting photosynthesis']
def cls_table(rows=10):
    th = "<th style='width:13%'>Seed</th><th style='width:8%'>Year reached</th>" + ''.join(f"<th style='text-align:center'>{k+1}</th>" for k in range(len(CHK)))
    tr = ''.join("<tr>" + "<td style='height:17pt'></td>" * (2 + len(CHK)) + "</tr>" for _ in range(rows))
    sm = ''.join(f"<tr><td class='fn' colspan='2'>{t}</td>" + "<td></td>" * len(CHK) + "</tr>" for t in ['k / n by year N', 'Median first year', 'Earliest – latest'])
    return f"<table class='tbl' style='font-size:8pt'><tr>{th}</tr>{tr}{sm}</table>"
H = f"""<!DOCTYPE html><html><head><meta charset='utf-8'><title>Primordial Pond — Seed Experiment Lab</title><style>{CSS}
body {{ font-size: 9.6pt; }} .line {{ border-bottom: 0.7pt solid #8aa3a0; height: 17pt; }}
.nm {{ font-size: 9pt; color: #3c5257; margin: 0 0 6pt; }} .nm u {{ display: inline-block; border-bottom: 0.7pt solid #8aa3a0; height: 11pt; margin: 0 10pt 0 3pt; text-decoration: none; }}
.header {{ background: linear-gradient(120deg, #0f3d3a, #1d6a62); color: #fff; border-radius: 8pt; padding: 10pt 14pt; margin-bottom: 8pt; }} .header h1 {{ color: #fff; margin: 0; font-size: 20pt; }} .header p {{ margin: 2pt 0 0; color: #cfe9e3; font-size: 9.6pt; }}
.q {{ font-weight: 650; color: #0f3d3a; margin: 8pt 0 2pt; }} h2 {{ font-size: 12.5pt; margin: 11pt 0 4pt; }}
.chk {{ columns: 2; font-size: 9pt; margin: 2pt 0 6pt; padding-left: 18pt; }}
.f {{ display: inline-block; border-bottom: 0.7pt solid #8aa3a0; height: 12pt; vertical-align: bottom; }}
</style></head><body>
<section>
<div class='header'><h1>Chance or necessity? A seed experiment</h1><p>Primordial Pond · lab sheet for AP Biology, IB and intro college · {EDITION}</p></div>
<p class='nm'>Names <u style='width:220pt'></u> Group <u style='width:40pt'></u> Date <u style='width:70pt'></u></p>
<p style='font-size:9pt;line-height:1.42'><b>Background.</b> If we could replay the history of life, would it come out the same? Stephen Jay Gould argued that chance events (<b>contingency</b>) would send it somewhere different each time. Simon Conway Morris argued that the same solutions would keep turning up because they work (<b>convergence</b>). Every Primordial Pond grows from a <b>seed number</b> that fixes its random numbers: the mutations, the weather and the vents. The same seed on the same engine version replays the same chance events, like rewatching a recording. That does not mean evolution is fixed; it lets you rerun history with fresh chance by changing the seed. Ponds start from one of two similar hydrogen-eating microbes, set by the seed, so abilities that keep appearing are strictly <i>parallel</i> evolution.</p>
<h2 style='margin-top:6pt'>1 · Question and hypothesis</h2>
<p class='q'>Question: “When history is replayed with different chance events, how often do the same abilities evolve, and in the same order?” (or write your own)</p>{lines(1)}
<p class='q'>Hypothesis and prediction: which abilities will evolve in most ponds by year N? Which will be rare? Will the order be the same?</p>{lines(2)}
<h2 style='margin-top:6pt'>2 · Method</h2>
<ol style='font-size:9pt;line-height:1.42;margin-bottom:4pt'><li>Your teacher sets the <b>endpoint year N</b> (for example year 30) so every pond is compared at the same point.</li>
<li>Open <b>{S}/watch</b> → <b>Start a new world</b>. Use the seed shown, or <b>New number</b>. If your computer can handle it, run 2–3 ponds in separate tabs. Record each seed and the engine version (shown under the title).</li>
<li>Set <b>Speed</b> to <b>Max</b>. In Chrome or Edge choose a saves folder; otherwise press <b>Download a backup</b> before closing. A pond runs only while its tab is open. If your pond is lost, your teacher can regrow the same seed.</li>
<li>At year N, open <b>History</b> → <b>All moments</b>. For each ability on the checklist, record the pond year of its first appearance, or “—” for not by year N. Then check <b>Life forms</b>: is it still present?</li>
<li>Enter your results in the class spreadsheet. The class aims for 15 or more ponds.</li></ol>
<p class='q' style='margin-top:4pt'>Ability checklist (as named in All moments):</p>
<ol class='chk'>{''.join(f'<li>{c}</li>' for c in CHK)}</ol>
<p style='font-size:9pt'><b>Variables.</b> Varied: the chance history (seed). Measured: whether and when each ability appears, and whether it persists. Also set by the seed: first microbe and first vent strength (record both). Held constant: rules, engine version <span class='f' style='width:40pt'></span>, endpoint year N <span class='f' style='width:30pt'></span>.</p>
<p style='font-size:9pt'><b>Optional demo:</b> two groups run the <i>same</i> seed on different computers. Compare the clock time to reach year N with the pond-year history. What does this show about the right time axis?</p>
</section>

<section class='chapter'>
<p class='nm'>Names <u style='width:220pt'></u></p>
<h2 style='margin-top:0'>3 · Our ponds</h2>
<table class='tbl' style='font-size:8.4pt'><tr><th style='width:16%'>Seed</th><th style='width:9%'>Year reached</th>{''.join(f"<th style='text-align:center'>{k+1}</th>" for k in range(len(CHK)))}<th style='width:16%'>First three, in order</th></tr>
{''.join("<tr><td style='height:20pt'></td><td></td>" + "<td></td>" * len(CHK) + "<td></td></tr>" for _ in range(3))}
<tr><td class='fn' colspan='2'>Still present at N? (✓)</td>{"<td></td>" * len(CHK)}<td></td></tr></table>
<p class='small'>Numbers 1–{len(CHK)} are the checklist abilities. Write the first-appearance year, or — if not by year N.</p>
<h2>4 · Class results</h2>
<p>One row per pond, from the class spreadsheet. In the summary rows, <b>k / n</b> is the number of ponds that evolved the ability by year N out of all ponds.</p>
{cls_table(12)}
<p class='small'>The live pond is a single pond on a different timeline: use it for discussion, not in this table.</p>
</section>

<section class='chapter'>
<p class='nm'>Names <u style='width:220pt'></u></p>
<h2 style='margin-top:0'>5 · Analysis</h2>
<p class='q'>a. Which abilities evolved in at least 80% of ponds by year N? Which in 20% or fewer? How confident are you with your class’s n, and how would n = 30 change that?</p>{lines(3)}
<p class='q'>b. For the most common ability, give the median and the range of its first-appearance year. Is <i>whether</i> it appears more repeatable than <i>when</i>?</p>{lines(3)}
<p class='q'>c. Compare the first three new abilities in each pond. How many ponds share the same order? Did any ability appear and then disappear? Explain using selection and drift.</p>{lines(3)}
<p class='q'>d. For one common ability, give evidence that selection favored it (for example, its share of colonies rising after it appeared), not just a reason it might help.</p>{lines(2)}
<p class='q'>e. Mutations are random, yet some outcomes repeat. Explain how both can be true. Consider shared ancestry and which changes are easy to reach by mutation.</p>{lines(2)}
<p class='q'>f. Limitations: name two ways this model differs from real early life (for example, mutation runs about a million times faster) and how each affects your conclusion.</p>{lines(2)}
<h2>6 · Conclusion (claim, evidence, reasoning)</h2>
<p>Answer the question with data from your tables (hand in pages 2–3). Use <i>contingency</i>, <i>convergence</i> (or <i>parallel evolution</i>) and <i>selection pressure</i>.</p>{lines(4)}
</section>
</body></html>"""
open('./aplab.html', 'w').write(H)
print('ok')
