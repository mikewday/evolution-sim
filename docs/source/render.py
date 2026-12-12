from playwright.sync_api import sync_playwright
from pypdf import PdfReader, PdfWriter
OUT='/home/claude/doc/Primordial-Pond-Documentation.pdf'
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page()
    pg.goto('file:///home/claude/doc/doc.html'); pg.wait_for_timeout(1500)
    foot="<div style='font-family:Inter;font-size:7.5pt;color:#7b8d90;width:100%;padding:0 0.8in;display:flex;justify-content:space-between'><span>Primordial Pond · Documentation · v3.1 · Pond 6</span><span>© 2026 Michael Day · All rights reserved</span><span class='pageNumber'></span></div>"
    pg.pdf(path='/tmp/body.pdf', format='Letter', print_background=True, display_header_footer=True, header_template='<div></div>', footer_template=foot, prefer_css_page_size=True)
    pg.pdf(path='/tmp/cover.pdf', format='Letter', print_background=True, page_ranges='1', prefer_css_page_size=True)
    b.close()
w=PdfWriter(); w.add_page(PdfReader('/tmp/cover.pdf').pages[0])
for pgx in PdfReader('/tmp/body.pdf').pages[1:]: w.add_page(pgx)
w.add_metadata({'/Title':'Primordial Pond — Documentation (engine v3.1)','/Author':'Michael Day','/Subject':'Artificial-life evolution simulation: how it works, how to use it, realism, license','/Creator':'Primordial Pond docs build'})
w.write(OUT); print(len(w.pages))
