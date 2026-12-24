#!/usr/bin/env python3
# Builds the Primordial Pond documentation (HTML -> PDF with Chromium).
import json, html, datetime
SITE = 'https://primordialpond.com'   # the public site: change this one line when a custom domain is added
S = SITE.split('//')[1]
BACKUP = 'https://mikewday.github.io/evolution-sim'

F = json.load(open('funcs.json'))
E = html.escape

def sub(s):  # chemistry subscripts for display
    for a, b in [('CO₂', 'CO<sub>2</sub>'), ('H₂', 'H<sub>2</sub>'), ('NO₃⁻', 'NO<sub>3</sub><sup>−</sup>'), ('CH₄', 'CH<sub>4</sub>'), ('O₂', 'O<sub>2</sub>')]:
        s = s.replace(a, b)
    return s

func_tables = ''
for g in F['groups']:
    rows = ''.join(f"<tr><td class='fn'>{E(i['name'])}</td><td>{sub(E(i['desc']))}</td><td class='mono'>{i['motif']}</td></tr>" for i in g['items'])
    func_tables += f"<h4>{E(g['g'])}</h4><table class='tbl funcs'><thead><tr><th style='width:30%'>Ability</th><th>What it does</th><th style='width:13%'>Motif</th></tr></thead><tbody>{rows}</tbody></table>"

species_rows = ''.join(f"<tr><td class='mono'>{E(s['id'])}</td><td>{E(s['name'])}</td></tr>" for s in F['species'])
senses = ', '.join(E(s) for s in F['senses'])
actions = ', '.join(E(s) for s in F['actions'])

CSS = r"""
@page { size: Letter; margin: 0.85in 0.8in 0.9in 0.8in; }
@page cover { margin: 0; }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { font-family: 'Inter', sans-serif; font-size: 10.4pt; line-height: 1.5; color: #1d2a2e; margin: 0; }
h1, h2, h3, h4 { font-family: 'Inter Display', 'Inter', sans-serif; color: #0f3d3a; line-height: 1.2; }
h1 { font-size: 24pt; font-weight: 700; margin: 0 0 4pt; letter-spacing: -0.3pt; }
h1 + .lede { margin-top: 2pt; }
h2 { font-size: 14.5pt; font-weight: 650; margin: 18pt 0 6pt; padding-bottom: 3pt; border-bottom: 1.2pt solid #cfe6e0; }
h3 { font-size: 11.5pt; font-weight: 650; margin: 13pt 0 4pt; }
h2, h3, h4 { break-after: avoid; page-break-after: avoid; }
h4 { font-size: 10.4pt; font-weight: 650; margin: 11pt 0 4pt; color: #2b6f68; }
p { margin: 0 0 7pt; }
ul, ol { margin: 0 0 8pt; padding-left: 16pt; } li { margin: 0 0 3pt; }
.chapter { page-break-before: always; }
.kicker { font-size: 8.5pt; letter-spacing: 1.6pt; text-transform: uppercase; color: #2a9d8f; font-weight: 650; margin-bottom: 4pt; }
.lede { font-size: 11.5pt; color: #3c5257; margin-bottom: 12pt; }
.mono { font-family: 'DejaVu Sans Mono', monospace; font-size: 8.6pt; }
code { font-family: 'DejaVu Sans Mono', monospace; font-size: 8.6pt; background: #eef5f3; padding: 0 3pt; border-radius: 3pt; }
table.tbl { width: 100%; border-collapse: collapse; margin: 4pt 0 10pt; font-size: 9.2pt; page-break-inside: auto; }
table.tbl th { text-align: left; background: #0f3d3a; color: #fff; font-weight: 600; padding: 4pt 6pt; }
table.tbl td { padding: 3.5pt 6pt; border-bottom: 0.6pt solid #dce8e5; vertical-align: top; }
table.tbl tr { page-break-inside: avoid; }
table.tbl tr:nth-child(even) td { background: #f5faf9; }
td.fn { font-weight: 600; color: #0f3d3a; }
.callout { border-left: 3pt solid #2a9d8f; background: #eef7f5; padding: 7pt 10pt; margin: 8pt 0 10pt; border-radius: 0 4pt 4pt 0; page-break-inside: avoid; }
.callout.warn { border-color: #e9a23b; background: #fdf6ea; }
.callout b:first-child { color: #0f3d3a; }
figure { margin: 8pt 0 12pt; page-break-inside: avoid; }
figure img, figure svg { width: 100%; display: block; border-radius: 5pt; }
figure img.shot { border: 0.6pt solid #c9d6d3; }
figcaption { font-size: 8.6pt; color: #5a6e72; margin-top: 4pt; }
figcaption b { color: #0f3d3a; }
.two { display: flex; gap: 14pt; align-items: flex-start; } .two > * { flex: 1; min-width: 0; }
.stats { display: flex; gap: 8pt; margin: 8pt 0 12pt; }
.stat { flex: 1; background: #f1f8f6; border-radius: 6pt; padding: 8pt 9pt; }
.stat .n { font-family: 'Inter Display'; font-size: 17pt; font-weight: 700; color: #0f3d3a; line-height: 1.1; }
.stat .l { font-size: 8pt; color: #5a6e72; text-transform: uppercase; letter-spacing: 0.6pt; }
.toc { margin-top: 10pt; } .toc div { display: flex; padding: 4.5pt 0; border-bottom: 0.6pt dotted #c4d6d2; font-size: 10.6pt; }
.toc span.n { width: 26pt; color: #2a9d8f; font-weight: 650; } .toc span.t { flex: 1; } .toc span.d { color: #6b7f83; font-size: 9pt; }
.bar { display: flex; align-items: center; margin: 5pt 0; font-size: 9.4pt; }
.bar .lab { width: 150pt; } .bar .trk { flex: 1; height: 10pt; background: #e6efed; border-radius: 5pt; overflow: hidden; margin: 0 8pt; }
.bar .fill { height: 100%; background: linear-gradient(90deg, #2a9d8f, #57c2a8); border-radius: 5pt; } .bar .pc { width: 34pt; text-align: right; font-weight: 650; color: #0f3d3a; }
.pill { display: inline-block; font-size: 7.8pt; padding: 0.5pt 6pt; border-radius: 8pt; background: #e2f2ee; color: #1f6f66; font-weight: 600; margin-right: 3pt; }
.small { font-size: 8.8pt; color: #4e6266; }
.keep { page-break-inside: avoid; }
/* cover */
.cover { page: cover; height: 11in; width: 8.5in; position: relative; overflow: hidden; color: #fff; background: #071a1d; }
.cover svg.bg { position: absolute; inset: 0; width: 100%; height: 100%; }
.cover .inner { position: absolute; left: 0.85in; right: 0.85in; top: 1.15in; }
.cover .tag { font-size: 9.5pt; letter-spacing: 3pt; text-transform: uppercase; color: #7fe0c8; font-weight: 600; }
.cover h1 { color: #fff; font-size: 44pt; margin: 10pt 0 8pt; letter-spacing: -1pt; font-family: 'Lora', serif; font-weight: 700; }
.cover .sub { font-size: 14pt; color: #cfe9e3; max-width: 5.2in; line-height: 1.45; }
.cover .foot { position: absolute; left: 0.85in; right: 0.85in; bottom: 0.8in; font-size: 9.5pt; color: #a9c9c2; display: flex; justify-content: space-between; align-items: flex-end; }
.cover .foot b { color: #fff; font-weight: 600; }
"""

def bar(lab, pc): return f"<div class='bar'><span class='lab'>{lab}</span><span class='trk'><span class='fill' style='width:{pc}%;display:block'></span></span><span class='pc'>{pc}%</span></div>"

# ---------------- diagrams (SVG) ----------------
SVG_COVER = """<svg class='bg' viewBox='0 0 850 1100' preserveAspectRatio='xMidYMid slice'>
<defs><linearGradient id='sky' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#081418'/><stop offset='1' stop-color='#0d2a2c'/></linearGradient>
<linearGradient id='wat' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#1d6a62'/><stop offset='1' stop-color='#0a2a2a'/></linearGradient>
<radialGradient id='vent' cx='0.62' cy='0.97' r='0.35'><stop offset='0' stop-color='#f0a64a' stop-opacity='.75'/><stop offset='1' stop-color='#f0a64a' stop-opacity='0'/></radialGradient>
<linearGradient id='rock' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#4a3c2e'/><stop offset='1' stop-color='#15110d'/></linearGradient></defs>
<rect width='850' height='1100' fill='url(#sky)'/>
<rect y='560' width='850' height='540' fill='url(#wat)'/>
<rect y='560' width='850' height='540' fill='url(#vent)'/>
<path d='M0 640 L230 640 C300 640 320 700 360 860 C380 960 400 1000 430 1040 L760 1040 C790 1000 820 900 850 760 L850 1100 L0 1100 Z' fill='url(#rock)'/>
<path d='M505 1040 L520 1000 L540 1000 L555 1040 Z' fill='#5b4636'/>
<g fill='#9fe0d0' opacity='.9'>
""" + ''.join(f"<circle cx='{(i*137)%840+5}' cy='{575+((i*89)%430)}' r='{1.6+(i%4)*0.8}' opacity='{0.35+(i%5)*0.12}'/>" for i in range(170) if not ((i*137)%840+5 < 300 and 575+((i*89)%430) > 640) and not (360 < (i*137)%840+5 < 430 and 575+((i*89)%430) > 860) and 575+((i*89)%430) < 1035) + """
</g><g fill='#e07bc6' opacity='.85'>""" + ''.join(f"<circle cx='{(i*211)%800+30}' cy='{590+((i*53)%420)}' r='2.6'/>" for i in range(40) if (i*211)%800+30 > 300 and 590+((i*53)%420) < 1030 and not (360 < (i*211)%800+30 < 440 and 590+((i*53)%420) > 860)) + """</g>
<g fill='#ffffff' opacity='.5'>""" + ''.join(f"<circle cx='{(i*97)%850}' cy='{(i*61)%520+10}' r='{0.6+(i%3)*0.4}'/>" for i in range(90)) + """</g>
<path d='M0 560 Q 212 552 425 560 T 850 560' stroke='#7fe0c8' stroke-width='1.2' fill='none' opacity='.6'/>
</svg>"""

SVG_ARCH = """<svg viewBox='0 0 720 310' xmlns='http://www.w3.org/2000/svg' font-family='Inter' font-size='11'>
<defs><marker id='ar' viewBox='0 0 10 10' refX='9' refY='5' markerWidth='7' markerHeight='7' orient='auto'><path d='M0 0 L10 5 L0 10 z' fill='#2a9d8f'/></marker></defs>
<rect x='10' y='20' width='220' height='270' rx='10' fill='#eef7f5' stroke='#2a9d8f'/>
<text x='24' y='42' font-weight='700' fill='#0f3d3a' font-size='12'>Your PC (“tiny”), Chrome</text>
<rect x='26' y='56' width='188' height='62' rx='7' fill='#fff' stroke='#9cc9c0'/><text x='36' y='76' font-weight='650' fill='#0f3d3a'>Pond 8 tab (?pond=8), pinned</text><text x='36' y='92' fill='#4e6266' font-size='10'>engine v3.3 runs here, all cores</text><text x='36' y='107' fill='#4e6266' font-size='10'>resumes by itself after a restart</text>
<rect x='26' y='136' width='188' height='62' rx='7' fill='#fff' stroke='#9cc9c0'/><text x='36' y='156' font-weight='650' fill='#0f3d3a'>Documents\\evolution-sim\\</text><text x='36' y='172' fill='#4e6266' font-size='10'>saves-pond8\\latest.evo (every 5 min)</text><text x='36' y='187' fill='#4e6266' font-size='10'>saves-pond8\\moments\\ (clips)</text>
<rect x='26' y='214' width='188' height='62' rx='7' fill='#fdf6ea' stroke='#e9a23b'/><text x='36' y='234' font-weight='650' fill='#7a4c0c'>Windows scheduled task</text><text x='36' y='250' fill='#6b5530' font-size='10'>every 30 min: check, then publish</text><text x='36' y='265' fill='#6b5530' font-size='10'>alerts if saving has stopped</text>
<line x1='120' y1='118' x2='120' y2='134' stroke='#2a9d8f' stroke-width='1.6' marker-end='url(#ar)'/><line x1='120' y1='198' x2='120' y2='212' stroke='#2a9d8f' stroke-width='1.6' marker-end='url(#ar)'/>
<rect x='280' y='20' width='200' height='120' rx='10' fill='#fff4ea' stroke='#f38020'/>
<text x='294' y='42' font-weight='700' fill='#8a3d05' font-size='12'>Cloudflare R2 (pond-live)</text><text x='294' y='60' fill='#6b4a30' font-size='10'>every 30 min: new snapshot under</text><text x='294' y='75' fill='#6b4a30' font-size='10'>its own name, then the pointer</text><text x='294' y='90' fill='#6b4a30' font-size='10'>pond8.json; old ones deleted</text><text x='294' y='110' fill='#6b4a30' font-size='10'>+ moments list and 8 clips</text>
<rect x='280' y='170' width='200' height='120' rx='10' fill='#eef3fb' stroke='#5b8fd6'/>
<text x='294' y='192' font-weight='700' fill='#1d3f70' font-size='12'>GitHub (mikewday/evolution-sim)</text><text x='294' y='210' fill='#3f5675' font-size='10'>the code; every change redeploys</text><text x='294' y='225' fill='#3f5675' font-size='10'>the Cloudflare site automatically</text><text x='294' y='245' fill='#3f5675' font-size='10'>backup copy of the pond every 6 h</text><text x='294' y='260' fill='#3f5675' font-size='10'>(mikewday.github.io/evolution-sim)</text>
<line x1='214' y1='240' x2='278' y2='90' stroke='#2a9d8f' stroke-width='1.6' marker-end='url(#ar)'/><line x1='214' y1='250' x2='278' y2='240' stroke='#2a9d8f' stroke-width='1.6' stroke-dasharray='4 3' marker-end='url(#ar)'/>
<rect x='520' y='90' width='190' height='130' rx='10' fill='#f4f0fb' stroke='#8a6fd1'/>
<text x='534' y='112' font-weight='700' fill='#43307a' font-size='12'>Visitors (any device)</text><text x='534' y='130' fill='#544a6b' font-size='10'>primordialpond.com</text><text x='534' y='148' fill='#544a6b' font-size='10'>download the snapshot and</text><text x='534' y='163' fill='#544a6b' font-size='10'>play it forward in their browser</text><text x='534' y='183' fill='#544a6b' font-size='10'>“catch up” when the real pond</text><text x='534' y='198' fill='#544a6b' font-size='10'>moves more than an hour ahead</text>
<line x1='480' y1='80' x2='518' y2='120' stroke='#2a9d8f' stroke-width='1.6' marker-end='url(#ar)'/><line x1='480' y1='220' x2='518' y2='190' stroke='#2a9d8f' stroke-width='1.6' marker-end='url(#ar)'/>
</svg>"""

SVG_POND = """<svg viewBox='0 0 720 300' xmlns='http://www.w3.org/2000/svg' font-family='Inter' font-size='10.5'>
<defs><linearGradient id='w2' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#4fa7a0'/><stop offset='1' stop-color='#123c3d'/></linearGradient>
<linearGradient id='r2' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#6b5541'/><stop offset='1' stop-color='#2a2019'/></linearGradient>
<radialGradient id='v2' cx='0.66' cy='1' r='0.3'><stop offset='0' stop-color='#f0a64a' stop-opacity='.8'/><stop offset='1' stop-color='#f0a64a' stop-opacity='0'/></radialGradient>
<marker id='a2' viewBox='0 0 10 10' refX='9' refY='5' markerWidth='6' markerHeight='6' orient='auto'><path d='M0 0 L10 5 L0 10 z' fill='#0f3d3a'/></marker></defs>
<rect x='0' y='0' width='720' height='300' fill='#f6fbfa'/>
<rect x='30' y='60' width='660' height='200' fill='url(#w2)'/><rect x='30' y='60' width='660' height='200' fill='url(#v2)'/>
<path d='M30 85 L195 85 C230 85 245 120 265 200 C275 240 285 255 300 260 L590 260 C620 245 650 190 690 95 L690 280 L30 280 Z' fill='url(#r2)'/>
<path d='M30 85 L195 85' stroke='#5aa63c' stroke-width='3'/><path d='M200 87 C220 100 230 120 238 140' stroke='#8a5fc0' stroke-width='3' fill='none'/>
<path d='M430 260 L440 238 L456 238 L466 260 Z' fill='#6b5541'/>
<g stroke='#ffd27a' stroke-width='2' opacity='.8'><line x1='60' y1='20' x2='80' y2='80'/><line x1='110' y1='20' x2='130' y2='80'/><line x1='160' y1='20' x2='180' y2='80'/></g>
<circle cx='660' cy='30' r='14' fill='#ffd27a'/>
<path d='M330 120 C 380 90, 470 90, 520 130 C 560 170, 480 210, 410 200 C 350 190, 320 150, 330 120' stroke='#ffffff' stroke-width='1.4' fill='none' stroke-dasharray='4 3' marker-end='url(#a2)' opacity='.85'/>
<g fill='#cfe9e3'>""" + ''.join(f"<circle cx='{300+(i*47)%380}' cy='{80+(i*31)%160}' r='2.2'/>" for i in range(36)) + """</g>
<g font-weight='600' fill='#0f3d3a'>
<text x='32' y='50'>Sunlit shelf ~30 cm</text><text x='300' y='50'>Open water · currents · storms</text><text x='560' y='50'>Beach</text>
</g>
<g fill='#ffffff' font-weight='600'><text x='472' y='252' font-size='9.5'>Vent: H₂, H₂S, Fe²⁺, heat</text><text x='206' y='180' transform='rotate(62 206 180)'>Slope</text><text x='320' y='252' font-size='9.5'>Deep basin, 2.4 m</text></g>
<g fill='#0f3d3a' font-size='9.5'><text x='36' y='118' fill='#e8f3ec'>mats &amp; mud</text></g>
<text x='520' y='276' fill='#d6c3ad' font-size='9'>mud settles · slowly buried into the crust</text>
<text x='30' y='296' fill='#4e6266' font-size='9.5'>8 m wide × 2.4 m deep slice · 160 × 48 patches of 5 cm · 1 step = 1 minute · water swaps slowly with the open sea · finite atmosphere above</text>
</svg>"""

SVG_DNA = """<svg viewBox='0 0 720 255' xmlns='http://www.w3.org/2000/svg' font-family='Inter' font-size='10.5'>
<defs><marker id='a3' viewBox='0 0 10 10' refX='9' refY='5' markerWidth='6' markerHeight='6' orient='auto'><path d='M0 0 L10 5 L0 10 z' fill='#2a9d8f'/></marker></defs>
<text x='10' y='18' font-weight='700' fill='#0f3d3a' font-size='11.5'>1  DNA (a string of A, C, G, T — about 300–6,000 letters)</text>
<g font-family='DejaVu Sans Mono' font-size='11'>
<rect x='10' y='28' width='700' height='30' rx='5' fill='#f1f6f5' stroke='#c9d9d5'/>
<text x='18' y='48' fill='#9aa9ab'>…GCAT</text><rect x='60' y='32' width='64' height='22' rx='3' fill='#ffe3a3'/><text x='64' y='48' fill='#7a4c0c' font-weight='700'>TATAAT</text>
<rect x='126' y='32' width='38' height='22' rx='3' fill='#d9ccf5'/><text x='130' y='48' fill='#3d2a73'>GACT</text><text x='167' y='48' fill='#9aa9ab'>TCGA…</text>
<rect x='216' y='32' width='34' height='22' rx='3' fill='#bfe8c9'/><text x='220' y='48' fill='#1b5e2b' font-weight='700'>ATG</text>
<text x='254' y='48' fill='#0f3d3a'>CAC GGT GAA GAT CGT AAA TGG …</text><rect x='560' y='32' width='34' height='22' rx='3' fill='#f6c4c4'/><text x='564' y='48' fill='#7a1d1d' font-weight='700'>TAA</text><text x='600' y='48' fill='#9aa9ab'>CCGTA…</text>
</g>
<g font-size='9.2' fill='#4e6266'><text x='60' y='70'>promoter: start of a gene;</text><text x='60' y='81'>more A’s = louder gene</text><text x='126' y='92'>operator: where switch</text><text x='126' y='103'>proteins can bind</text><text x='216' y='70'>start codon</text><text x='560' y='70'>stop codon</text></g>
<line x1='360' y1='62' x2='360' y2='112' stroke='#2a9d8f' stroke-width='1.6' marker-end='url(#a3)'/><text x='368' y='92' fill='#2a9d8f' font-size='9.5'>read 3 letters at a time with the real genetic code</text>
<text x='10' y='130' font-weight='700' fill='#0f3d3a' font-size='11.5'>2  Protein (amino acids)</text>
<g font-family='DejaVu Sans Mono' font-size='11'><rect x='10' y='138' width='420' height='28' rx='5' fill='#f1f6f5' stroke='#c9d9d5'/><text x='18' y='157' fill='#0f3d3a'>M H G E D R K W L …</text></g>
<text x='440' y='150' font-size='9.5' fill='#4e6266'>≥ 8 amino acids to count; its make-up also</text><text x='440' y='162' font-size='9.5' fill='#4e6266'>sets the cell’s best temperature</text>
<line x1='200' y1='168' x2='200' y2='196' stroke='#2a9d8f' stroke-width='1.6' marker-end='url(#a3)'/><text x='208' y='186' fill='#2a9d8f' font-size='9.5'>v2.4: compare 6-letter windows with known “motifs”</text>
<text x='10' y='212' font-weight='700' fill='#0f3d3a' font-size='11.5'>3  Function</text>
<rect x='10' y='220' width='700' height='30' rx='5' fill='#eef7f5' stroke='#9cc9c0'/>
<text x='18' y='239' fill='#0f3d3a'>close match to <tspan font-family='DejaVu Sans Mono' font-weight='700'>HGEDRK</tspan> → an <tspan font-weight='700'>Enzyme</tspan> (its other letters pick which reaction) · strength = how close the match × how loud the gene</text>
</svg>"""

SVG_EVO = """<svg viewBox='0 0 720 230' xmlns='http://www.w3.org/2000/svg' font-family='Inter' font-size='10.5'>
<defs><marker id='a4' viewBox='0 0 10 10' refX='9' refY='5' markerWidth='6' markerHeight='6' orient='auto'><path d='M0 0 L10 5 L0 10 z' fill='#2a9d8f'/></marker></defs>
""" + ''.join(f"<g><rect x='{x}' y='{y}' width='150' height='62' rx='10' fill='{c}' stroke='#9cc9c0'/><text x='{x+12}' y='{y+22}' font-weight='700' fill='#0f3d3a' font-size='11.5'>{t}</text><text x='{x+12}' y='{y+38}' fill='#4e6266' font-size='9.5'>{a}</text><text x='{x+12}' y='{y+51}' fill='#4e6266' font-size='9.5'>{b}</text></g>" for x,y,c,t,a,b in [
 (20,20,'#fff7e6','1 Mutate','letter changes, insertions,','deletions, gene copies'),
 (285,20,'#eef7f5','2 Read genes','DNA → proteins → abilities','switches turn genes up/down'),
 (550,20,'#eef3fb','3 Live','take in chemicals, make energy,','grow, swim, sense, signal'),
 (550,150,'#f4f0fb','4 Survive?','starvation, being eaten, viruses,','heat/cold, oxygen poisoning, age'),
 (285,150,'#eef7f5','5 Divide','energy + materials → two','colonies; 60% of divisions'),
 (20,150,'#fdecec','6 Spread','better variants take over;','worse ones die out')]) + """
<g stroke='#2a9d8f' stroke-width='1.8' fill='none'><line x1='172' y1='51' x2='282' y2='51' marker-end='url(#a4)'/><line x1='437' y1='51' x2='547' y2='51' marker-end='url(#a4)'/><line x1='625' y1='84' x2='625' y2='147' marker-end='url(#a4)'/><line x1='548' y1='181' x2='438' y2='181' marker-end='url(#a4)'/><line x1='283' y1='181' x2='173' y2='181' marker-end='url(#a4)'/><line x1='95' y1='148' x2='95' y2='86' marker-end='url(#a4)'/></g>
<text x='200' y='118' fill='#7a4c0c' font-size='9.5'>also: genes jump between cells — swapped by pilus, picked up from the dead, carried by viruses, or a swallowed partner kept inside</text>
</svg>"""

SVG_CYCLES = """<svg viewBox='0 0 720 250' xmlns='http://www.w3.org/2000/svg' font-family='Inter' font-size='10'>
<defs><marker id='a5' viewBox='0 0 10 10' refX='9' refY='5' markerWidth='6' markerHeight='6' orient='auto'><path d='M0 0 L10 5 L0 10 z' fill='#5a6e72'/></marker></defs>
""" + ''.join(f"<g><rect x='{x}' y='{y}' width='{w}' height='34' rx='17' fill='{c}'/><text x='{x+w/2}' y='{y+21}' text-anchor='middle' font-weight='650' fill='#0f3d3a'>{t}</text></g>" for x,y,w,c,t in [
 (20,20,150,'#fff1d6','Vent: H₂, H₂S, Fe²⁺'),(285,20,150,'#e0f2ec','Living cells'),(550,20,150,'#e6eefb','Air: CO₂, N₂, (O₂), CH₄'),
 (20,108,150,'#e0f2ec','Dissolved organics'),(285,108,150,'#efe5d8','Dead matter (sinks)'),(550,108,150,'#e6eefb','Open sea (slow swap)'),
 (20,196,150,'#f2e3e3','Rust, iron sulfide'),(285,196,150,'#e9e2d6','Mud on the floor'),(550,196,150,'#e8e8e8','Crust (buried)')]) + """
<g stroke='#5a6e72' stroke-width='1.3' fill='none'>
<line x1='172' y1='37' x2='282' y2='37' marker-end='url(#a5)'/><line x1='548' y1='42' x2='438' y2='42' marker-end='url(#a5)'/><line x1='438' y1='32' x2='548' y2='32' marker-end='url(#a5)'/>
<line x1='360' y1='56' x2='360' y2='106' marker-end='url(#a5)'/><line x1='283' y1='125' x2='173' y2='125' marker-end='url(#a5)'/><line x1='120' y1='106' x2='300' y2='57' marker-end='url(#a5)'/>
<line x1='360' y1='144' x2='360' y2='194' marker-end='url(#a5)'/><line x1='95' y1='56' x2='95' y2='194' marker-end='url(#a5)'/><line x1='438' y1='213' x2='548' y2='213' marker-end='url(#a5)'/><line x1='625' y1='106' x2='625' y2='58' marker-end='url(#a5)'/>
<line x1='172' y1='213' x2='283' y2='213' marker-end='url(#a5)'/></g>
<g fill='#5a6e72' font-size='9'><text x='190' y='30'>food &amp; energy</text><text x='450' y='26'>gas exchange</text><text x='366' y='86'>death</text><text x='190' y='120'>rotting</text><text x='366' y='174'>settling</text><text x='102' y='150'>minerals form</text><text x='450' y='207'>burial</text><text x='190' y='120'></text></g>
<text x='20' y='246' fill='#4e6266' font-size='9.2'>Every atom of C, H, O, N, P, S and Fe and every joule of energy is counted in this loop; the totals are checked every hour of sim time.</text>
</svg>"""

SVG_BODY = """<svg viewBox='0 0 720 120' xmlns='http://www.w3.org/2000/svg' font-family='Inter' font-size='9.5'>
<g fill='#9be0c9' stroke='#0f3d3a' stroke-width='1'><circle cx='50' cy='55' r='14'/></g><text x='50' y='96' text-anchor='middle' fill='#0f3d3a' font-weight='600'>single cell</text>
<g fill='#9be0c9' stroke='#0f3d3a' stroke-width='1'><circle cx='150' cy='48' r='11'/><circle cx='168' cy='58' r='11'/><circle cx='148' cy='66' r='11'/></g><text x='158' y='96' text-anchor='middle' fill='#0f3d3a' font-weight='600'>glued cluster</text>
<g fill='#9be0c9' stroke='#0f3d3a' stroke-width='1'>""" + ''.join(f"<circle cx='{240+i*19}' cy='56' r='9.5'/>" for i in range(6)) + """</g><text x='290' y='96' text-anchor='middle' fill='#0f3d3a' font-weight='600'>long body</text>
<g stroke='#0f3d3a' stroke-width='1'><circle cx='400' cy='56' r='10' fill='#f3c06b'/>""" + ''.join(f"<circle cx='{419+i*19}' cy='56' r='9.5' fill='#9be0c9'/>" for i in range(4)) + """<circle cx='495' cy='56' r='10' fill='#b9a2e8'/></g><path d='M505 56 q 8 -8 16 0 t 16 0 t 16 0' stroke='#0f3d3a' fill='none' stroke-width='1.4'/><text x='460' y='96' text-anchor='middle' fill='#0f3d3a' font-weight='600'>head-and-tail, swimming tail</text>
<g stroke='#0f3d3a' stroke-width='1'><rect x='610' y='86' width='70' height='6' fill='#6b5541'/>""" + ''.join(f"<circle cx='645' cy='{78-i*15}' r='7.5' fill='#7cc46b'/>" for i in range(5)) + """</g><text x='645' y='110' text-anchor='middle' fill='#0f3d3a' font-weight='600'>walled upright frond</text>
<text x='10' y='14' fill='#4e6266'>Bodies are built by genes (cell glue, axis growth, body size, edge / head / tail switches): from 1 cell up to 64 cells.</text>
</svg>"""

today = datetime.date.today().strftime('%B %-d, %Y')

H = f"""<!DOCTYPE html><html><head><meta charset='utf-8'><title>Primordial Pond — Documentation</title><style>{CSS}</style></head><body>

<section class='cover'>{SVG_COVER}
<div class='inner'><div class='tag'>Documentation · Engine v3.3 · Pond 8</div><h1>Primordial Pond</h1>
<div class='sub'>An open-ended artificial-life simulation: an early-Earth pond, a hydrothermal vent, and DNA-based life that evolves on its own — every atom and joule accounted for.</div></div>
<div class='foot'><div><b>Michael Day</b><br>developed with Claude (Anthropic) as co-developer</div><div style='text-align:right'>{today}<br>{SITE.split('//')[1]}</div></div>
</section>

<section>
<div class='kicker'>Contents</div><h1>What’s inside</h1>
<div class='toc'>
""" + ''.join(f"<div><span class='n'>{n}</span><span class='t'>{t}</span><span class='d'>{d}</span></div>" for n,t,d in [
 ('1','At a glance','what it is, key numbers, links'),('2','Using the site','desktop, phone, every control and panel'),('3','How the live pond reaches the web','your PC, saves, publishing, watchers'),
 ('4','The world','pond shape, water, light, heat, currents, vents, climate'),('5','Chemistry and energy','substances, reactions, thermodynamics, the ledger'),
 ('6','DNA, genes and proteins','how a genome becomes abilities'),('7','How evolution happens','mutation, selection, gene sharing, bodies'),
 ('8','What can evolve','all 40 abilities, senses, actions, body plans'),('9','Viruses','doors, dormancy, gene carrying, immunity'),
 ('10','Moments and the record','names, history, moments, life forms, family tree'),('11','How close to real life','scorecard, benchmarks, remaining differences, next steps'),
 ('12','Pond 5: the first day','an early official world’s story'),('13','Engine v3, Ponds 6 to 8','living mud, physical proteins, learning, weather, dormancy, the long run'),('14','Versions, files and reference','history, folders, glossary'),('15','License and credits','copyright and permissions')]) + """
</div>
<div class='callout' style='margin-top:18pt'><b>About this document.</b> The site runs engine v3.3 and the official pond is Pond 8 (since 22 December 2026). Chapters 1–3 describe the site as it is now. Chapters 4–11 explain the simulation’s foundations, first built for engine v2.4, with later changes noted; chapter 12 is the story of an early pond, Pond 5; chapter 13 covers everything new in v3, from living mud and physical proteins to dormancy, the classroom pond, organism records and the pond summary. Some screenshots are from earlier ponds and say so. The live site may have moved on; the code in the repository is the final word on details.</div>
</section>

<section class='chapter'>
<div class='kicker'>Chapter 1</div><h1>At a glance</h1>
<p class='lede'>Primordial Pond is a slice of an early-Earth pond, simulated in a web browser. Nothing about the life in it is scripted: cells carry real-style DNA, mutate, compete and evolve, and the water around them follows real chemistry and physics.</p>
<div class='stats'><div class='stat'><div class='n'>8 × 2.4 m</div><div class='l'>pond slice</div></div><div class='stat'><div class='n'>7,680</div><div class='l'>water patches</div></div><div class='stat'><div class='n'>21</div><div class='l'>chemical species</div></div><div class='stat'><div class='n'>40</div><div class='l'>evolvable abilities</div></div><div class='stat'><div class='n'>1 min</div><div class='l'>per step</div></div></div>
<figure><img class='shot' src='img/g9-desktop.jpg'><figcaption><b>The pond page, Pond 8 at year 44</b> (engine v3.3, 23 December 2026): about 4,000 colonies and 3,900 strains, colored by species. The shelf on the left is the shallows; the vent is at the bottom of the basin. The strip under the header shows the latest news; the readings panel on the rock shows the nearest vent’s output and the whole pond’s chemistry in words.</figcaption></figure>
<h3>What makes it different</h3>
<ul>
<li><b>Real DNA.</b> Genes start at a promoter, are read with the real genetic code, and a protein’s job comes from its amino-acid sequence. Every ability must evolve by mutation.</li>
<li><b>Exact bookkeeping.</b> Every atom of seven elements and every joule of energy is counted. Cells can only grow from what they take out of the water; reactions only run when they release energy.</li>
<li><b>Deterministic.</b> The same seed and version always give the same world, so a snapshot played on any phone unfolds exactly as on the PC, and every recorded moment replays exactly.</li>
<li><b>Built to watch.</b> Replayable moments, a plain-language summary of the whole pond, a living family tree, a magnifier, and for any organism its DNA, its cell, its ancestors and a printable record — on desktop and phone.</li>
</ul>
<h3>Links</h3>
<table class='tbl'><tbody>
<tr><td class='fn'>Home page</td><td class='mono'>{SITE}/</td></tr>
<tr><td class='fn'>Watch the live pond</td><td class='mono'>{SITE}/watch/?watch</td></tr>
<tr><td class='fn'>Start your own pond</td><td class='mono'>{SITE}/watch/</td></tr>
<tr><td class='fn'>Classroom pond</td><td class='mono'>{SITE}/watch/?classroom</td></tr>
<tr><td class='fn'>Every official pond</td><td class='mono'>{SITE}/ponds/</td></tr>
<tr><td class='fn'>Backup copy of the site</td><td class='mono'>{BACKUP}/</td></tr>
<tr><td class='fn'>Source code and this document</td><td class='mono'>https://github.com/mikewday/evolution-sim</td></tr>
<tr><td class='fn'>Older engines</td><td class='mono'>{SITE}/v3.2/ · /v3.1/ · /v2.4/ · /v2.3/ · /v2.2/ · /v2.1/ · /v1/</td></tr>
</tbody></table>
</section>

<section class='chapter'>
<div class='kicker'>Chapter 2</div><h1>Using the site</h1>
<p class='lede'>The same features work on a desktop and on a phone; the phone layout rearranges them to fit, it never removes them.</p>
<h2>The site</h2>
<table class='tbl'><tbody>
<tr><td class='fn mono'>primordialpond.com</td><td>The home page: what the pond is, the live pond’s current year, era and latest moments, how it works, and how to run and keep your own pond.</td></tr>
<tr><td class='fn mono'>…/watch/</td><td>The pond itself (the app). <code>?watch</code> opens the live pond, <code>?classroom</code> the classroom pond, and <code>?pond=</code> with a name keeps a separate pond of your own. Old links on the home page with <code>?watch</code>, <code>?pond=</code>, <code>?load=</code> or <code>?seed=</code> are sent here.</td></tr>
<tr><td class='fn mono'>…/ponds/</td><td>Every official pond with its seed; the ended ones have their final saves. <code>/ponds/8/</code> is Pond 8’s story: an overview, a page per era and a page per species, drawn automatically from the pond’s records.</td></tr>
<tr><td class='fn mono'>…/teachers/</td><td>Lesson plans, student sheets and what to know before class.</td></tr>
<tr><td class='fn mono'>…/docs/archive/</td><td>Earlier editions of every guide.</td></tr>
<tr><td class='fn mono'>…/contact/, /support/, /privacy/</td><td>How to get in touch (<b>hello@primordialpond.com</b>), how to help, and what is and is not kept about visitors.</td></tr>
</tbody></table>
<h2>Starting</h2>
<p>Opening the pond page shows a start screen with up to five choices:</p>
<table class='tbl'><tbody>
<tr><td class='fn'>Watch the live pond</td><td>Loads the newest published snapshot of the official world and plays it forward in your browser. Nothing you do changes the real pond.</td></tr>
<tr><td class='fn'>Resume from saves folder</td><td>Reloads <code>latest.evo</code> from the folder chosen for this pond (Chrome and Edge on a computer).</td></tr>
<tr><td class='fn'>Resume save in this browser</td><td>Continues a world kept in this browser’s own storage.</td></tr>
<tr><td class='fn'>Open a save file…</td><td>Loads any <code>.evo</code> file, for example one of the history saves.</td></tr>
<tr><td class='fn'>Start a new pond</td><td>Creates a fresh world from a seed number. A random seed is filled in; change it to any whole number up to 4,294,967,295, or press New number for another (click twice to confirm). The first pond day, which has no life, runs at full speed behind a “Warming up your pond” message; life then starts at the vent.</td></tr>
</tbody></table>
<h2>The main screen</h2>
<ul>
<li><b>Header:</b> links to the home page, the pond’s story, the guides and the teachers’ page; the date (year · day · time), season, water temperature, speed, and how many colonies are alive and dormant. Tap the date for the seed, start time, engine, strains, viruses, sunlight and how fast this device is running it. <b>Save now</b> and <b>Folder…</b> manage saving; <b>Download a backup</b> saves the world as one file.</li>
<li><b>News ticker:</b> the latest event, such as a new ability, a boom or a die-off. Under it, the <b>Now</b> line names the current era and the year it began; tapping it opens History.</li>
<li><b>Readings panel:</b> on the rock beside the water, the nearest vent’s output (strength, hydrogen, CO<sub>2</sub>, sulfide, iron, phosphate, surging or fading) and the whole pond’s hydrogen, oxygen, methane, organics and CO<sub>2</sub> with rising/falling arrows. Amounts are given in words (low, normal or high compared with earlier ponds); <b>Show numbers</b> switches to exact values, where anything below 10<sup>−6</sup> mM reads “trace”. A <b>Holding growth back</b> line gives the most common growth limit among colonies over the last pond hour (nitrogen, phosphate, sulfide, stored food or energy, from the engine’s own growth rule), and <b>More ▾</b> lists the rest of the pond’s chemistry in groups (food and energy, building materials, gases, minerals). On a sideways phone it is a small card with three tabs, <b>Pond</b>, <b>Vent</b> and <b>Here</b>. It moves out of the way of open panels. The magnifier stays the tool for reading one spot of water, and it only appears over water.</li>
<li><b>Vital signs:</b> tiles for colonies, strains, oxygen in the air and viruses, with small trend lines on larger screens. Dormant colonies are included in the first two. Large numbers are written out (“13.6 trillion”).</li>
<li><b>Speed ▾:</b> 1 min/s, 10 min/s, 1 hr/s, 6 hr/s, 1 day/s or Max (as fast as the computer allows). ❚❚ pauses.</li>
<li><b>Water ▾:</b> Natural or a color map of Temperature, Light, Oxygen, CO<sub>2</sub>, Sulfide, Iron, Iron sulfide, Hydrogen, pH, Organics, Nitrate, Ammonia, Phosphate, Iron phosphate or Viruses; also turns the readings panel on or off.</li>
<li><b>Life ▾:</b> the species key (the nine biggest species with their share; tap one to highlight it while everything else fades), color colonies by <b>Species</b> (default), <b>Light use</b> or <b>Family line</b>, and a <b>Bright</b>, <b>Soft</b> or <b>Earthy</b> palette. Each choice is remembered on that device.</li>
<li><b>Panels:</b> History (eras, family tree and lab data; chapter 10), Life forms (a summary of the pond, living, dormant and extinct species, and a comparison table; chapter 13), Rewind (step back to any of the last several sim-hours) and Tour (one minute or five). Opening one bottom-bar panel closes the others.</li>
</ul>
<h2>Looking closely</h2>
<div class='two'><div>
<p><b>Magnifier.</b> Moving the pointer over the pond slows time briefly and shows a magnifying lens; the nearest colony is ringed. Clicking opens it. On a phone, slide a finger: the lens appears just above it, and resting on a colony for one second, then lifting, opens it (a ring fills to show the second). The lens stays a few seconds after lifting so you can also tap inside it.</p>
<p><b>Colony panel.</b> Shows the species (with its color swatch), the strain, its ancestry (mutations since the first ancestor, generation), a live “How it works” diagram of what goes in and comes out, size, stored sugar, energy, age, where it lives, best temperature (set by its proteins), how viruses can infect it, its body plan and the strength of every ability. ◀ ▶ (or the arrow keys) step through all living colonies; the magnifier follows the open colony; <b>Show relatives</b> rings its kin; <b>Share</b> draws a picture card on the device (4:5 or 9:16) with its story, abilities, seed, engine and pond date. <b>Report</b> makes a PDF about the colony on the visitor’s own device: an organism record (its parts, ancestors, up to ten DNA changes, gene table and specimen details) or a class report with questions.</p>
<p><b>How colonies are drawn.</b> Each dot is a colony; its size is how much life it holds, so a many-celled colony is the same size as any colony with the same amount of life, drawn as a faint disc packed with outlined cells. Zoomed in, abilities appear as features: a purple rim for pigment, green specks for photosynthesis, a red eyespot for sensing, red barbs for predators, and a tail for swimmers.</p>
<p><b>Moment rings.</b> Rings mark recent moments: one that follows the colony it happened to (gold for a first), or a dashed circle on the spot for something that happened in a place (red for a die-off). They fade over three pond days. Tap one to replay it.</p>
</div><figure style='flex:0.55'><img class='shot' src='img/g8-colony.jpg'><figcaption><b>Colony panel</b> (Pond 7, <i>Hydrogenovora immunis</i>): what it takes in flows into the cell from the left, what it gives off fans out to the right. It swims (tail), senses light (the red <b>eyespot</b>) and remembers viruses; “zz” marks a sleeping virus in its DNA.</figcaption></figure></div>
<h2 style='page-break-before:always'>On a phone</h2>
<figure style='width:86%;margin-left:auto;margin-right:auto'><img class='shot' src='img/g9-phone.jpg'><figcaption><b>A phone held sideways:</b> the whole pond fits, with slim bars, small tiles and the readings as a card on the rock. The pond is easiest to enjoy on a larger screen.</figcaption></figure>
<div class='keep'><div>
<ul>
<li><b>Upright:</b> the page shows a picture, asks you to turn the phone, and links to pages that read well upright.</li>
<li><b>Sideways:</b> the whole pond fits; on narrow screens the less-used buttons are under <b>More</b>.</li>
<li><b>Panels</b> slide in over the pond and are see-through, so the selected colony stays visible behind them.</li>
<li><b>Replays</b> show a large <b>✕ Back to live</b> at the top and <b>✕ Exit replay</b> in the bottom bar.</li>
<li><b>While you were away:</b> on return, a card summarizes what happened since your last visit on that device (stored only on that device, so every visitor gets their own).</li>
</ul></div></div>
</section>

<section class='chapter'>
<div class='kicker'>Chapter 3</div><h1>How the live pond reaches the web</h1>
<p class='lede'>There is one official world. It runs on the creator’s Windows PC, and the website shows copies of it.</p>
<figure>{SVG_ARCH}<figcaption><b>The publishing pipeline.</b> The PC runs and saves the world; every 30 minutes a scheduled task on the PC publishes the newest snapshot and moments to Cloudflare (with a backup copy on GitHub every 6 hours); visitors download them and play the world forward themselves.</figcaption></figure>
<div class='callout'><b>Everything runs in the browser.</b> Primordial Pond is a single web page. The whole simulation is written in plain JavaScript (no frameworks or libraries) and runs inside the browser, using Web Workers on several processor cores with the water grid in shared memory. There is no simulation server: the PC runs the official world in Chrome, and visitors run their own copies of its latest save.</div>
<h2>On the PC</h2>
<ul>
<li>The official world, <b>Pond 8</b> (engine v3.3, started 22 December 2026), runs in a pinned Chrome tab at <code>{BACKUP}/watch/?pond=8</code>, using all the cores of a small PC (Intel N100, 4 cores, 16 GB). It covers 40 to 110 pond years a day. It resumes by itself after a restart or Windows update, refreshes itself once a day, keeps the speed it was last set to (Max), and asks before the tab is closed.</li>
<li>It saves to <code>Documents\\evolution-sim\\saves-pond8\\</code>: <code>latest.evo</code> every 5 minutes, <code>previous.evo</code>, and <code>history-*.evo</code> copies about every 30 minutes (gzip-compressed, about 3 to 5 MB each).</li>
<li>Moments are saved in <code>saves-pond8\\moments\\</code> as <code>.evoclip</code> files plus a <code>moments.json</code> list with each moment’s explanation. Each world keeps its own moments.</li>
<li>Every engine version is kept in <code>Documents\\evolution-sim-versions\\</code>, and the main ones stay online under <code>/v1/</code> to <code>/v3.2/</code>, so archived ponds open with the engine they ran on.</li>
</ul>
<h2>Publishing</h2>
<p>A Windows scheduled task on the PC (“Primordial Pond - publish live pond”) runs every 30 minutes. It updates its own copy of the code from GitHub, runs <code>tools/publish-live.js</code> on <code>latest.evo</code> and the eight newest moment clips, then <code>tools/publish-r2.js</code> uploads them to the Cloudflare R2 bucket the site reads from: the snapshot under a new time-stamped name, then the small pointer <code>pond8.json</code> that names it, then older snapshots are deleted (the previous one is kept for anyone mid-download). Every 6 hours it also commits a copy to GitHub as a backup. The tool refuses damaged saves and saves whose ledger no longer balances, and nothing ever changes code or data to make a check pass. If the newest save is more than an hour old, it shows a Windows alert that the pond seems to have stopped instead of publishing; every run is logged in <code>Documents\\evolution-sim\\publish-log.txt</code>. The R2 upload key is kept only on the PC (<code>r2-key.json</code>).</p>
<h2>Watching</h2>
<p>A visitor who opens <code>{SITE}/watch/?watch</code> downloads the snapshot (and the moments list) and runs the same engine in their own browser. Because the simulation is deterministic, their copy unfolds exactly as the PC’s did. The full moments list is shown with explanations; the eight newest are playable. If they leave the page open and the real pond gets more than an hour ahead, a “catch up” button appears.</p>
<div class='callout'><b>Why not stream from the PC?</b> Playing a snapshot forward needs no server, costs nothing to host, works for any number of visitors and can never affect the real pond. Snapshots go to Cloudflare R2 rather than GitHub because storage there can be overwritten and deleted: GitHub keeps every version forever, about 70 MB a day at this rate.</div>
<h2>Story pages</h2>
<p>Each publish also writes <code>pond8-story.json</code> (built by <code>tools/pond-story.js</code> from the save and the moment list): the eras, every species that reached 8 colonies, and the moments, counted exactly as the History panel counts them. A Cloudflare Pages Function (<code>functions/ponds/</code>, drawing with <code>lib/ponds-pages.js</code>) turns it into web pages on request, so nothing is stored and the pages always match the latest snapshot; <code>/ponds/sitemap.xml</code> lists them for search engines. When a new pond starts, it gets its own pages; the old pond’s pages stay as an archive at <code>/ponds/</code>, with its seed and final saves. The story pages and live files are the only parts of the site that a server has to answer.</p>
<h2>Determinism and fingerprints</h2>
<p>All randomness comes from a seeded generator, and the engine uses its own exact math routines so every computer gives bit-identical results. Each save carries a fingerprint of the full world state, which is how resumes, replays and engine upgrades are checked: same state and same steps must give the same fingerprint.</p>
</section>

<section class='chapter'>
<div class='kicker'>Chapter 4</div><h1>The world</h1>
<p class='lede'>A two-dimensional slice through a small, warm, iron-rich pond on the young Earth, about four billion years ago.</p>
<figure>{SVG_POND}<figcaption><b>The pond in cross-section (v2.4 worlds).</b> Sunlit shelf, slope, deep basin with the vent, and a beach rising to the right. Currents (dashed) turn the water over; dead matter and minerals settle as mud.</figcaption></figure>
<table class='tbl'><thead><tr><th style='width:24%'>Part</th><th>How it is modeled</th></tr></thead><tbody>
<tr><td class='fn'>Space and time</td><td>160 × 48 patches of 5 × 5 cm (5 cm thick); one step is one minute. A sim-year is 36 days of 24 hours, so seasons pass quickly.</td></tr>
<tr><td class='fn'>Pond floor</td><td>A shelf about 30 cm deep, a slope, a 2.4 m basin and a rising beach. Rock holds no water: nothing flows, mixes, settles or swims into it. Worlds made before v2.4 keep a flat floor and run exactly as they always did.</td></tr>
<tr><td class='fn'>Water movement</td><td>Overturning currents built from a few smooth flow patterns that drift with time (about 0.2 mm/s on average, stronger in storms), plus eddy mixing (10<sup>−5</sup> m²/s) and convection when cold water sits on warm.</td></tr>
<tr><td class='fn'>Light</td><td>A day–night cycle and seasons; light fades with depth and is shaded by cells, dead matter and minerals. A young, faint sun brightens from 85% to 100% over the first 1,000 years. Ozone forms only once there is oxygen.</td></tr>
<tr><td class='fn'>Heat</td><td>Sunlight warms the water, the surface loses heat to the air, the vent adds heat. Shallow water warms and cools faster than deep water.</td></tr>
<tr><td class='fn'>Vents</td><td>The first vent, where life begins, lasts 150–250 years at 60–120% strength (always 100% before v3.3); new ones open elsewhere in the basin with different mixes of hydrogen, hydrogen sulfide and iron, until the planet’s heat fades. The plan is set by the seed. A vent with more iron than sulfide leaves dissolved iron behind, which binds phosphate (as vivianite) and sulfide (as iron sulfide); this is what ended Ponds 6 and 7.</td></tr>
<tr><td class='fn'>Weather (v3.2)</td><td>Ordinary clouds (0–40% dimming, drifting over a day or so) and storms that come with the seasons. A storm dims sunlight by up to 70%, strengthens currents and quadruples gas exchange with the air; lightning turns N<sub>2</sub> into nitrate (with O<sub>2</sub> once there is oxygen, otherwise by splitting water, which releases H<sub>2</sub>); rain at up to 10 mm an hour dilutes the top layer (what it pushes out goes to the open sea) and cools it toward the air temperature; runoff washes about 0.5 mmol phosphate, 5 mmol iron and 1 mmol fine iron-oxide mud a storm in from both banks, taken from the crust’s account. Worlds made before v3.2 keep looks-only storms.</td></tr>
<tr><td class='fn'>Air</td><td>A finite atmosphere above the pond exchanges CO<sub>2</sub>, O<sub>2</sub>, N<sub>2</sub>, H<sub>2</sub> and CH<sub>4</sub> with the surface water.</td></tr>
<tr><td class='fn'>Sea and rivers</td><td>The pond slowly swaps water with the open sea (about a 200-day flush), so nutrients cannot pile up or vanish entirely.</td></tr>
<tr><td class='fn'>Mud</td><td>Dead matter and minerals sink and collect on the floor, are stirred up again (more in storms) and are slowly buried into the crust.</td></tr>
<tr><td class='fn'>Catastrophes</td><td>From roughly year 60–150 on, every century or two: asteroid impacts (dust dims the sun), ice ages and volcanic eruptions.</td></tr>
</tbody></table>
</section>

<section class='chapter'>
<div class='kicker'>Chapter 5</div><h1>Chemistry and energy</h1>
<p class='lede'>The pond is a chemical system first. Life has to make a living inside it, by real thermodynamic rules.</p>
<figure>{SVG_CYCLES}<figcaption><b>Where matter goes.</b> The vent and the air feed the water; living cells turn chemicals into bodies and energy; the dead rot or sink; minerals form and settle; some matter is buried for good.</figcaption></figure>
<div class='two'><div>
<h3>Substances tracked</h3>
<table class='tbl'><tbody>{species_rows}</tbody></table>
</div><div>
<h3>Rules every reaction follows</h3>
<ul>
<li>Each substance has a standard Gibbs energy and enthalpy. A reaction runs only when it releases free energy (ΔG &lt; 0) at the actual temperature and concentrations, and slows as it nears equilibrium.</li>
<li>Cells capture about half of a reaction’s free energy and need at least 10 kJ/mol to use it; the rest, and the enthalpy balance, become heat.</li>
<li>Water chemistry: carbonate buffering sets pH; ammonia becomes more available as pH rises (pK<sub>a</sub> 9.25).</li>
<li>Reactions in the water include iron sulfide and vivianite (iron phosphate) forming, iron rusting with oxygen, sulfide and organic oxidation, signal molecules breaking down, and the decay of dead matter into organics, ammonia, phosphate and sulfide.</li>
<li>Cells add many more through their enzymes: hydrogen carbon fixation, methane making, fermentation, breathing oxygen, water-splitting photosynthesis, nitrogen fixation, nitrification, denitrification and others.</li>
</ul>
<div class='callout'><b>The ledger.</b> Totals of carbon, hydrogen, oxygen, nitrogen, phosphorus, sulfur and iron, and total energy, are compared every sim-hour. A drift larger than one part in two million raises a “Ledger alarm” and keeps a replay clip from just before it, so the exact step can be found.</div>
</div></div>
</section>

<section class='chapter'>
<div class='kicker'>Chapter 6</div><h1>DNA, genes and proteins</h1>
<p class='lede'>Every colony carries a genome of DNA letters. Everything it can do comes from reading that DNA, and the genome changes only through mutation and gene exchange.</p>
<figure>{SVG_DNA}<figcaption><b>From DNA to ability.</b> A gene starts at the promoter TATAAT, followed within 36 letters by the start codon ATG; the protein is read with the real genetic code until a stop codon.</figcaption></figure>
<h2>Reading the genome</h2>
<ul>
<li><b>Genes:</b> any TATAAT promoter followed by ATG within 36 letters starts a gene. The six letters after the promoter set its strength (more A’s, louder; 25–100%). Proteins shorter than 8 amino acids do nothing.</li>
<li><b>Functions:</b> in v2.4, the closer a stretch of the protein matches an ability’s 6-letter <i>motif</i>, the stronger that ability. Since v3 its physical properties decide (chapter 13).</li>
<li><b>Cost:</b> every expressed amino acid costs upkeep, so useless genes are a burden and tend to be lost.</li>
<li><b>Enzymes:</b> a protein matching the enzyme motif runs one reaction from a library; the rest of its sequence (its “binding pockets”) decides which reaction — so new metabolisms arise by mutation.</li>
<li><b>Switches:</b> regulator proteins bind a gene’s <i>operator</i> (the 4 letters after the promoter) and turn it up or down with light, food, oxygen, hunger, signals, position in the body (outer, front, back). Upkeep follows what is actually expressed.</li>
<li><b>Neurons:</b> neuron proteins connect senses to actions with weights read from the sequence, giving simple evolvable nervous systems (see Chapter 8).</li>
<li><b>Best temperature:</b> the share of certain amino acids (I, V, Y, W, R, E, L) in a strain’s proteins sets its optimum temperature, as in real thermophiles. Growth roughly doubles per 10 °C below the optimum (Q<sub>10</sub> = 2) and falls off sharply above it.</li>
</ul>
</section>

<section class='chapter'>
<div class='kicker'>Chapter 7</div><h1>How evolution happens</h1>
<p class='lede'>No ability is handed out. Colonies that happen to carry useful DNA grow and divide; the rest starve, are eaten, or are killed by viruses.</p>
<figure>{SVG_EVO}<figcaption><b>The evolutionary loop.</b> Each colony runs through this cycle continuously; mutation supplies variation and the pond does the selecting.</figcaption></figure>
<h2>Mutation</h2>
<p>When a colony divides, 60% of divisions produce a mutant lineage, which starts as 20% of the colony (each dot is a colony of many cells, so this stands in for a mutant arising and spreading within it; mutation supply scales with colony size). Each mutation event makes one to three changes:</p>
<table class='tbl'><thead><tr><th style='width:34%'>Kind</th><th style='width:12%'>Share</th><th>What it does</th></tr></thead><tbody>
<tr><td class='fn'>Letter change</td><td>66%</td><td>One DNA letter becomes another.</td></tr>
<tr><td class='fn'>Insertion</td><td>10%</td><td>1–3 random letters inserted (can shift the reading frame).</td></tr>
<tr><td class='fn'>Deletion</td><td>10%</td><td>1–3 letters removed.</td></tr>
<tr><td class='fn'>Gene duplication</td><td>6%</td><td>A whole gene with its promoter is copied next to itself — a spare copy free to take on a new job.</td></tr>
<tr><td class='fn'>Segment duplication</td><td>3%</td><td>A stretch of 60–460 letters is doubled.</td></tr>
<tr><td class='fn'>Large deletion</td><td>5%</td><td>30–230 letters lost (genomes over 300 letters).</td></tr>
</tbody></table>
<p>The <b>DNA repair</b> ability lowers the mutation rate. Genomes are limited to about 6,000 letters.</p>
<h2>Gene exchange</h2>
<ul>
<li><b>Pilus swapping (conjugation):</b> neighbors trade DNA at division.</li>
<li><b>DNA uptake:</b> cells can splice in DNA left behind by the dead.</li>
<li><b>Virus delivery (transduction):</b> a virus can carry a piece of one host’s DNA into another.</li>
<li><b>Partners kept inside:</b> a cell that can host may keep a swallowed cell alive as a permanent partner, as mitochondria and chloroplasts began.</li>
</ul>
<h2>Selection</h2>
<p>Colonies die from starvation, being eaten or grazed, viruses, heat or cold beyond their tolerance, oxygen poisoning and old age. Bigger bodies run slower per gram but are harder to eat. Die-offs record their causes (for example “deaths from starvation (83%)”), along with what changed in the water.</p>
<h2>Bodies</h2>
<figure>{SVG_BODY}</figure>
<p>Cell glue keeps daughters together; axis growth lines them up into long bodies; a body-size regulator doubles the body before it reproduces; edge, head and tail switches let cells in different positions express different genes. With a cell wall, a body anchored to the floor can stand upright like a frond.</p>
</section>

<section class='chapter'>
<div class='kicker'>Chapter 8</div><h1>What can evolve</h1>
<p class='lede'>All 40 abilities. The motif is the 6-letter pattern that gave each one in engine v2.4; since v3.0 abilities come from a protein’s physical properties instead (chapter 13).</p>
{func_tables}
<h2>Senses and actions</h2>
<p><b>Senses (20):</b> {senses}.</p>
<p><b>Actions (13):</b> {actions}.</p>
<p>Neurons link senses to actions, and signals between colonies (an ordinary signal, a short-lived alarm call and a long-lasting scent mark) let behavior spread through a group. Light makers (luciferase) let colonies glow, which others can sense as flicker.</p>
</section>

<section class='chapter'>
<div class='kicker'>Chapter 9</div><h1>Viruses</h1>
<p class='lede'>Viruses evolve with their hosts and are one of the strongest forces in the pond.</p>
<ul>
<li><b>Doors:</b> every virus strain binds one of six surface proteins — the organic-food, ammonia or phosphate pump, the outer-membrane protein, the swimming tail or the sticky hairs — and only infects colonies whose version of that protein matches its shape.</li>
<li><b>Escape and pursuit:</b> hosts escape by changing or dropping the door (which can cost them, as when pumps are lost); viruses mutate to follow.</li>
<li><b>Bursts:</b> an infected cell releases about 60 new particles; free viruses decay at a few percent per hour and drift with the water. Up to 48 strains are tracked; a new strain replaces the rarest.</li>
<li><b>Sleeping viruses (lysogeny):</b> a virus can tuck its DNA into the host and ride along for generations, waking under stress.</li>
<li><b>Carrying genes:</b> waking viruses sometimes carry host DNA into another cell.</li>
<li><b>Immunity (CRISPR):</b> colonies can evolve a memory of past attackers and cut up those viruses next time.</li>
</ul>
<div class='callout warn'><b>Seen in the ponds:</b> viruses drove colonies to drop their ammonia and phosphate pumps (the doors), which helped them escape but left them short of phosphate — the main cause of Pond 5’s crash around year 4, before it recovered.</div>

<div class='kicker' style='margin-top:22pt'>Chapter 10</div><h1>Moments and the record</h1>
<h2>Species names</h2>
<p>Each species (a group of colonies with the same set of abilities and reactions) is named once, when it first appears, and the name is saved with the world. The first word says how it lives — <i>Phagovorax</i> (predator), <i>Photocystis</i> (photosynthesizer), <i>Oxygenia</i> (oxygen maker), <i>Methanovora</i> (methane eater), <i>Methanogena</i> (methane maker), <i>Saprovora</i> (organic eater), <i>Ferrovora</i>, <i>Sulfovora</i>, <i>Nitrovora</i>, <i>Aerovora</i> (oxygen breather) or <i>Hydrogenovora</i> (hydrogen eater). The second is its rarest trait — <i>natans</i> (swims), <i>colonialis</i> (clusters), <i>immunis</i> (virus-proof), <i>rubra</i> (pigmented) and so on. If a name is taken, a second trait or a Roman numeral is added. Names are never reused.</p>
<h2>History</h2>
<div class='two'><div>
<p>The <b>History</b> panel tells the pond’s story. A chart shows colonies over time with the <b>eras</b> shaded; an era begins when a new way of living passes half of all colonies (takeovers less than half a year apart count as one era), and the first era, <i>The first colonies</i>, runs from the start to the first takeover. Eras are listed newest first, each with its years, new species, species that died out, die-offs, the species that led it and an explanation of how it began. Tapping a species opens its <b>card</b>, with a lifetime bar shaded by era, its peak share of the pond and all its traits. <b>Watch a typical day</b> replays the “typical day” saved five pond days into each era; for eras before that feature, <b>Watch a moment from this era</b> replays the nearest saved moment. History counts species that reached at least 8 colonies.</p>
<p>The <b>Family tree</b> tab draws every species as a line from its first to its last record (gray with † when extinct, green when alive), thickness by peak size, branching from its ancestor. The <b>Lab data</b> tab holds what used to be <i>Ledger &amp; events</i>: life, the air, water and mud, the element and energy checks, and the full event log (routine entries hidden by default).</p>
</div><figure style='flex:0.8'><img class='shot' src='img/p6-history.jpg'><figcaption><b>History</b> (Pond 6, year 170).</figcaption></figure></div>
<h2>Moments</h2>
<ul>
<li><b>Moments</b> are caught automatically: a new ability, a takeover (over 50% of colonies), a <b>population boom</b> (the pond at least doubles in a day; at most one every 3 days), a <b>species boom</b> (a species at least doubles and gains 100 or more colonies in a day; each species at most once in 10 days), a die-off, a form dying out, an ability fading out or coming back, oxygen milestones, ledger alarms, and a <b>typical day</b> five pond days into each new era. Each clip is a save from about half a day before the event; playing it re-runs the world exactly, with captions pointing at the spot.</li>
<li><b>Replays</b> ring colonies in red as they die and newborns in green during booms, and a <b>Happening now</b> list shows events within five pond days of the moment.</li>
<li><b>Life forms</b> groups colonies by what they can do (for example “light-catching, walled hydrogen carbon-fixer”), with share of life, first appearance and what each evolved from. Extinct forms stay on the record in the <b>Fossil record</b> tab. <b>Summary</b> and <b>Dormant</b> are described in chapter 13.</li>
</ul>
<div class='two'><figure><img class='shot' src='img/p6-tree.jpg'><figcaption><b>Family tree</b> tab (Pond 6).</figcaption></figure><figure><img class='shot' src='img/p6-fossils.jpg'><figcaption><b>The fossil record</b> (Pond 6): extinct forms, newest first, with what was happening in the pond when each died out.</figcaption></figure></div>
</section>

<section class='chapter'>
<div class='kicker'>Chapter 11</div><h1>How close to real life</h1>
<p class='lede'>A realistic miniature of a microbial pond in its chemistry and in how individual microbes behave; much less realistic in how much evolution can happen in it.</p>
<h3>Scorecard (author’s estimate)</h3>
""" + bar('Chemistry and energy', 80) + bar('Individual microbes', 75) + bar('Viruses', 70) + bar('Physical world', 60) + bar('Genetics', 45) + bar('Time scale', 20) + bar('Population size', 10) + """
<h2>Checked against real measurements</h2>
<table class='tbl'><thead><tr><th>Quantity</th><th>Simulation</th><th>Real world</th><th>Verdict</th></tr></thead><tbody>
<tr><td>Cells per mL</td><td>~10<sup>6</sup></td><td>10<sup>5</sup>–10<sup>7</sup> in ponds</td><td>realistic</td></tr>
<tr><td>Biomass (mg C/L)</td><td>0.47</td><td>0.1–2</td><td>realistic</td></tr>
<tr><td>Doublings per day</td><td>0.14</td><td>0.1–2 (slow hydrogen-eaters)</td><td>realistic, slow end</td></tr>
<tr><td>Dissolved phosphate (µM)</td><td>0.21</td><td>0.04–1 (iron-rich early oceans)</td><td>realistic</td></tr>
<tr><td>Dissolved iron Fe<sup>2+</sup> (µM)</td><td>122</td><td>40–120 (Archean oceans)</td><td>realistic, high end</td></tr>
<tr><td>Virus burst size</td><td>60</td><td>10–500</td><td>realistic</td></tr>
<tr><td>Virus decay</td><td>~4% per hour</td><td>1–10% per hour</td><td>realistic</td></tr>
<tr><td>Q<sub>10</sub> of growth</td><td>2</td><td>1.5–3</td><td>realistic</td></tr>
<tr><td>Swimming speed</td><td>~50 µm/s</td><td>20–50 µm/s (bacteria)</td><td>realistic</td></tr>
<tr><td>Current speed</td><td>~0.2 mm/s</td><td>mm/s to cm/s in ponds</td><td>gentle</td></tr>
</tbody></table>
<p class='small'>Benchmarks measured on Pond 3 (engine v2.2) over one simulated day, plus Pond 5 currents (v2.4).</p>
<h2 style='page-break-before:always'>The remaining differences</h2>
<table class='tbl'><thead><tr><th style='width:26%'>Area</th><th>Real life</th><th>Simulation</th></tr></thead><tbody>
<tr><td class='fn'>Numbers</td><td>Trillions of cells in a pond this size</td><td>Hundreds to a few thousand colonies; each dot stands for many cells. Less variety, more chance, easier extinction.</td></tr>
<tr><td class='fn'>Time</td><td>About a billion years from first cells to oxygen-making ones</td><td>36-day years and boosted mutation so change is visible within days of real time</td></tr>
<tr><td class='fn'>Space</td><td>Three-dimensional, from meters to micrometers</td><td>A 2D slice with 5 cm patches; cells inside a patch share its water</td></tr>
<tr><td class='fn'>Proteins</td><td>Function from 3D folding</td><td>Function from the amino acids’ physical properties and short binding sites, not a folded shape; real genetic code and real mutation types</td></tr>
<tr><td class='fn'>Mud</td><td>Living, layered sediment that releases nutrients and methane</td><td>Four living layers since v3.0; phosphorus locked in minerals can be freed by cells since v3.3</td></tr>
<tr><td class='fn'>Chemistry</td><td>Thousands of compounds</td><td>21 tracked substances; organics are one acetate-like pool</td></tr>
<tr><td class='fn'>Currents</td><td>Wind-driven, often cm/s at the surface</td><td>Smooth overturning, about 0.2 mm/s; storms stronger</td></tr>
</tbody></table>
<h2>Next steps toward real life</h2>
<ol>
<li><b>More individuals:</b> spreading the life code across all CPU cores, or faster hardware, to reach tens of thousands of colonies.</li>
<li><b>Graphics-card acceleration</b> for the water and chemistry, for much larger or finer worlds.</li>
</ol>
</section>

<section class='chapter'>
<div class='kicker'>Chapter 12</div><h1>Pond 5: the first day</h1>
<p class='lede'>An early official world, started 8 December 2026 on engine v2.4 (seed 20261211). By the morning of 9 December it had reached year 61 with about 3,100 colonies and 2,460 strains.</p>
<table class='tbl'><thead><tr><th style='width:16%'>Sim-year</th><th>What happened</th></tr></thead><tbody>
<tr><td>0</td><td>World created: an early-Earth sea with no oxygen, iron-rich water and one hydrothermal vent.</td></tr>
<tr><td>0.1</td><td>Life seeded at the vent: 120 colonies of one ancestor that can pump nutrients and fix carbon with hydrogen.</td></tr>
<tr><td>0.3</td><td>First iron rusting.</td></tr>
<tr><td>0.6–0.7</td><td>Viruses appear, then sleeping viruses, virus resistance and viruses moving genes between cells.</td></tr>
<tr><td>0.75–2</td><td>Cell walls evolve and take over; several mass die-offs as hydrogen runs short.</td></tr>
<tr><td>2.3</td><td>Light-catching pigment evolves; within months over half the colonies carry it. Population booms to ~3,500.</td></tr>
<tr><td>2.9–3.1</td><td>Ammonia and phosphate pumps fade out under virus pressure; slow starvation follows.</td></tr>
<tr><td>4</td><td>Crash to about 25 colonies; recovery begins as the phosphate pump returns.</td></tr>
<tr><td>15</td><td>Back to ~290 colonies; nearly all light-catching and walled.</td></tr>
<tr><td>43–44</td><td>Head-and-tail bodies evolve and take over; bioluminescence (glowing cells) appears.</td></tr>
<tr><td>46.5</td><td>Long bodies: daughter cells added in a line.</td></tr>
<tr><td>47.5</td><td>A walled photosynthesizer: the first form able to split water and make oxygen.</td></tr>
<tr><td>61</td><td>About 3,100 colonies; oxygen in the air still effectively zero, as dissolved iron absorbs it first.</td></tr>
</tbody></table>
<figure style='width:78%;margin-left:auto;margin-right:auto'><img class='shot' src='img/phone-land.jpg'><figcaption><b>Pond 5 on a phone held sideways</b> at year 61.</figcaption></figure>
</section>


<section class='chapter'>
<div class='kicker'>Chapter 13</div><h1>Engine v3, Ponds 6 to 8</h1>
<p class='lede'>Engine v3 removes most of the simulation’s built-in assumptions about what life can do. It has run the site since 11 December 2026: v3.1 for Pond 6, v3.2 for Pond 7 and v3.3 for Pond 8, the live pond now. Version-3 saves cannot be opened by v2.4, and v2 saves cannot be opened by v3.</p>
<h2>Living mud</h2>
<ul>
<li>The floor is four layers of mud (about 6, 6, 8 and 10 cm) with their own pore water. Dissolved substances diffuse between the water and the layers about ten times slower than in open water, and the layers are slowly buried.</li>
<li>The same reactions run in every layer: dead matter rots, iron sulfide and vivianite form and dissolve, rust is reduced back to dissolved iron where there is no oxygen and releases its phosphate, and carbonate buffers the acidity.</li>
<li>When methane, hydrogen, nitrogen or CO₂ in the mud pass saturation at that depth, the excess rises to the air as bubbles.</li>
<li>Settled cells and buried mats can live in the top layer, in the dark, on the mud’s own chemistry; storms and swimming bring them back out.</li>
<li>The mud is drawn in bands colored by its chemistry: black with iron sulfide, rusty with iron oxide, olive with dead matter, blue-gray with vivianite.</li>
</ul>
<h2>Abilities from protein physics</h2>
<p>In v2.4 each ability is triggered by a 6-letter keyword (motif) in a protein. In v3.0 all 39 abilities follow from the physical properties of the amino acids instead:</p>
<ul>
<li><b>Amino acids</b> carry real properties: how much they repel water (Kyte–Doolittle), charge, size, ring structure and hydrogen bonding.</li>
<li><b>Binding:</b> every substance, plus light, cell-surface sugar, the signal molecule and two body-gradient molecules, has an ideal 4-amino-acid site modeled on real ones. Any stretch of a protein holds a substance as well as its properties match. Binding strengths are set so a random protein rarely holds a given substance (about 1 in 30).</li>
<li><b>Membrane proteins:</b> a stretch of about 15 water-repelling amino acids crosses the membrane. A membrane protein that holds ammonia, phosphate or organics pumps them in; one that holds light is a pigment; one that holds food, oxygen or light steers the cell.</li>
<li><b>Enzymes:</b> a protein that holds the starting substances of any reaction in the library, at least one product, and has a catalytic amino acid (H, C, D, E or K) beside a substrate site speeds that reaction. Enzymes work both ways; chemistry decides the direction, and uphill only with light. The five named metabolisms of v2 are no longer separate code.</li>
<li><b>Gene switches</b> are proteins with a strongly positive DNA-gripping helix that also hold a molecule: what they hold decides what they sense (light, food, oxygen, hunger, signals, touching neighbors, head or tail gradients). A DNA-gripping helix with a catalytic residue beside it repairs DNA instead.</li>
<li><b>Motors and surfaces:</b> swimming needs a coiled-coil rod turned by a membrane stator; engulfing needs a filament motor with an ATP site; sticking and cell glue grip surface sugar; walls come from collagen-like glycine repeats; tough membranes from proteins with several membrane helices; digestion from a protein that grips an organic chain twice and cuts it.</li>
<li><b>Glowing, signal making and DNA uptake</b> come from matching combinations of sites (luciferase-like, synthase-like, channel plus pilus).</li>
<li><b>Gene swapping</b> needs a pilus plus a DNA-cutting relaxase; <b>virus memory (CRISPR)</b> a DNA-gripping helix with cutting residues on both sides, like Cas9; <b>keeping a partner</b> a membrane protein that grips a partner’s surface and passes it food; <b>long bodies</b> a filament aligned with the head–tail gradient; <b>bigger bodies</b> a protein that keeps cells dividing while it feels neighbors and the body gradient.</li>
<li><b>Viruses</b> must fit the loop a protein shows outside the cell, so resistance and escape follow the real protein sequence.</li>
<li><b>Neurons</b> are ion channels: two or more membrane helices with a potassium-channel-style selectivity filter (T-x-G-Y/F-G). The amino acids after the filter wire the neuron. An input whose stretch is a binding site senses what it holds (in the membrane it reads the gradient ahead); other inputs, the outputs and the links between neurons are still read from the amino acids by a fixed wiring code.</li>
<li><b>The first ancestor</b> is grown in a nursery: binding loops selected from random ones and joined by random linkers into a carbon-fixing enzyme and two pumps. It carries no keyword genes at all: every other ability must be found by mutation.</li>
</ul>
<h2>Cell view</h2>
<p>In the colony details, “How it works” shows real molecules (ball-and-stick: CO₂, hydrogen, methane, ammonia, phosphate, sugar rings) flowing in and out. <b>⤢ Open cell view</b> opens a full-screen cutaway of the cell, tinted in the strain’s color, drawn only from what the colony really has: a membrane of two lipid layers (thicker with a toughening protein, with an outer coat if it has a wall); pumps in the membrane with their cargo passing through; pigments with light from the sun; sensors, sticky hairs, pili and tails; enzymes inside turning their own substrates into products; switches, repair and CRISPR proteins near the DNA; and the DNA itself as a twisted loop (a figure eight, as bacterial DNA is supercoiled) with one arc per gene, teal for genes with a job and gray for those without, brighter the more a gene is made. Molecules in the water drift toward or away from the cell at its measured rates. Organics a cell makes collect inside as its food store (shown as sugar rings, more as the store grows). A little seeps out all the time — about 0.7% of the store an hour, halved by a tough membrane — as real microbes release a few percent of the carbon they fix; that leaked organic matter feeds organic-eaters. The rest reaches the water when the cell dies, bursts or is eaten. Each enzyme’s starting molecules dock on their own sides of it, a small flash marks the reaction, and its products leave. The side panel lists every kind of molecule in the view: measured flows (including ammonia, phosphate and sulfide taken in for growth), plus anything else drawn inside the cell; a new kind is added the moment it first appears. Tap any molecule to see its name and what it is doing (for example “carbon dioxide — docking on the carbon-fixing enzyme”); iron atoms are brown, oxygen red. Drag to turn it; tap a part or a gene to see what it does, why it works, and its amino-acid chain with the membrane helix, binding sites, catalytic residues and DNA grip marked. Nothing is drawn that the simulation does not have — the inside looks sparser than a real cell because ribosomes and other housekeeping machinery are not simulated one by one.</p>
<div class='two'><figure><img class='shot' src='img/p6-cell-protein.jpg'><figcaption><b>Cell view</b> of the strain above: pumps, sticky hairs and toughening proteins in the membrane, enzymes inside, the figure-eight DNA. A tapped enzyme (ringed) shows its protein — the amino-acid chain with its membrane, binding and catalytic parts colored.</figcaption></figure>
<figure><img class='shot' src='img/p6-cell-molecule.jpg'><figcaption><b>Tap a molecule</b> to name it: here a carbon dioxide docking on the hydrogen carbon-fixing enzyme. The side panel lists every molecule shown, with measured flows (µmol an hour).</figcaption></figure></div>
<h2>Body view</h2>
<p>For a many-celled organism, the cell view opens on the <b>whole body</b> first: its cells arranged by its real body plan (how many, round or long, upright on the floor, with a wall), drawn in the strain’s color with each part of the body outlined in its own color — front surface (amber), middle surface, back surface (violet) and core (gray). Swimming tails, pigments and sensors appear on the cells whose part of the body has them switched on. Beside it, each part lists its share of the cells and what it does there. Every cell carries the same DNA; gene switches that read a cell’s position decide what each part does, using the colony’s present surroundings. Tap a cell or a part to open the cell view for that kind of cell: only its switched-on proteins are drawn, and genes switched off there are dimmed on the DNA loop. <b>← Whole body</b> goes back. The engine knows a body’s cell count, shape and the job of each part, not where every cell sits, so the arrangement is drawn from those rules; for very large bodies each dot stands for several cells.</p>
<figure style='width:80%;margin-left:auto;margin-right:auto'><img class='shot' src='img/p6-body.jpg'><figcaption><b>Body view</b> of a 32-cell colony in Pond 6: cells colored by region (front, middle and back surface, core). Every cell carries the same DNA; its region decides which genes are switched on.</figcaption></figure>
<h2>Ancestry</h2>
<p><b>Ancestry</b> in the cell view traces the chain of strains from the first ancestor to the one you opened, keeping only the steps where its abilities changed. Drag the slider to any step to see that ancestor drawn the same way — its own genes and parts, placed where the colony you opened lives now — with what it gained (green) and lost (red) and when. <b>▶ Play</b> runs forward from the first ancestor, a step every 1.6 seconds; <b>Now</b> returns to the present strain. Marks under the slider show where gains and losses happened.</p>
<figure style='width:80%;margin-left:auto;margin-right:auto'><img class='shot' src='img/p6-ancestry.jpg'><figcaption><b>Ancestry slider</b> under the cell view: drag (or press Play) to step back through the 24 genetic changes that led to this strain over 3,056 mutations; the cell redraws as it was at each step.</figcaption></figure>
<h2>Start and update times</h2>
<p>Under the clock, the header shows when the world was started (date and time on the PC that created it) and, for people watching the live pond, when the snapshot they are watching was taken. Worlds started before this was added show no start time.</p>
<h2>Tour and ancestry shortcuts</h2>
<p>First-time visitors are offered a one-minute tour (6 steps) or the full tour, about five minutes and 20 steps in six chapters: the pond, one colony, its DNA, inside the cell, the big picture (Life forms, fossils, History, family tree) and your turn (sharing, your own pond, teaching). It has Back and Skip and leaves out the colony steps when nothing is alive; <b>Tour</b> in the footer replays it. Each life-form card has <b>How did it evolve?</b>, which opens the cell view and plays that form’s ancestry from the first ancestor.</p>
<h2>Clearer wording and the classroom pond</h2>
<ul><li><b>Names follow what a species eats.</b> A new species’ first word comes from what it was measured taking in and giving off, not from every reaction its genes allow. <i>Saprovora</i> (organic eater) is new. Names already given never change; where an old name and the measurements differ, the panel says so.</li>
<li><b>Plain events and eras.</b> The pond’s records are kept as they were and reworded when shown (<code>lib/plain.js</code>), in the pond, on the home page and on the story pages. An era that began with several changes is shown under the biggest one. <b>What was happening</b> starts with one or two sentences; <b>Show the numbers</b> opens the rest.</li>
<li><b>Readings in words.</b> Low, normal and high compare the pond with 19 saved moments from earlier ponds.</li>
<li><b>The classroom pond</b> (<code>/watch/?classroom</code>) opens a fixed save of Pond 7 at year 35, day 15, paused, the same for everyone.</li>
<li><b>Starting a pond.</b> The first pond day, which has no life, is run at full speed behind a <b>Warming up your pond</b> message.</li>
<li><b>First cells that could not feed.</b> About 2% of seeds used to give the first microbe an enzyme that could not run, and the pond died within a day or two. The engine now draws again in that case. All 7,919 possible starting sets were checked, with both kinds of first microbe: none fail now, and every pond that worked before starts exactly as it did.</li>
<li><b>Energy books.</b> The first v3.3 build left out the heat taken up when acid dissolves iron phosphate. Matter was always exact; the missing energy came to about 1.4 millionths of the pond’s heat by year 20 of Pond 8. The reaction now carries its heat, and the amount missed is entered once in each pond’s ledger.</li>
<li><b>Privacy page</b> (<code>/privacy/</code>): what stays on the visitor’s device and what is counted.</li></ul>
<h2>Records of one organism</h2>
<p><b>Report</b> in a colony’s panel makes a PDF on the visitor’s device; nothing is uploaded. The <b>organism record</b> has a picture of the cell as the site draws it, its parts with the genes that make them, its ancestors redrawn from their own DNA, up to ten changes that gave or took away an ability (each with the part before, the letters that changed and the cell after), a gene table and specimen details for citing it. The <b>class report</b> adds questions and an answer key. Light pages save ink.</p>
<h2>Smell and nerve switches</h2>
<p>Neurons can smell any dissolved substance a binding site holds — hydrogen, CO₂, methane, hydrogen sulfide, ammonia, sulfate, nitrate, iron and nitrogen gas as well as food, oxygen, light, phosphate and signals — as how much is present or, with a sensor, which way it gets stronger (29 senses in all). Neurons have a fourteenth action, <b>release transmitter</b>: gene switches whose sensing site holds the transmitter turn their genes on when the neurons fire, so the nervous system can control any protein the cell makes, not only the fixed actions.</p>
<h2>v3.1: learning, freer wiring and directional sight</h2>
<p>v3.1 added three things to the nervous system. None of them builds a brain or an eye; each gives evolution a new physical possibility.</p>
<ul>
<li><b>Freer wiring.</b> After a neuron’s channel filter the chain is read as synapses of three amino acids: the first decides whether it is an input, an output or a link from another neuron, the first two together choose which sense, action or neuron (every one of them can now be reached), and the third its strength. A neuron can have up to 6 inputs, 3 outputs and 6 links, and links can come from any of up to 64 neurons, so loops, memory and layered decisions are possible.</li>
<li><b>Learning.</b> A neuron that also carries a site holding the transmitter (a receptor, like a dopamine receptor) changes its own connection strengths during the colony’s life: a connection grows stronger when both sides were active just before the colony’s energy rose, weaker before it fell, and slowly drifts back to what the genes set. What a colony learns is saved with it and is not inherited; only the ability to learn evolves.</li>
<li><b>Directional sight.</b> Light arrives from four directions around a colony — sunlight, the glow of luminous organisms, and the shadows of nearby colonies — giving four new senses (see front, left, right, back; 33 senses in all). How well each direction is seen depends on where pigment is: a single cell’s eyespot (pigment with a sensor) sees only ahead, while in a many-celled body each side sees as well as the pigment its cells switch on there. A cluster of pigment cells on one side is the first step of an eye cup.</li>
</ul>
<p>Tests: element and energy ledger exact; resumes exactly across separate runs; colonies given neurons, learning and eyespots changed their connection strengths during their lives; with about 1,700 colonies full of brains it runs about 15% slower than v3.0.</p>
<h2>Exact resume</h2>
<p>Saves are taken only on every tenth step, when all cached reaction rates are refreshed, so a world resumed from a save runs exactly as it would have without the break. (Before this fix, a resume could drift slightly from the unbroken run; Pond 5 on v2.4 still has that small drift.)</p>
<h2>Measured roles</h2>
<p>Each colony records what its enzymes actually take in and give off. The inspector and each life-form card show it, for example “Measured: takes in hydrogen + CO₂, gives off organics”.</p>
<h2>Why it happened, and the fossil record</h2>
<p><b>What was happening.</b> Every notable event — a first, a new form, a die-off, an ability fading out, a vent surge — now carries a short explanation built from the pond’s hourly records of the day before: how the population changed, which forms grew or shrank, what ran out or built up in the water (hydrogen, CO₂, oxygen, organics, ammonia, phosphate, methane, sulfide, iron, nitrate, sulfate), how many colonies died and from what (starvation, being eaten, viruses, oxygen, ultraviolet or everyday hazards), and any change in temperature or viruses. It also explains the causes it can measure: for each big change in the water it says who used the substance up or made it (which forms, and what share), how that compared with what the vents supplied, and whether the mud, the air or chemical reactions took some; for forms that crashed it says what they lived on, how far they had boomed, whether all colonies together were using up the vents’ whole supply, and whether a vent surge that fed the boom had just ended. A new form also says what it gained or lost compared with the form it came from. Unnamed metabolisms now get readable names (for example “cell making methane from hydrogen and organics”). In <b>Moments</b>, tap <b>What was happening</b> under any moment; during a replay the caption adds it when the moment arrives. Watchers of the live pond see the same text.</p>
<h2>Life forms: the pond in words</h2>
<div class='two keep'><figure><img class='shot' src='img/g9-summary.jpg'><figcaption><b>Summary</b> (Pond 8, year 44).</figcaption></figure><figure><img class='shot' src='img/g9-dormant.jpg'><figcaption><b>Dormant</b> (Pond 8, year 44).</figcaption></figure></div>
<p><b>Summary</b> describes the pond in a few sentences, written on the visitor’s device from the pond’s own records: what each main species took in and gave off over the past pond day, where their food and energy come from (sunlight, the vent or other colonies), any that carry a living partner inside, how varied the pond is, what limits growth, deaths in the past day, and dormancy. <b>Dormant</b> lists species with resting colonies, how long they have waited, what they lack, and the most time left (4 pond years, up to 12 with a cell wall; about 3 in 100 die each day before that); <b>Show them in the pond</b> outlines them. <b>Living</b> lists the forms alive now. <b>Fossil record</b> lists every form that has died out, newest first, with when it was last seen, its peak, and what was happening in the pond when it vanished. Each extinct form’s genes are kept, so <b>Open its cell</b> and <b>How did it evolve?</b> still work. Rare oddities are kept too: a form is normally recorded once 5 colonies share it, but a form with an ability no recorded form has is kept as soon as it appears, marked <i>rare</i>, so a one-off experiment that dies quickly is not lost.</p>
<div class='two'><figure style='flex:0.5'><img class='shot' src='img/p6-moments.jpg'><figcaption><b>Moments</b> with “What was happening” opened under a mass die-off: who bloomed, what ran out, and why most of the dead starved.</figcaption></figure>
<figure><img class='shot' src='img/g9-tour.jpg'><figcaption><b>The tour</b> walks a first-time visitor through the pond, the colony panel and the controls.</figcaption></figure></div>
<h2>Pond 6: the long run</h2>
<p>Pond 6 was the official v3.1 world, started on 11 December 2026 at 9:40 AM (seed 20261217). To let a pond run for a long time on its own, v3.1 added the following, which later ponds still use:</p>
<ul>
<li><b>Background vents forever.</b> Big vents still surge and fade as before, but the floor never goes completely quiet: a low background of venting (at least 8% of the starting level) always continues, as real crust keeps venting for billions of years. Life is never starved of hydrogen and sulfide by geology alone.</li>
<li><b>Auto-resume.</b> Opening the pond’s address (now <code>?pond=8</code>) resumes the world by itself from the saves folder (if the folder permission was set to “Allow on every visit”), otherwise from the browser’s own copy — after a restart, a crash or a Windows update. Add <code>&amp;manual</code> to the address to get the start screen instead.</li>
<li><b>Tab guard and daily refresh.</b> Closing the tab or navigating away asks first. Once a day, just after a save, the page reloads itself and resumes, which keeps Chrome’s memory use from slowly growing.</li>
<li><b>Stop alert.</b> If the newest save is more than an hour old when the publisher runs, it does not publish an old snapshot; it shows a Windows alert on the PC saying the pond seems to have stopped.</li>
</ul>
<p><b>Sensing, honestly labeled:</b> a membrane protein that holds organics, oxygen or light is a sensor — often the same protein as a pump, as some real pumps double as sensors. The cell view marks such proteins with a small receptor and the label “(also senses)”, and tapping one explains what it senses. A colony can only act on what it senses if it has a swimming tail (it steers toward light if it has pigment, otherwise toward oxygen, hydrogen or food, whichever it lives on) or neurons that read it; without either, the inspector says so. An <b>eyespot</b> — the first step toward an eye — is a light sensor with pigment beside it, drawn as a red pigment patch; only that is called an eye.</p>
<p><b>Speed is remembered:</b> each pond (<code>?pond=N</code>) remembers the speed it was last set to, so the daily refresh, an auto-resume after a restart or a reload keeps it running at that speed — for the official pond, leave it on Max.</p>
<p><b>Slow speeds:</b> at 1 min/s each simulated minute arrives about once a second; colonies now glide smoothly from one minute's position to the next instead of jumping. (Before this fix, 1 min/s did not advance the world at all — only the drawn bubbles moved.)</p>
<p><b>Where it lives:</b> the site is served by Cloudflare Pages at <b>primordialpond.com</b> (the domain was registered through Cloudflare on 12 December 2026; the project’s own address, evolution-sim-c7g.pages.dev, also works) (rebuilt automatically from the GitHub repository) and still by GitHub Pages at mikewday.github.io/evolution-sim as a backup. The PC publishes the live pond every 30 minutes to Cloudflare R2: each snapshot is uploaded under its own time-stamped name, then the small pointer file is switched to it, and older snapshots are deleted (the previous one is kept for anyone mid-download), so watchers never see a half-updated pond and no history piles up. GitHub gets a copy every 6 hours. Watchers who leave the page open are offered a “catch up” button when the live pond moves more than an hour ahead of them.</p>
<p><b>Site layout:</b> the root of the site is v3.3 (Pond 8 and the watch page); <b>/ponds/</b> lists every official pond; <b>/v3.2/</b> is the engine Pond 7 ran on, <b>/v3.1/</b> Pond 6’s, <b>/v2.4/</b> Pond 5’s and <b>/v1/</b> Pond 2’s; <b>/preview/</b> is the test address for changes to the live site and <b>/sandbox/</b> the place for experimental engines.</p>
<h2>Pond 6: how it ended</h2>
<p>Pond 6 ran from 11 to 17 December 2026 and reached year 232, but its life ended around year 216. In year 209.7 the second big vent of its plan opened near the left shore. It was iron-rich (about 1.6 times the usual iron, two-thirds the usual sulfide), so iron was left over after sulfide had taken what it could. Dissolved iron rose from about 40 to 360 mmol within two years and kept rising; it locked phosphate into vivianite (up 20-fold) and sulfide into iron sulfide (up 15-fold). Cells need both to build new cell material. The colonies, 90% of them one methane-eating species, could not grow, stopped dividing and died away over about two pond years. The ledger balanced throughout: this was the chemistry working, not a fault. Two gaps it exposed are fixed in v3.2: a slow crash is now a moment (“Population crash”, when more than half the colonies are gone within a pond year), and the extinction itself is announced (the census that should have reported it only ran while there was life). Pond 6 is kept at <code>{SITE}/ponds/6</code> with its seed, its last full day (year 212) and its final save.</p>
<h2>v3.2: real weather, and Pond 7</h2>
<p>v3.2 makes the weather physical (see <i>The world</i>): clouds and storms dim the light cells use, lightning adds nitrate, rain dilutes and cools the surface, runoff brings phosphate, iron and mud. Every atom and joule is still counted: the energy check gains a term for the energy lightning adds. On top of the engine: rings that follow the colony a moment happened to (replacing fixed diamonds), a sideways-phone layout with a readings card (Pond, Vent and Here tabs), a cleaner colony panel, a DNA view and <b>How a gene works</b>, six animated scenes built from a real gene and its real history. Speed: 2–4% slower than v3.1, about 3% more during storms.</p>
<p><b>Pond 7</b> started on 17 December 2026 from Pond 6’s seed (20261217). The two worlds are identical at the start and stay identical until the first cloud; the same vent plan applies, so Pond 7 meets the iron-rich vent around year 210. The differences between the two are what the weather changes. Pond 7 saves to <b>Documents\\evolution-sim\\saves-pond7</b> and is opened with <code>?pond=7</code>; <code>?pond=6</code> now shows a notice and never resumes or upgrades the archived world.</p>
<h2>Pond 7: how it ended</h2>
<p>Pond 7 met the same iron-rich vent in year 210. Dissolved iron rose from about 58 mmol in year 180 to 355 mmol in year 213, and dissolved phosphate fell to about a sixth. Growth stopped for want of phosphate; 4,000 colonies became about 1,300 by the middle of year 213, and the last died on day 35 of year 214.</p>
<h2>v3.3: dormancy, phosphate from rock, and Pond 8</h2>
<p><b>Phosphate from rock.</b> When dissolved phosphate is scarce, a cell with a phosphate pump can spend energy releasing acid onto vivianite grains it touches and take up the phosphate they free, at most a fifth of what full-speed growth needs.</p>
<p><b>Dormancy.</b> A colony can rest only if it carries a hibernation factor: a short protein outside the membrane that grips RNA with two separate, strongly positive helices, like the bacterial proteins HPF and RMF. After about six hours with hardly any growth (one hour without energy) there is a chance that up to a fifth of the colony’s cells shut down in time; the rest die. Carriers grow up to 5% slower. A resting cell uses about 1% of normal upkeep, wakes over most of a day once conditions improve, is lost after about one pond year on average and never lasts beyond four (a tough wall stretches this to about four and twelve).</p>
<p><b>Starting conditions.</b> The seed now also sets the first vent’s strength and which of two hydrogen eaters starts life: one that makes organics or one that makes methane. A quarter-strength trickle of weathered rock reaches the pond from the start.</p>
<p><b>Exact reloads.</b> Up to v3.2, reactions too slow to count at the ten-step refresh kept an old value that saves did not hold, so a reopened pond slowly drifted from one that never stopped. In v3.3 a reloaded pond matched one that never stopped in every test (up to 2,880 steps). The 400-event log now drops routine news first. Speed: about 1% slower than v3.2.</p>
<p><b>Pond 8</b> started on 22 December 2026 from seed 20261224. It saves to <b>Documents\\evolution-sim\\saves-pond8</b> and is opened with <code>?pond=8</code>; <code>?pond=7</code> now shows a notice and never resumes the archived world.</p>
<p><b>Dormancy in Pond 8.</b> By year 43 more than half of all colonies carried the ability to rest, and the number resting at one time ranged from about ten in year 34 to more than nine hundred in year 43. Nearly all of them rested in mats on the floor beside the vent.</p>
<h2>Still to come</h2>
<p>The wiring code for the non-chemical senses and the actions is still fixed. Each colony costs about three times as much as in v2.4, and brains with learning another 15%, so a v3 world with thousands of colonies runs slower than Pond 5 did.</p>
</section>
<section class='chapter'>
<div class='kicker'>Chapter 14</div><h1>Versions, files and reference</h1>
<h2>Version history</h2>
<table class='tbl'><thead><tr><th style='width:13%'>Version</th><th>Highlights</th></tr></thead><tbody>
<tr><td>v0.1–0.3</td><td>Water world with real substances, heat, light, currents, vent, sediment and atmosphere; exact ledger; save and resume; DNA cells and the food web.</td></tr>
<tr><td>v0.4–0.7</td><td>Moments, family tree, life forms; multi-core water and chemistry; gene switches, signals, gene swapping, cell clusters; real thermodynamics.</td></tr>
<tr><td>v1.x</td><td>Predators, scavengers, neurons and behavior, partners kept inside, bodies with heads and tails, oxygen and ozone, catastrophes, new vents. Pond 2.</td></tr>
<tr><td>v2.0–2.2</td><td>Bodies built by genes; temperature optima from proteins; nitrogen cycle; viruses with doors, dormancy, gene carrying and CRISPR; vivianite and sediment; self-shading. Ponds 3 and 4.</td></tr>
<tr><td>v2.3</td><td>Viewer: magnifier, colony stepping, follow cam, how-it-works diagrams, event pins, phone layout and touch controls, while-you-were-away card.</td></tr>
<tr><td>v2.4</td><td>Shaped pond floor (shelf, slope, basin, beach), mud and mat drawing, phone panning, per-world moments published to watchers, selectable event diamonds; view menu. Pond 5.</td></tr>
<tr><td>v3.0 (preview)</td><td>Living mud in four layers; abilities from protein physics instead of keyword motifs; reversible enzymes for any reaction in the library; ancestor grown in a nursery; measured roles. At /v3-preview/.</td></tr>
<tr><td>v3.1</td><td>Freer neuron wiring (up to 6 inputs, 3 outputs, 6 links, any of 64 neurons); learning through transmitter receptors; light from four directions with sight set by where pigment sits; background vents that never stop; auto-resume, tab guard, daily refresh and stop alert. Main site from 11 Dec 2026. Pond 6.</td></tr>
<tr><td>v3.1, Dec 13–15</td><td>Species names saved with the world; color by species with a species key and three palettes; abilities drawn as features; readings panel; population and species booms; typical-day moments; History panel with eras, species cards, family tree and lab data; home page at /, app at /watch/, contact page, and story pages at /ponds/6/. Engine dynamics unchanged (resume checked exact).</td></tr>
<tr><td>v3.2</td><td>Real weather (clouds, storms dimming the sun, lightning nitrate, rain, runoff, faster gas exchange in wind); population-crash and extinction moments; rings for moments; sideways-phone layout with a readings card; DNA view and How a gene works; Past ponds archive. Main site from 17 Dec 2026. Pond 7.</td></tr>
<tr><td>v3.3</td><td>Evolved dormancy with a limited lifetime; phosphate from iron-phosphate grains; first vent and first cell set by the seed; exact reloads; key events kept in the log; died-out notices; fossil record explains why each species died out. Main site from 22 Dec 2026. Pond 8.</td></tr>
<tr><td>v3.3, 23–24 Dec</td><td>Plain wording and readings in words; classroom pond; one-minute tour; organism records and class reports; species drawings on the story pages; Summary and Dormant tabs; privacy page. In the engine: a working first cell for every seed, the heat of dissolving iron phosphate counted, names that follow what a species was measured eating, and an hourly count of where energy and food come from (measuring only).</td></tr>
</tbody></table>
<h2>Files</h2>
<table class='tbl'><tbody>
<tr><td class='fn mono'>index.html</td><td>The complete app: page and engine in one file.</td></tr>
<tr><td class='fn mono'>sim.js / viewer.html</td><td>The engine and the page template it is built from.</td></tr>
<tr><td class='fn mono'>*.evo</td><td>A saved world (gzip-compressed). <code>latest.evo</code>, <code>previous.evo</code>, <code>history-YYYYMMDD-HHMM.evo</code>.</td></tr>
<tr><td class='fn mono'>*.evoclip</td><td>A moment: a short header (title, time, place) plus a save from about half a day before the event.</td></tr>
<tr><td class='fn mono'>moments.json</td><td>The list of a world’s moments.</td></tr>
<tr><td class='fn mono'>live/</td><td>Published snapshots and moments for watchers.</td></tr>
<tr><td class='fn mono'>tools/publish-live.js</td><td>Checks a save and writes the live files.</td></tr>
<tr><td class='fn mono'>lib/, functions/</td><td>The story pages, the plain-wording rules and the addresses that serve the live pond.</td></tr>
<tr><td class='fn mono'>docs/</td><td>This document and the benchmarks.</td></tr>
</tbody></table>
<h2>Glossary</h2>
<table class='tbl'><tbody>
<tr><td class='fn'>Colony</td><td>One dot: a group of genetically identical cells, tracked as one unit.</td></tr>
<tr><td class='fn'>Strain</td><td>A distinct genome. Many colonies can share one.</td></tr>
<tr><td class='fn'>Life form</td><td>Colonies grouped by the set of abilities they have.</td></tr>
<tr><td class='fn'>Motif</td><td>The 6-amino-acid pattern a protein must resemble to have an ability.</td></tr>
<tr><td class='fn'>Promoter / operator</td><td>DNA marking the start of a gene / the spot where switch proteins bind.</td></tr>
<tr><td class='fn'>Vivianite</td><td>An iron phosphate mineral that locks phosphorus into the mud.</td></tr>
<tr><td class='fn'>Seed</td><td>The number that fixes a world’s random choices.</td></tr>
<tr><td class='fn'>Fingerprint</td><td>A short code computed from the whole world state, used to prove two runs are identical.</td></tr>
<tr><td class='fn'>Ledger</td><td>The running count of every element and of energy.</td></tr>
</tbody></table>
</section>

<section class='chapter'>
<div class='kicker'>Chapter 15</div><h1>License and credits</h1>
<div class='callout'><b>Copyright © 2026 Michael Day. All rights reserved.</b></div>
<p>Primordial Pond — the repository, its source code, simulation engine, saved worlds, recorded moments and documentation, including this document — is published so that people can watch the simulation and read how it works. This covers every version: the current site, the archived versions in the version folders (<code>v1/</code> to <code>v3.2/</code>), and every earlier commit in the repository’s history, including versions published before the LICENSE file was added.</p>
<p><b>No license is granted.</b> You may not copy, modify, distribute, sublicense, sell, or use this work or any part of it in another project without prior written permission from Michael Day, except as allowed by GitHub’s Terms of Service for public repositories (viewing the repository and forking it on GitHub) and by applicable law. To ask for permission, open an issue on the repository.</p>
<p><b>Exception:</b> <code>coi-serviceworker.js</code> (in the root and in the version folders) is a third-party file by Guido Zuidhof and contributors, licensed under the MIT License as stated at the top of that file; it is not covered by this notice.</p>
<h2>Credits</h2>
<p>Created by <b>Michael Day</b>, developed together with <b>Claude</b>, an AI model by Anthropic, as co-developer (see the Co-Authored-By lines in the commit history).</p>
<p class='small' style='margin-top:24pt'>The full license text is in the LICENSE file at https://github.com/mikewday/evolution-sim. This document: Primordial Pond Documentation, engine v3.3, {today}.</p>
</section>
</body></html>"""

for k, v in {'{SVG_ARCH}': SVG_ARCH, '{SVG_POND}': SVG_POND, '{SVG_DNA}': SVG_DNA, '{SVG_EVO}': SVG_EVO, '{SVG_CYCLES}': SVG_CYCLES, '{SVG_BODY}': SVG_BODY,
             '{species_rows}': species_rows, '{func_tables}': func_tables, '{senses}': senses, '{actions}': actions, '{today}': today}.items():
    H = H.replace(k, v)
assert '{SVG' not in H and '{func' not in H, 'unfilled placeholder'
H = H.replace('{SITE}', SITE).replace('{BACKUP}', BACKUP)   # sections that are not f-strings
open('doc.html', 'w').write(H)
print('ok', len(H))
