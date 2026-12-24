# Earlier editions of the guides: each superseded PDF is kept in doc/archive/ with its edition and date; this writes doc/archive/index.html.
# When a guide is updated: copy the outgoing PDF here as <name>-edition-N-YYYY-MM-DD.pdf, add a line to ARCHIVE, bump EDITION in its .py, run this.
ARCHIVE = [  # newest first within each guide
  ("Student guide", 3, "December 24, 2026", "Primordial-Pond-Student-Guide-edition-3-2026-12-24.pdf", "Before the Summary tab."),
  ("Teacher’s guide", 5, "December 24, 2026", "Primordial-Pond-Teachers-Guide-edition-5-2026-12-24.pdf", "Before the Summary and Dormant tabs."),
  ("Visitor’s guide", 5, "December 24, 2026", "Primordial-Pond-Visitors-Guide-edition-5-2026-12-24.pdf", "Before the Summary and Dormant tabs."),
  ("Teacher’s guide", 4, "December 23, 2026", "Primordial-Pond-Teachers-Guide-edition-4-2026-12-23.pdf", "Before the classroom pond and its answer key."),
  ("Visitor’s guide", 4, "December 23, 2026", "Primordial-Pond-Visitors-Guide-edition-4-2026-12-23.pdf", "Before the one-minute tour, plainer wording and the classroom pond."),
  ("Student guide", 2, "December 23, 2026", "Primordial-Pond-Student-Guide-edition-2-2026-12-23.pdf", "Before the classroom pond; Mission 8 checks the live pond once a week."),
  ("Pond Explorer (grades 3–5)", 2, "December 23, 2026", "Primordial-Pond-Pond-Explorer-edition-2-2026-12-23.pdf", "Before the classroom pond."),
  ("Seed experiment lab", 2, "December 23, 2026", "Primordial-Pond-Seed-Experiment-Lab-edition-2-2026-12-23.pdf", "Suggests an endpoint around year 30."),
  ("Teacher’s guide", 3, "December 23, 2026", "Primordial-Pond-Teachers-Guide-edition-3-2026-12-23.pdf", "Before the tour was rebuilt to include DNA."),
  ("Visitor’s guide", 3, "December 23, 2026", "Primordial-Pond-Visitors-Guide-edition-3-2026-12-23.pdf", "Before share cards; uses the old follow cam."),
  ("Student guide", 1, "December 23, 2026", "Primordial-Pond-Student-Guide-edition-1-2026-12-23.pdf", "Uses the old follow cam."),
  ("Pond Explorer (grades 3–5)", 1, "December 23, 2026", "Primordial-Pond-Pond-Explorer-edition-1-2026-12-23.pdf", "Uses the old follow cam."),
  ("Teacher’s guide", 2, "December 22, 2026", "Primordial-Pond-Teachers-Guide-edition-2-2026-12-22.pdf", "Written for Pond 7, before the live pond became Pond 8."),
  ("Visitor’s guide", 2, "December 22, 2026", "Primordial-Pond-Visitors-Guide-edition-2-2026-12-22.pdf", "Written for Pond 7, before dormancy was added."),
  ("Seed experiment lab", 1, "December 22, 2026", "Primordial-Pond-Seed-Experiment-Lab-edition-1-2026-12-22.pdf", "For engine v3.2, where every pond started from the same kind of microbe."),
  ("Teacher’s guide", 1, "December 18, 2026", "Primordial-Pond-Teachers-Guide-edition-1-2026-12-18.pdf", "Lesson plans for grades 3 to college and the observation sheet, before the student guide, the gene lesson and the answer key were added."),
  ("Visitor’s guide", 1, "December 18, 2026", "Primordial-Pond-Visitors-Guide-edition-1-2026-12-18.pdf", "Before the gene’s real story pictures were added."),
]
CURRENT = [("Visitor’s guide", "Primordial-Pond-Visitors-Guide.pdf", "Edition 6"), ("Teacher’s guide", "Primordial-Pond-Teachers-Guide.pdf", "Edition 6"), ("Student guide", "Primordial-Pond-Student-Guide.pdf", "Edition 4"), ("Pond Explorer (grades 3–5)", "Primordial-Pond-Pond-Explorer.pdf", "Edition 3"), ("Seed experiment lab", "Primordial-Pond-Seed-Experiment-Lab.pdf", "Edition 3")]
t = open('/home/claude/evo/home/contact.html').read()
head = t[:t.index('<body>')].replace('<title>Contact — Primordial Pond</title>', '<title>Earlier editions of the guides — Primordial Pond</title>').replace('How to contact Primordial Pond: questions, problem reports, ideas, and enquiries about sponsorship or exhibiting the live pond.', 'Every earlier edition of the Primordial Pond guides, kept so lessons built on them still work.').replace('https://primordialpond.com/contact/', 'https://primordialpond.com/docs/archive/').replace('<head>', '<head><meta name="robots" content="noindex">', 1)
head = head.replace('</style>', '.ed { background:var(--card); border:1px solid var(--line); border-radius:10px; padding:12px 16px; margin:10px 0; } .ed b { font-size:17px; } .ed p { margin:4px 0 0; }\n</style>')
cur = ''.join(f"<li><a href='../{f}' target='_blank'>{n}</a> <span class='muted'>· {e}</span></li>" for n, f, e in CURRENT)
eds = ''.join(f"<div class='ed'><b><a href='{f}' target='_blank'>{n}, edition {e}</a></b> <span class='muted'>· {d}</span><p class='muted'>{note}</p></div>" for n, e, d, f, note in ARCHIVE)
H = head + f"""<body>
<div class="wrap">
<header class="top"><b><a href="../../">Primordial Pond</a></b><nav><a href="../../watch/?watch">Watch</a></nav></header>
<h1>Earlier editions of the guides</h1>
<p>The guides are updated as the pond changes. Every earlier edition stays here, unchanged, so a lesson or printout built on one still works. The pond itself keeps changing, so buttons and numbers in older editions may differ from what you see today.</p>
<section><h2>Current editions</h2><ul>{cur}</ul></section>
<section><h2>Earlier editions</h2>{eds}</section>
<footer><p><a href="../../">Home</a> · <a href="../../watch/?watch">Watch the live pond</a> · <a href="../../contact/">Contact</a></p><p>© 2026 Michael Day · built with Claude (Anthropic) · all rights reserved</p></footer>
</div></body></html>"""
open('/home/claude/doc/archive/index.html', 'w').write(H)
print('archive ok', len(ARCHIVE))
