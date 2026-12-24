# Primordial Pond — Student guide: illustrated activities and worksheets. Uses the shared styles in build.py and the gene helpers in gene_bits.py.
import datetime, sys
sys.path.insert(0, '.')
from gene_bits import *
src = open('./build.py').read()
exec(src[:src.index('H = f"""')])
today = datetime.date.today().strftime('%B %-d, %Y')
S = SITE.split('//')[1]
EDITION = 'Edition 4'

def mark(n, x, y):   # numbered marker over a screenshot, x/y in % of the picture
    return f"<span class='mk' style='left:{x}%;top:{y}%'>{n}</span>"

def codons(s):  # DNA letters in groups of three as plain text
    return ' '.join(s[i:i+3] for i in range(0, len(s), 3))

ICON_COPY = """<svg viewBox='0 0 120 70'><circle cx='26' cy='35' r='20' fill='#57c2a8'/><path d='M50 35 h16' stroke='#0f3d3a' stroke-width='3' marker-end='url(#ah)'/>
<circle cx='86' cy='24' r='13' fill='#57c2a8'/><circle cx='100' cy='48' r='13' fill='#57c2a8'/>
<defs><marker id='ah' viewBox='0 0 10 10' refX='6' refY='5' markerWidth='5' markerHeight='5' orient='auto'><path d='M0 0 L10 5 L0 10 z' fill='#0f3d3a'/></marker></defs></svg>"""
ICON_CHANGE = f"""<svg viewBox='0 0 120 70'>{''.join(f"<rect x='{8+i*18}' y='26' width='15' height='18' rx='3' fill='{COL[c]}'/><text x='{15.5+i*18}' y='39.5' font-size='11' font-weight='700' text-anchor='middle' fill='#06141b' font-family='Inter'>{c}</text>" for i, c in enumerate('GATCAG'))}
<rect x='59' y='22' width='21' height='26' rx='4' fill='none' stroke='#e9a23b' stroke-width='2.5'/><text x='69.5' y='16' font-size='10' text-anchor='middle' fill='#b9771b' font-family='Inter' font-weight='700'>C → A</text></svg>"""
ICON_SURVIVE = """<svg viewBox='0 0 120 70'><circle cx='60' cy='60' r='26' fill='#f0a64a' opacity='.35'/><circle cx='60' cy='62' r='8' fill='#f0a64a'/>
<circle cx='42' cy='38' r='11' fill='#57c2a8'/><circle cx='76' cy='34' r='11' fill='#57c2a8'/><circle cx='22' cy='16' r='9' fill='#a9b7b5'/><circle cx='100' cy='14' r='9' fill='#a9b7b5'/>
<path d='M15 9 l14 14 M29 9 l-14 14' stroke='#7b8b89' stroke-width='2'/></svg>"""

STYLE = """
.beads { display: inline-flex; flex-wrap: wrap; vertical-align: middle; } .beads .bd i { display: inline-block; width: var(--bs); height: calc(var(--bs) * 1.18); line-height: calc(var(--bs) * 1.18); border-radius: 2.5pt; text-align: center; font-style: normal; font-weight: 700; font-size: calc(var(--bs) * 0.66); color: #06141b; }
.beads .bd.hi i { outline: 1.6pt solid #e9a23b; outline-offset: 1pt; }
.beads .bd i.blank, .aas i.blank { background: #fff !important; border: 0.8pt dashed #8aa3a0; }
.aas { display: inline-flex; gap: 2.5pt; flex-wrap: wrap; vertical-align: middle; } .aas i { display: inline-block; width: var(--as); height: var(--as); line-height: var(--as); border-radius: 50%; text-align: center; font-style: normal; font-weight: 700; font-size: calc(var(--as) * 0.55); color: #06141b; }
.pic { position: relative; } .pic img { width: 100%; display: block; border-radius: 6pt; }
.mk { position: absolute; width: 17pt; height: 17pt; margin: -8.5pt 0 0 -8.5pt; border-radius: 50%; background: #e9a23b; color: #fff; font-weight: 800; font-size: 9.5pt; line-height: 17pt; text-align: center; box-shadow: 0 0 0 2pt #fff; }
.keyl { counter-reset: k; list-style: none; padding: 0; margin: 4pt 0 0; columns: 2; column-gap: 16pt; font-size: 8.8pt; line-height: 1.38; } .keyl li { display: inline-block; width: 100%; break-inside: avoid; margin-bottom: 2.5pt; padding-left: 21pt; position: relative; }
.keyl li b.n { position: absolute; left: 0; top: 0; width: 15pt; height: 15pt; border-radius: 50%; background: #e9a23b; color: #fff; font-size: 8.5pt; text-align: center; line-height: 15pt; }
.cards { display: flex; gap: 10pt; margin: 8pt 0 6pt; } .card { flex: 1; background: #f1f8f6; border-radius: 8pt; padding: 8pt 10pt 9pt; } .card svg { width: 100%; height: 40pt; } .card h4 { margin: 2pt 0 2pt; font-size: 11pt; } .card p { font-size: 9pt; margin: 0; color: #3c5257; }
.task { border: 1.2pt solid #2a9d8f; border-radius: 8pt; padding: 8pt 11pt 6pt; margin: 9pt 0; page-break-inside: avoid; }
.task > .tt { display: inline-block; background: #2a9d8f; color: #fff; font-weight: 700; font-size: 8pt; letter-spacing: 1.2pt; text-transform: uppercase; padding: 1.5pt 7pt; border-radius: 4pt; margin-bottom: 4pt; }
.line { border-bottom: 0.7pt solid #9fb3b0; height: 19pt; } .box { border: 0.8pt solid #9fb3b0; border-radius: 6pt; }
.row { display: flex; align-items: center; gap: 8pt; margin: 4pt 0; } .row .lab { width: 64pt; font-size: 8.6pt; font-weight: 650; color: #2b6f68; text-transform: uppercase; letter-spacing: 0.5pt; }
.puz .row .lab { width: 50pt; } .puz { border: 0.8pt solid #c9d6d3; border-radius: 8pt; padding: 7pt 10pt; margin: 0 0 9pt; page-break-inside: avoid; } .puz h4 { margin: 0 0 4pt; }
.fill { display: inline-block; border-bottom: 0.7pt solid #9fb3b0; min-width: 120pt; height: 13pt; vertical-align: bottom; }
.chk { display: inline-block; width: 9pt; height: 9pt; border: 0.9pt solid #2a9d8f; border-radius: 2pt; margin-right: 4pt; vertical-align: -1pt; }
.legend span { display: inline-flex; align-items: center; gap: 3pt; margin-right: 10pt; font-size: 8.6pt; } .legend i { width: 9pt; height: 9pt; border-radius: 50%; display: inline-block; }
.wheel { width: 4.6in; margin: 0 auto; display: block; }
.grid svg { width: 100%; }
"""
LEGEND = "<div class='legend'>" + ''.join(f"<span><i style='background:{KCOL[k]}'></i>{t}</span>" for k, t in [('oily', 'oily'), ('pos', '+ charged'), ('neg', '− charged'), ('wat', 'water-loving'), ('stop', 'stop')]) + "</div>"

def grid_svg(cols=12, rows=6):
    w, h = 600, 200; cw, rh = w / cols, h / rows
    g = [f"<svg viewBox='-46 -8 {w+56} {h+40}' font-family='Inter'>"]
    for i in range(cols + 1): g.append(f"<line x1='{i*cw:.1f}' y1='0' x2='{i*cw:.1f}' y2='{h}' stroke='#d4e2df' stroke-width='1'/>")
    for j in range(rows + 1): g.append(f"<line x1='0' y1='{j*rh:.1f}' x2='{w}' y2='{j*rh:.1f}' stroke='#d4e2df' stroke-width='1'/>")
    g.append(f"<line x1='0' y1='{h}' x2='{w}' y2='{h}' stroke='#0f3d3a' stroke-width='2'/><line x1='0' y1='0' x2='0' y2='{h}' stroke='#0f3d3a' stroke-width='2'/>")
    g.append(f"<text x='{w/2}' y='{h+28}' font-size='13' text-anchor='middle' fill='#0f3d3a' font-weight='600'>Pond year →</text>")
    g.append(f"<text x='-30' y='{h/2}' font-size='13' text-anchor='middle' fill='#0f3d3a' font-weight='600' transform='rotate(-90 -30 {h/2})'>My species (% of all life) →</text></svg>")
    return ''.join(g)

P = PUZ
EX = GENE[:18]
TYPEKEY = [('oily', 'N', 'nonpolar (oily)'), ('wat', 'P', 'polar (water-loving)'), ('pos', '+', 'positive charge'), ('neg', '−', 'negative charge'), ('stop', '■', 'stop')]
LEGEND = "<div class='legend'>" + ''.join(f"<span><i style='background:{KCOL[k]}'></i><b>{c}</b> {t}</span>" for k, c, t in TYPEKEY) + "</div>"
NAME = "<span class='nm'>Name <u style='width:150pt'></u> Date <u style='width:64pt'></u></span>"
def boxes_row(label, n, size=15): return f"<div class='row'><span class='lab'>{label}</span>{blanks(n, size=size)}</div>"
def stuck(t): return f"<div class='stuck'><b>If your pond is different:</b> {t}</div>"
def plain(s):   # DNA as numbered codons, black letters on white, for black-and-white printing
    out = ''
    for k in range(0, len(s), 3):
        c = s[k:k+3]
        out += f"<span class='cd'><span class='l'>{c}</span><span class='n'>{k//3+1}</span></span>"
    return f"<span class='cds'>{out}</span>"
def grid_table():   # standard codon table, messenger letters
    U = 'UCAG'; h = "<table class='ctab'><tr><th></th>" + ''.join(f"<th>{b}</th>" for b in U) + "<th></th></tr>"
    for a in U:
        for k, c in enumerate(U):
            h += "<tr>" + (f"<th rowspan='4' class='side'>{a}</th>" if k == 0 else '')
            for b in U:
                cod = a + b + c; aa = CODE[cod.replace('U', 'T')]
                h += f"<td style='background:{KCOL[kind(aa)]}{'' if aa=='*' else '55'}'><span class='cc'>{cod}</span> {'■ stop' if aa=='*' else aa + ' ' + THREE[aa]} <b>{TYPE[kind(aa)]}</b></td>"
            h += f"<th class='side'>{c}</th></tr>"
    return h + "</table>"
def kinds_q(): return "<div class='kq'><span><b>DNA:</b> <span class='chk'></span>substitution <span class='chk'></span>insertion <span class='chk'></span>deletion</span><span><b>Protein:</b> <span class='chk'></span>silent <span class='chk'></span>missense <span class='chk'></span>nonsense (stop) <span class='chk'></span>frameshift</span></div>"

H = f"""<!DOCTYPE html><html><head><meta charset='utf-8'><title>Primordial Pond — Student Guide</title><style>{CSS}{STYLE}
.ex {{ background: #f6f9f8; border-radius: 6pt; padding: 5pt 9pt; margin: 4pt 0 6pt; font-size: 8.8pt; color: #3c5257; }} .ex b.t {{ color: #b9771b; text-transform: uppercase; letter-spacing: 0.8pt; font-size: 7.6pt; margin-right: 6pt; }}
.where {{ font-size: 9pt; color: #1f5f58; background: #e8f4f1; border-radius: 4pt; padding: 2pt 7pt; display: inline-block; margin: 0 0 6pt; }}
.nm {{ font-size: 8.4pt; color: #5a6e72; text-transform: none; letter-spacing: 0; font-weight: 400; }} .nm u {{ display: inline-block; border-bottom: 0.7pt solid #9fb3b0; height: 10pt; margin: 0 10pt 0 3pt; text-decoration: none; }}
.stuck {{ font-size: 8.6pt; color: #4e6266; border-top: 0.6pt dashed #b8c9c6; padding-top: 4pt; margin-top: 6pt; }}
.puz {{ padding: 4pt 9pt !important; margin-bottom: 5pt !important; }} .puz h4 {{ margin: 0 0 2pt !important; }} .puz .row {{ margin: 3pt 0 !important; }}
.cds {{ display: inline-flex; gap: 3pt; flex-wrap: wrap; }} .cd {{ display: inline-flex; flex-direction: column; align-items: center; }} .cd .l {{ font-family: 'DejaVu Sans Mono', monospace; font-size: 9.4pt; font-weight: 700; border: 0.7pt solid #9fb3b0; border-radius: 2pt; padding: 0 2pt; letter-spacing: 0.6pt; }} .cd .n {{ font-size: 6.4pt; color: #7b8d90; }}
.kq {{ font-size: 8pt; display: flex; flex-wrap: wrap; gap: 0 14pt; margin-top: 2pt; }}
.ctab {{ border-collapse: collapse; width: 100%; font-size: 7.4pt; line-height: 1.25; }} .ctab td {{ border: 0.6pt solid #fff; padding: 1pt 3pt; }} .ctab th {{ background: #0f3d3a; color: #fff; font-size: 9pt; padding: 2pt 4pt; }} .ctab th.side {{ width: 14pt; }} .ctab .cc {{ font-family: 'DejaVu Sans Mono', monospace; font-weight: 700; }}
.words {{ columns: 2; column-gap: 16pt; font-size: 8.8pt; line-height: 1.38; margin: 0; padding: 0; list-style: none; }} .words li {{ break-inside: avoid; margin-bottom: 2.5pt; }}
.goals li {{ margin-bottom: 1pt; }}
.wheel {{ width: 6.1in; margin: 0 auto; }}
.keyfig figure {{ margin: 0 0 6pt; }} .keyfig figcaption {{ font-size: 8.4pt; }}
</style></head><body>
<section class='cover'>{SVG_COVER}
<div class='inner'><div class='tag'>Student guide</div><h1>Primordial Pond</h1>
<div class='sub'>Pick a creature from a living pond, read its DNA, trace its family history and find the evidence for evolution yourself.</div></div>
<div class='foot'><div><b>Michael Day</b><br>developed with Claude (Anthropic) as co-developer</div><div style='text-align:right'>{EDITION} · {today}<br>{S}</div></div>
</section>

<section>
<div class='kicker'>Before you start</div><h1>How to use this booklet</h1>
<p class='lede'>You will choose one organism from the pond and follow it through every mission. Every mission works in any pond. You will each pick a different organism, so your answers will differ from your classmates’, and that is the point.</p>
<div class='two'><div>
<h3 style='margin-top:0'>Pick a track</h3>
<p style='margin:0 0 3pt'><b>Genetics:</b> Missions 1 → 5 (DNA, protein, mutations).<br><b>Evolution:</b> Missions 1, 6, 7, 8 (ancestry, survival, change over time).<br><b>Short on time:</b> Missions 1, 2–3 and 7.<br><b>Challenge:</b> the <i>Challenge</i> boxes in Missions 4, 5 and 6.</p>
<h3>I can…</h3><ul class='goals'><li>explain how the letters of DNA set the order of amino acids in a protein;</li><li>tell what kind of mutation happened and predict its effect;</li><li>use evidence from the pond to explain why a species does well or badly.</li></ul>
<h3>Good habits</h3><ul class='goals'><li>Write the <b>pond year</b> on every answer.</li><li>Work in pairs: one <b>navigator</b> at the screen, one <b>recorder</b>. Swap each mission.</li><li>Use the <b>classroom pond</b> unless your teacher says otherwise. It opens at the same moment every time, so your organism’s species is always there. Pressed ▶ by mistake? Press <b>Back to the start</b>.</li><li>The <b>live pond</b> moves very fast: most of its organisms change within a day.</li></ul>
</div><div>
<h3 style='margin-top:0'>Words to know</h3>
<ul class='words'>
<li><b>Colony</b>: one dot; a group of identical cells.</li><li><b>Species</b>: colonies that share the same set of abilities.</li>
<li><b>Strain</b>: colonies with exactly the same DNA.</li><li><b>DNA</b>: the cell’s instructions, written in four letters.</li>
<li><b>Gene</b>: one stretch of DNA that is a recipe for one protein.</li><li><b>Codon</b>: three letters in a row; each stands for one amino acid or for stop.</li>
<li><b>Amino acid</b>: one building block of a protein.</li><li><b>Protein</b>: a chain of amino acids that folds up and does a job.</li>
<li><b>Messenger (mRNA)</b>: a working copy of one gene.</li><li><b>Mutation</b>: a change in the DNA letters.</li>
<li><b>Frameshift</b>: letters added or lost, so the rest is read in new groups of three.</li><li><b>Ancestry</b>: the line of parents back to the first cell.</li>
<li><b>Natural selection</b>: colonies with helpful traits leave more copies.</li><li><b>Limiting resource</b>: what there isn’t enough of, so growth stops.</li></ul>
<h3>If you get stuck</h3>
<ul class='goals' style='font-size:9pt'><li><b>Lost your colony?</b> Life forms → Living → your species → <b>Inspect a member</b>. Any colony of the same species will do.</li><li><b>A panel won’t open?</b> Pause the pond (❚❚ at the bottom left), then tap again.</li><li><b>Your pond doesn’t have something?</b> Every mission has a line for that at the bottom.</li></ul>
</div></div>
<div class='callout'><b>How this pond is simpler than real life.</b> Each dot is a colony of identical cells. Mutations happen about a million times faster than in nature, so you can watch them. The program judges what a protein can do from its amino acids, not from its exact 3D shape. The rules are programmed, but no organism was designed: every ability evolved.</div>
</section>

<section class='chapter'>
<div class='kicker'>Start here</div><h1>Welcome to the pond</h1>
<p class='lede' style='margin-bottom:6pt'>This pond is set on the early Earth, about 4 billion years ago. Every dot is a colony of tiny cells, and all of them descend from one simple cell. Open <b>{S}/watch/?classroom</b> for the classroom pond, or use the pond your teacher chooses.</p>
<figure class='pic' style='width:70%;margin:12pt auto 18pt'><img src='img/cp-pond.jpg'>{mark(1, 92, -3)}{mark(2, 70, 16.4)}{mark(3, -3, 44.8)}{mark(4, -3, 78)}{mark(5, 62, 52)}{mark(6, 67.3, 86)}{mark(7, 6.8, 105)}{mark(8, 13, 105)}{mark(9, 21.5, 105)}{mark(10, 31.4, 105)}{mark(11, 40.7, 105)}{mark(12, 53.9, 105)}</figure>
<p class='small' style='text-align:center;margin:0 0 4pt'>The classroom pond a moment after pressing ▶. Other ponds look different.</p>
<ol class='keyl'>
<li><b class='n'>1</b><b>Pond date.</b> Write the year on every answer. Tap it to see more about the pond.</li>
<li><b class='n'>2</b><b>Latest event</b>, such as a vent surge or a storm.</li>
<li><b class='n'>3</b><b>The vent</b>: hot water at the bottom bringing food chemicals.</li>
<li><b class='n'>4</b><b>Holding growth back</b>: the limiting resource right now (press ▶ to see it).</li>
<li><b class='n'>5</b><b>Colonies.</b> Tap one to meet it (Mission 1).</li>
<li><b class='n'>6</b><b>Counts</b> of colonies, strains, oxygen and viruses.</li>
<li><b class='n'>7</b><b>History</b>: eras, family tree and every big moment.</li>
<li><b class='n'>8</b><b>Life forms</b>: a short summary of the pond, then every species.</li>
<li><b class='n'>9</b><b>Speed</b>: slow to watch swimming, fast to watch change.</li>
<li><b class='n'>10</b><b>Water</b>: see light, heat, oxygen and food in the water.</li>
<li><b class='n'>11</b><b>Life</b>: color the colonies by species and highlight one.</li>
<li><b class='n'>12</b><b>Tour</b>: one minute for the basics, or five for everything.</li></ol>
<h2 style='margin-top:8pt'>Copy, change, survive: how natural selection works</h2>
<div class='cards'>
<div class='card'>{ICON_COPY}<h4>1 · Copy</h4><p>A colony grows, copies its DNA and splits in two. The copies get the same DNA, so they share the same abilities.</p></div>
<div class='card'>{ICON_CHANGE}<h4>2 · Change</h4><p>Copying is almost perfect. Once in a while a letter comes out different: a <b>mutation</b>. Mutations happen at random, not because a cell needs them.</p></div>
<div class='card'>{ICON_SURVIVE}<h4>3 · Survive</h4><p>Food and space run short. Colonies whose changes help them get food leave more copies. Over many generations, new species appear.</p></div></div>
</section>

<section class='chapter'>
<div class='kicker' style='display:flex;justify-content:space-between'><span>Mission 1</span>{NAME}</div><h1>Choose your organism</h1>
<p class='lede'>Look around the pond and pick a colony that interests you: one that swims, one by the vent, one with an unusual color. Tap it. This is <b>your organism</b> for the rest of the booklet. Keep its box open so you don’t lose it: the magnifier follows it.</p>
<div class='two' style='align-items:center'>
<figure class='pic' style='flex:0 0 30%;margin:0 0 0 14pt'><img src='img/cp-colony.jpg'>{mark(1, -6, 11.9)}{mark(2, -6, 20.3)}{mark(3, -6, 37)}{mark(4, -6, 55.9)}{mark(5, -6, 66.9)}{mark(6, 104, 79.2)}{mark(7, -6, 86.6)}</figure>
<div style='margin-left:6pt'><ol class='keyl' style='columns:1'>
<li><b class='n'>1</b><b>Species name and strain number.</b> Names are made up by the program in the style scientists use; the first word usually says how it lives.</li>
<li><b class='n'>2</b><b>How it works.</b> What goes in and what comes out.</li>
<li><b class='n'>3</b><b>The cell</b> with its parts: tail, eyespot, pumps.</li>
<li><b class='n'>4</b><b>Its DNA.</b> Every colored block is a gene. Tap the strip to read them (Mission 2).</li>
<li><b class='n'>5</b><b>Size, age and where it lives.</b></li>
<li><b class='n'>6</b><b>Cell view</b>: the cell up close, and its <b>Ancestry</b> (Mission 6).</li>
<li><b class='n'>7</b><b>How it lives</b>, and below it the <b>Family</b> section.</li></ol>
<p class='small'>Example panel.</p></div></div>
<div class='task'><span class='tt'>Field card · my organism</span>
<div class='row'><span class='lab'>Species</span><span class='fill' style='flex:1'></span><span class='lab' style='width:auto;margin-left:6pt'>Strain #</span><span class='fill' style='min-width:70pt'></span></div>
<div class='row'><span class='lab'>Takes in</span><span class='fill' style='flex:1'></span></div>
<div class='row'><span class='lab'>Gives off</span><span class='fill' style='flex:1'></span></div>
<div class='row'><span class='lab'>Can do</span><span class='fill' style='flex:1'></span></div>
<div class='row'><span class='lab'>Lives</span><span class='fill' style='flex:1'></span><span class='lab' style='width:auto;margin-left:6pt'>Number of genes</span><span class='fill' style='min-width:44pt'></span></div>
<p class='small' style='margin:3pt 0 0'>Word bank: hydrogen, carbon dioxide (CO₂), methane, oxygen, sunlight, phosphate, iron, sulfide, sugar, dead cells. Tap a chemical formula or an underlined word in the panel to see what it means.</p>
<div class='two' style='margin-top:6pt'><div><p class='small' style='margin:0 0 3pt'><b>Sketch it.</b> Label at least two parts.</p><div class='box' style='height:80pt'></div></div>
<div><p class='small' style='margin:0 0 3pt'><b>Why might it live where it does?</b> Check the <b>Water</b> menu for light, heat or food. <i>It lives … because …</i></p><div class='line'></div><div class='line'></div><div class='line'></div><div class='line'></div></div></div>
</div>
{stuck('any colony works. If yours dies later, use Life forms → Living → your species → Inspect a member, and carry on with that one.')}
</section>

<section class='chapter'>
<div class='kicker' style='display:flex;justify-content:space-between'><span>Mission 2</span>{NAME}</div><h1>Read your organism’s DNA</h1>
<p class='lede'><b>DNA</b> is a long string of four letters: {beads('ACGT', group=False, size=12)}. A <b>gene</b> is one stretch of it: a recipe for one <b>protein</b>. To use a recipe, the cell first makes a working copy called the <b>messenger</b> (mRNA). This copying is called <b>transcription</b>.</p>
<figure style='width:76%;margin:2pt auto 4pt'><img class='shot' src='img/g7-tu.jpg'><figcaption><b>How a gene works, scene 2.</b> The copier (RNA polymerase) slides along one gene and builds the messenger strand.</figcaption></figure>
<div class='callout'><b>One letter swaps.</b> The letters the pond shows you are the gene’s <b>coding strand</b>. The copier reads the opposite strand and builds a matching copy, so the messenger ends up with the same letters as the coding strand, except that it uses <b>U</b> wherever DNA has <b>T</b>. Example: DNA <b>ATG GCA</b> → messenger <b>AUG GCA</b>.</div>
<div class='task'><span class='tt'>Your turn</span>
<p class='where'>Your colony → tap the DNA strip → pick a gene with a job</p>
<p style='margin:0 0 4pt'>A gene “with a job” has a name such as <i>Phosphate pump</i> rather than <i>No known job</i>. Under <b>Reading the gene</b>, find the start codon <b>ATG</b>. Copy it and the next five codons (18 letters) into the top row. Write the messenger copy underneath.</p>
<div class='ex'><b class='t'>Example</b>DNA <b>{codons(EX)}</b> → messenger <b>{codons(EX.replace('T','U'))}</b></div>
<div class='row'><span class='lab'>Gene name</span><span class='fill' style='flex:1'></span></div>
{boxes_row('DNA', 18, 16)}{boxes_row('Messenger', 18, 16)}</div>
{stuck('every gene starts with ATG, so this works for any organism. Short gene? Copy as many codons as it has, up to six.')}
</section>

<section class='chapter'>
<div class='kicker' style='display:flex;justify-content:space-between'><span>Mission 3 · part 1</span>{NAME}</div><h1>The decoder wheel</h1>
<p class='lede'>Turning the messenger into a protein is called <b>translation</b>. To decode a codon, start in the middle with its first letter, move out to the second, then the third. The outside ring gives the amino acid and its type.</p>
<div class='wheel'>{wheel(300)}</div>
<div style='margin-top:6pt'>{LEGEND}</div>
<p class='small' style='margin-top:4pt'>Example: <b>A U G</b> → middle <b>A</b>, then <b>U</b>, then <b>G</b> → <b>M Met</b> (methionine), type <b>N</b>. Every gene starts with it. The type letter works in black and white: <b>N</b> nonpolar, <b>P</b> polar, <b>+</b> and <b>−</b> charged.</p>
</section>

<section class='chapter'>
<div class='kicker' style='display:flex;justify-content:space-between'><span>Mission 3 · part 2</span>{NAME}</div><h1>Decode your gene</h1>
<p class='lede'>Use the wheel or this table, whichever you find easier. In the table, find the first letter on the left, the second along the top, and the third on the right.</p>
{grid_table()}
<div class='task' style='margin-top:10pt'><span class='tt'>Decode your gene</span>
<p style='margin:0 0 5pt'>Copy your six messenger codons from Mission 2. Decode each one and write its letter and type. Then compare with <b>The protein it makes</b> in the gene panel.</p>
<table class='tbl' style='font-size:9pt;text-align:center'><tr><th>Codon</th>{''.join(f'<th style="text-align:center">{i}</th>' for i in range(1, 7))}</tr>
<tr><td class='fn' style='text-align:left'>Messenger</td>{"<td style='height:22pt'></td>" * 6}</tr><tr><td class='fn' style='text-align:left'>Amino acid</td>{"<td style='height:22pt'></td>" * 6}</tr><tr><td class='fn' style='text-align:left'>Type</td>{"<td style='height:22pt'></td>" * 6}</tr></table>
<p class='small' style='margin:2pt 0 0'>Does it match the panel? <span class='chk'></span>yes <span class='chk'></span>not yet: find the mistake. <b>Self-check:</b> your first amino acid should be M.</p></div>
<div class='task' style='padding:5pt 10pt 4pt;margin:4pt 0'><span class='tt'>Challenge · after Mission 4</span><p style='margin:0;font-size:9pt'>Take your six codons from above. Change one letter to make a silent change (the amino acid stays the same), and one to make a nonsense change (a new stop). Which position in a codon is most often safe to change? Use the wheel. (Not every codon can do this: ATG and TGG have no silent change (the amino acid stays the same). If none of yours work, use the example gene.)</p>
<div class='line'></div></div>
</section>

<section class='chapter'>
<div class='kicker' style='display:flex;justify-content:space-between'><span>Mission 4</span>{NAME}</div><h1>Spot the change</h1>
<p class='lede' style='font-size:10.4pt;margin-bottom:6pt'>Practice on a short example gene. Each puzzle is the same gene after one copying slip. Find what changed, decode the new protein (one letter per circle; cross out the circles you don’t need), and name the change.</p>
<div class='puz'><div class='row'><span class='lab'>Example</span>{plain(GENE)}</div><div class='row'><span class='lab'>Protein</span>{aas(translate(GENE)[:-1], size=13)} <span class='small'>then stop</span></div></div>
""" + ''.join(f"""<div class='puz'><h4>Puzzle {n}</h4><div class='row'><span class='lab'>New DNA</span>{plain(s)}</div>
<div class='row'><span class='lab'>Protein</span>{aa_blanks(15, size=11.5)}</div>{kinds_q()}{"<p class='small' style='margin:2pt 0 0'>This one never reaches a stop codon in the letters shown. In a real cell the reading carries on past the gene until a stop turns up by chance.</p>" if n=='D' else ''}</div>""" for n, s in P) + f"""
<div class='callout warn' style='font-size:8.8pt;padding:5pt 9pt;margin:4pt 0 6pt'><b>Kinds of change.</b> In the DNA: a <b>substitution</b> swaps one letter; an <b>insertion</b> adds letters; a <b>deletion</b> removes them. In the protein: <b>silent</b> means the amino acid stays the same; <b>missense</b> means one amino acid changes; <b>nonsense</b> means a new stop cuts the protein short; a <b>frameshift</b> happens when one or two letters are added or lost, so everything after is read in new groups of three. (Adding or losing exactly three letters adds or removes one amino acid instead.)</div>

</section>

<section class='chapter'>
<div class='kicker' style='display:flex;justify-content:space-between'><span>Mission 5 · part 1</span>{NAME}</div><h1>Your gene’s real story</h1>
<p class='lede'>The pond remembers every change on the way to each colony. You will watch the history of one of your organism’s genes. First, learn what each kind of change looks like. These pictures come from another pond.</p>
<p class='where'>DNA view → pick a gene → <b>Watch how this gene works</b> → <b>6 · This gene’s real story</b></p>
<div class='keyfig'>
<figure><img class='shot' src='img/g7-story-point.jpg'><figcaption><b>Letter changed (substitution).</b> One codon changes, so one amino acid may change. The changed letter flashes.</figcaption></figure>
<div class='two'><figure><img class='shot' src='img/g7-story-shift.jpg'><figcaption><b>Letters added or lost.</b> Everything after is read in new groups of three. Changed amino acids are circled.</figcaption></figure>
<figure><img class='shot' src='img/g7-story-switch.jpg'><figcaption><b>Before the gene (promoter).</b> The switch letters that set how strongly the gene is read: they change <i>how much</i> protein is made, not the protein itself.</figcaption></figure></div></div>
<p class='small' style='margin:2pt 0 6pt'>A fourth kind, <b>DNA swapped in</b>, shows a purple piece of DNA taken in from another cell dropping into place. The gold bar along the bottom is the gene’s timeline, from the first cell to today.</p>
<div class='task'><span class='tt'>Predict first</span><p style='margin:0'>Before you watch: which kind of change do you think will happen most? Will most changes alter the protein? Why?</p><div class='line'></div><div class='line'></div></div>
</section>

<section class='chapter'>
<div class='kicker' style='display:flex;justify-content:space-between'><span>Mission 5 · part 2</span>{NAME}</div><h1>Record the changes</h1>
<div class='task'><span class='tt'>Your gene’s changes</span>
<div class='row'><span class='lab'>Gene name</span><span class='fill' style='flex:1'></span><span class='lab' style='width:auto'>Total changes</span><span class='fill' style='min-width:40pt'></span></div>
<table class='tbl' style='font-size:8.6pt'><tr><th style='width:5%'>#</th><th style='width:12%'>Pond year</th><th style='width:30%'>Kind</th><th>What changed</th><th style='width:11%'>Protein changed?</th><th style='width:11%'>Amount changed?</th></tr>
{''.join(f"<tr><td style='height:30pt'>{i}</td><td></td><td style='font-size:7.4pt;color:#5a6e72;vertical-align:middle'>letter changed · added/lost · swapped in · promoter</td><td></td><td></td><td></td></tr>" for i in range(1, 7))}</table>
<p style='margin:6pt 0 2pt'>Was your prediction right? Which kind of change happened most?</p><div class='line'></div><div class='line'></div>
<p style='margin:6pt 0 2pt'>Compare with a classmate who chose a different organism. Do you see the same pattern?</p><div class='line'></div><div class='line'></div></div>
<div class='task'><span class='tt'>Challenge · pool the class data</span><p style='margin:0'>Add up everyone’s letter changes. What fraction left the protein unchanged (silent)? About one in four random letter swaps would be silent. If your class finds more, why might that be? Hint: which colonies are still alive to be looked at?</p><div class='line'></div><div class='line'></div><div class='line'></div></div>
{stuck('no changes? Pick another gene: some genes are still exactly as the first cells had them. More than six changes? Record the six most recent, and note that older ones are missing from your data.')}
</section>

<section class='chapter'>
<div class='kicker' style='display:flex;justify-content:space-between'><span>Mission 6</span>{NAME}</div><h1>Where did it come from?</h1>
<p class='lede'>Every colony in the pond descends from the same first cell. Follow your organism’s family line back to the start.</p>
<div class='task'><span class='tt'>Family numbers</span>
<p class='where'>Your colony’s panel → the <b>Family</b> section</p>
<div class='row'><span class='lab' style='width:170pt'>Changes since the first cell</span><span class='fill' style='flex:1'></span></div>
<div class='row'><span class='lab' style='width:170pt'>Generations back to the start</span><span class='fill' style='flex:1'></span></div>
<div class='row'><span class='lab' style='width:170pt'>Colonies with exactly this DNA</span><span class='fill' style='flex:1'></span></div>
<p class='small' style='margin:4pt 0 0'>On average, how many generations passed for each change <b>kept in this family line</b>? Show your working. Many more mutations happened across the whole pond. Why don’t they show up here?</p><div class='line'></div></div>
<div class='task'><span class='tt'>Replay its ancestry</span>
<p class='where'>Your colony → <b>Cell view</b> → <b>Ancestry</b> → ▶ Play</p>
<p style='margin:0 0 3pt'>The cell rebuilds itself as its ancestors were. Ticks on the slider mark <b>new abilities</b>. Record up to three.</p>
<table class='tbl' style='font-size:8.8pt'><tr><th style='width:16%'>Pond year</th><th style='width:38%'>New ability</th><th>How it might have helped</th></tr>{"<tr><td style='height:20pt'></td><td></td><td></td></tr>" * 3}</table>
<p class='small' style='margin:2pt 0 0'><b>Challenge · random or needed?</b> Check <b>History</b> → <b>All moments</b>. Did one of these abilities appear before or after the event it would help with? What does that tell you about whether mutations happen because they are needed?</p><div class='line'></div></div>
<div class='task'><span class='tt'>Relatives</span>
<p style='margin:0 0 2pt'>Press <b>Show relatives</b>. Are its close relatives near it or spread out? Why might that be?</p><div class='line'></div>
<p style='margin:5pt 0 2pt'>Open <b>History</b> → <b>Family tree</b> and find its species. Which species did it branch from? Is that species still alive?</p><div class='line'></div></div>
{stuck('a young pond may show few or no ticks or relatives. Write what you see and why you think that is: a young pond has had little time to change.')}
</section>

<section class='chapter'>
<div class='kicker' style='display:flex;justify-content:space-between'><span>Mission 7</span>{NAME}</div><h1>Survival detectives</h1>
<p class='lede'>Some species take over the pond; others vanish. Is your organism’s species winning or losing? Explain why with evidence.</p>
<div class='two'><figure style='flex:0 0 42%;margin-top:0'><img class='shot' src='img/cp-forms.jpg'><figcaption><b>Life forms</b> → <b>Living</b> (example): every living species with what it can do. <b>Summary</b> describes the whole pond. <b>Compare</b> puts them side by side; <b>Fossil record</b> keeps the extinct ones.</figcaption></figure>
<div>
<p><span class='chk'></span>In <b>Life forms</b> → <b>Living</b>, find your species. How many colonies, and what share of all life?</p><div class='line'></div>
<p style='margin-top:5pt'><span class='chk'></span>In <b>Compare</b>, name one ability it has that another species lacks, or the other way round.</p><div class='line'></div>
<p style='margin-top:5pt'><span class='chk'></span>Press ▶ and look at <b>Holding growth back</b> on the pond screen. What is the limiting resource?</p><div class='line'></div>
<p style='margin-top:5pt'><span class='chk'></span>In <b>Fossil record</b>, pick an extinct species. In <b>History</b> → <b>All moments</b>, what was happening when it died out?</p><div class='line'></div></div></div>
<div class='task'><span class='tt'>Make your case</span>
<p style='margin:0 0 2pt'><b>Claim</b>: <i>My species is doing well / badly because …</i></p><div class='line'></div>
<p style='margin:5pt 0 2pt'><b>Evidence</b>: <i>In year … I saw …</i> Name a trait and something about the environment.</p><div class='line'></div><div class='line'></div>
<p style='margin:5pt 0 2pt'><b>Reasoning</b>: <i>This trait helps / hurts because … so these colonies leave more / fewer copies.</i> Use <i>natural selection</i>, <i>limiting resource</i> or <i>variation</i>.</p><div class='line'></div><div class='line'></div>
<p style='margin:5pt 0 2pt'><b>Another explanation?</b> Could chance, or simply being in the right place, explain it instead?</p><div class='line'></div></div>
{stuck('a new pond may have no fossils yet. Skip that step and compare the biggest and smallest living species instead.')}
</section>

<section class='chapter'>
<div class='kicker' style='display:flex;justify-content:space-between'><span>Mission 8</span>{NAME}</div><h1>Pond journal</h1>
<p class='lede'>Watch a pond change. <b>Live pond:</b> check it once a day, or in every class, for a week. It passes 40 to 110 pond years a day, so your species may soon be gone. If it is, write 0% and keep recording. <b>Classroom pond:</b> record, run it at <b>Max</b> for a few minutes, pause, and record again.</p>
<table class='tbl' style='font-size:9pt'><tr><th style='width:11%'>Date</th><th style='width:10%'>Pond year</th><th style='width:11%'>All colonies</th><th style='width:10%'>Species</th><th style='width:17%'>My species: share of all life (%)</th><th>Limiting resource / big event</th></tr>
{''.join("<tr><td style='height:21pt'></td><td></td><td></td><td></td><td></td><td></td></tr>" for _ in range(5))}</table>
<p class='small' style='margin:0 0 2pt'>Graph your species’ share of all life (0–100%) over the pond years. Label the axes with a scale that fits your numbers.</p>
<div class='grid'>{grid_svg()}</div>
<div class='task'><span class='tt'>Predict</span><p style='margin:0'>What will your organism’s species look like the next time you check? What would change if the vent stopped?</p><div class='line'></div><div class='line'></div></div>
<p class='small'>Found something surprising? Ask your teacher about sharing it with the site. This booklet may be copied freely for classroom use.</p>
</section>
</body></html>"""
open('./student.html', 'w').write(H)
print('ok')
