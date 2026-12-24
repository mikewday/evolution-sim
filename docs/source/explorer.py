# Primordial Pond — Pond Explorer: a short picture-led sheet for grades 3–5. Works with any pond, any date, any organism.
import datetime, sys
sys.path.insert(0, '.')
src = open('./build.py').read()
exec(src[:src.index('H = f"""')])
today = datetime.date.today().strftime('%B %-d, %Y')
S = SITE.split('//')[1]
EDITION = 'Edition 3'

def cell(x, y, r=13, col='#57c2a8', tail=False, spot=None):
    t = f"<path d='M{x-r} {y} q -10 -6 -20 0 t -20 0' stroke='#2a7d72' stroke-width='2.4' fill='none'/>" if tail else ''
    s = f"<circle cx='{x+r*0.35}' cy='{y-r*0.3}' r='{r*0.28}' fill='{spot}'/>" if spot else ''
    return t + f"<circle cx='{x}' cy='{y}' r='{r}' fill='{col}' stroke='#2a7d72' stroke-width='1.5'/>" + s
def icon(inner, w=90, h=60): return f"<svg viewBox='0 0 {w} {h}' style='width:72pt;height:48pt'>{inner}</svg>"
ICONS = [
  ('Swimmers with a tail', icon(cell(60, 30, tail=True))),
  ('Green light-catchers', icon(cell(45, 30, col='#8fd18a', spot='#3f9a43'))),
  ('Clumps stuck together', icon(''.join(cell(38 + dx, 30 + dy, 10) for dx, dy in [(0, 0), (16, -6), (14, 12), (30, 4)]))),
  ('Crowds near the glowing vent', icon("<ellipse cx='45' cy='52' rx='34' ry='14' fill='#f0a64a' opacity='.45'/>" + ''.join(cell(30 + 12 * i, 40 - (i % 2) * 8, 7) for i in range(4)))),
  ('Colonies near the top', icon("<rect x='4' y='8' width='82' height='4' fill='#7fc9e8'/>" + ''.join(cell(18 + 18 * i, 24, 7) for i in range(4)))),
  ('Something else', icon("<text x='45' y='38' font-size='26' text-anchor='middle' fill='#9fb3b0' font-family='Inter'>?</text>")),
]
POND = """<svg viewBox='0 0 600 260' style='width:86%;display:block;margin:0 auto'>
<rect width='600' height='60' fill='#f6e3c4'/><circle cx='520' cy='30' r='16' fill='#f2c14e'/>
<path d='M0 60 H600 V260 H0 Z' fill='#bfe6ea'/>
<path d='M0 110 H150 C190 110 210 150 240 230 L380 240 C420 200 460 130 600 120 V260 H0 Z' fill='#9b8266'/>
<ellipse cx='310' cy='236' rx='50' ry='14' fill='#f0a64a' opacity='.8'/><text x='310' y='256' font-size='13' text-anchor='middle' fill='#5b4636' font-family='Inter' font-weight='700'>hot vent</text>
<text x='70' y='100' font-size='14' fill='#2a5d62' font-family='Inter' font-weight='700'>shallow shelf</text>
<text x='380' y='85' font-size='14' fill='#2a5d62' font-family='Inter' font-weight='700'>top, in the sunlight</text>
<text x='330' y='160' font-size='14' fill='#2a5d62' font-family='Inter' font-weight='700'>open water</text>
<text x='245' y='212' font-size='14' fill='#2a5d62' font-family='Inter' font-weight='700'>the bottom</text></svg>"""
NAME = "<p class='nm'>Name <u style='width:190pt'></u> Date <u style='width:90pt'></u></p>"
def lines(n, first=''): return (f"<div class='line'><span class='fr'>{first}</span></div>" if first else "<div class='line'></div>") + "<div class='line'></div>" * (n - 1)
def ch(t): return f"<span class='cbx'><span class='ck'></span>{t}</span>"
MINI = POND.replace("style='width:86%;display:block;margin:0 auto'", "style='width:100%;display:block'")
WORDS = [("colony", "a dot: many tiny cells living together", cell(20, 18, 9) + cell(34, 14, 7) + cell(31, 27, 7)),
         ("species", "one kind of colony", cell(16, 18, 7) + cell(32, 18, 7) + cell(48, 18, 7)),
         ("vent", "hot water coming up from the bottom", "<ellipse cx='32' cy='26' rx='26' ry='8' fill='#f0a64a'/>"),
         ("mutation", "a copy that comes out a little different", cell(18, 18, 9) + cell(46, 18, 9, col='#8fd18a')),
         ("model", "a computer copy of how something works", "<rect x='10' y='6' width='44' height='26' rx='3' fill='none' stroke='#2a7d72' stroke-width='2'/>" + cell(32, 19, 6))]
H = f"""<!DOCTYPE html><html><head><meta charset='utf-8'><title>Primordial Pond — Pond Explorer</title><style>{CSS}
body {{ font-size: 13pt; line-height: 1.5; }} h1 {{ font-size: 25pt; }} h2 {{ font-size: 16pt; }} .lede {{ font-size: 13pt; }}
.nm {{ font-size: 12pt; color: #2b3b3e; margin: 0 0 8pt; }} .nm u {{ display: inline-block; border-bottom: 1pt solid #6f8784; height: 15pt; margin: 0 12pt 0 4pt; text-decoration: none; }}
.line {{ border-bottom: 1pt solid #6f8784; height: 27pt; position: relative; }} .line .fr {{ position: absolute; bottom: 3pt; left: 0; font-style: italic; color: #5a6e72; font-size: 12pt; }}
.box {{ border: 1.2pt solid #6f8784; border-radius: 8pt; }}
.icons {{ display: grid; grid-template-columns: repeat(3, 1fr); gap: 8pt; margin: 6pt 0 8pt; }} .icons div {{ border: 1pt solid #b8cdc9; border-radius: 8pt; padding: 6pt; text-align: center; font-size: 13pt; }}
.ck {{ display: inline-block; width: 15pt; height: 15pt; border: 1.4pt solid #2a9d8f; border-radius: 3pt; vertical-align: -2pt; margin-right: 5pt; }} .cbx {{ display: inline-block; margin: 3pt 14pt 3pt 0; }}
.step {{ display: flex; gap: 10pt; align-items: center; margin: 6pt 0; }} .step b.n {{ flex: 0 0 24pt; height: 24pt; border-radius: 50%; background: #e9a23b; color: #fff; text-align: center; line-height: 24pt; font-size: 13pt; }}
.circ span {{ display: inline-block; border: 1.2pt solid #6f8784; border-radius: 14pt; padding: 1pt 11pt; margin: 3pt 6pt 3pt 0; }}
.where {{ font-size: 12pt; color: #1f5f58; background: #e8f4f1; border-radius: 4pt; padding: 2pt 8pt; display: inline-block; margin: 0 0 6pt; }}
.header {{ background: linear-gradient(120deg, #0f3d3a, #1d6a62); color: #fff; border-radius: 10pt; padding: 12pt 18pt; margin-bottom: 8pt; }} .header h1 {{ color: #fff; margin: 0; font-family: 'Lora', serif; }} .header p {{ margin: 3pt 0 0; color: #cfe9e3; font-size: 12pt; }}
.ican {{ background: #fdf6ea; border-left: 4pt solid #e9a23b; padding: 5pt 10pt; border-radius: 0 6pt 6pt 0; margin: 0 0 8pt; }}
.words {{ display: grid; grid-template-columns: 1fr 1fr; gap: 4pt 14pt; }} .words div {{ display: flex; align-items: center; gap: 6pt; font-size: 12pt; }} .words svg {{ flex: 0 0 52pt; height: 32pt; }}
.teach {{ border: 1.2pt dashed #2a9d8f; border-radius: 8pt; padding: 5pt 10pt; font-size: 12pt; margin: 6pt 0; }}
table.cmp {{ width: 100%; border-collapse: collapse; font-size: 13pt; }} table.cmp td, table.cmp th {{ border: 1pt solid #6f8784; padding: 4pt 8pt; height: 30pt; }} table.cmp th {{ background: #0f3d3a; color: #fff; text-align: left; }}
.two {{ display: flex; gap: 14pt; }} .two > * {{ flex: 1; }}
</style></head><body>
<section>
<div class='header'><h1>Pond Explorer</h1><p>Primordial Pond · for grades 3–5 · {EDITION}</p></div>
{NAME}
<div class='ican'><b>I can</b> explain why some living things survive when their home changes.</div>
<p class='lede'>Long, long ago, before there were plants or animals, all life on Earth was tiny cells. This pond is a <b>computer model</b> of that time. The dots are tiny living things. They make copies of themselves, and sometimes a copy comes out a little different.</p>
<p><b>Open the classroom pond:</b> <span class='where'>{S}/watch/?classroom</span></p>
<figure style='width:56%;margin:4pt auto'><img class='shot' src='img/cp-pond.jpg'><figcaption>The classroom pond. Other ponds look different: every pond is different.</figcaption></figure>
<h2>Words to know</h2>
<div class='words'>{''.join(f"<div><svg viewBox='0 0 64 36'>{svg}</svg><span><b>{w}</b>: {d}</span></div>" for w, d, svg in WORDS)}</div>
</section>

<section class='chapter'>{NAME}
<h1>1 · Look closely</h1>
<p>Press ▶ and watch the pond for two minutes (use a timer). Check every box you see. It’s OK if you don’t see all of them: every pond is different.</p>
<div class='icons'>{''.join(f"<div>{svg}<br><span class='ck'></span>{t}</div>" for t, svg in ICONS)}</div>
<p><b>Which did you see the most?</b></p>{lines(2, 'I saw the most …')}
<h2>Count them</h2>
<p>Pick one kind from the boxes above. Count how many you can see on the screen. Count again 5 minutes later.</p>
<table class='cmp'><tr><th style='width:40%'>Kind</th><th>First count</th><th>5 minutes later</th></tr><tr><td></td><td></td><td></td></tr></table>
<p style='margin-top:6pt'><b>Did the group grow or shrink?</b> <span class='circ'><span>grew</span><span>shrank</span><span>stayed about the same</span></span></p>
</section>

<section class='chapter'>{NAME}
<h1>2 · My favorite colony</h1>
<div class='step'><b class='n'>1</b><div>Press <b>❚❚</b> (pause) at the bottom left so the dots stop moving.</div></div>
<div class='step'><b class='n'>2</b><div><b>Tap a dot</b> you like. A box opens with its name.</div></div>
<div class='step'><b class='n'>3</b><div>Keep the box open. The <b>magnifier</b> follows your colony. Then press ▶ to play.</div></div>
<p style='margin-top:6pt'><b>Its name</b>: copy the first word, or give it a nickname.</p>{lines(1)}
<p class='small' style='font-size:11pt'>Parts of the name tell you something. <i>Hydro-</i> means hydrogen, <i>photo-</i> means light, <i>-vora</i> means eater.</p>
<p><b>Draw it.</b> Label its tail, color or clump if it has them.</p>
<div class='box' style='height:130pt'></div>
<p style='margin-top:8pt'><b>Does it swim?</b> <span class='circ'><span>yes</span><span>no</span></span>  <b>Alone or in a clump?</b> <span class='circ'><span>alone</span><span>clump</span></span></p>
<p><b>What does it use to live and grow?</b> Circle every word you see under <b>How it lives</b>.</p>
<p class='circ'><span>sunlight</span><span>hydrogen</span><span>CO₂</span><span>dead cells</span><span>dissolved food</span><span>phosphate</span><span>iron</span><span>other</span></p>
</section>

<section class='chapter'>{NAME}
<h1>3 · Where does it live?</h1>
<p>Put an <b>X</b> where your colony lives.</p>
{POND}
<p style='margin-top:6pt'>Open the <b>Water</b> menu and try <b>Light</b>, then <b>Temperature</b>. Choose <b>Natural</b> to go back.</p>
<p>Is your colony in a <span class='circ'><span>bright</span><span>dark</span></span> place? Is it <span class='circ'><span>warm</span><span>cool</span></span>?</p>
<p><b>Why do you think it lives there?</b></p>{lines(3, 'I think it lives there because …')}
<h2>Compare with a friend</h2>
<table class='cmp'><tr><th style='width:30%'></th><th>My colony</th><th>My friend’s colony</th></tr>
<tr><td><b>Swims?</b></td><td></td><td></td></tr><tr><td><b>Clump?</b></td><td></td><td></td></tr><tr><td><b>Uses</b></td><td></td><td></td></tr><tr><td><b>Lives where?</b></td><td></td><td></td></tr></table>
</section>

<section class='chapter'>{NAME}
<h1>4 · When the pond changes</h1>
<div class='teach'><b>Do this part together with your teacher.</b> <span class='where' style='margin:0'>History → All moments → pick one → What was happening</span> If your pond has no events yet, use the classroom pond.</div>
<p><b>What happened?</b> Check one or more.</p>
<p>{ch('a storm')}{ch('the vent got stronger')}{ch('the vent got weaker')}{ch('food ran out')}{ch('many colonies died')}{ch('something new appeared')}</p>
<p><b>Before and after</b>: draw dots where the colonies were.</p>
<div class='two'><div><p style='margin:0'>Before</p><div class='box' style='padding:3pt'>{MINI}</div></div><div><p style='margin:0'>After</p><div class='box' style='padding:3pt'>{MINI}</div></div></div>
<p style='margin-top:8pt'><b>Who did well? Who had a hard time?</b></p>{lines(2, '… did well because …')}
<p><b>Check your thinking.</b> When the pond changes, which colonies are most likely to survive?</p>
<p>{ch('the biggest ones')}{ch('the ones that can still get what they need')}{ch('the ones that try the hardest')}</p>
<p class='small' style='font-size:11pt'><b>Finished early?</b> Find a colony that looks different from yours. Tap it and compare: what can it do that yours can’t? This sheet may be copied freely for classroom use.</p>
</section>
</body></html>"""
open('./explorer.html', 'w').write(H)
print('ok')
