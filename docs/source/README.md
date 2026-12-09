# Building the documentation

`build.py` writes `doc.html` (run it from this folder); the PDF is printed from that page with headless Chromium
(Letter, backgrounds on, page-number footer), with the cover page printed without a footer.
`funcs.json` is exported from the engine (gene functions, senses, actions, species); `img/` holds the screenshots.

Keep this document current: whenever the engine or the site changes in a way a reader would notice,
update `build.py` (and re-export `funcs.json` / retake screenshots if needed), rebuild the PDF and
commit it as `docs/Primordial-Pond-Documentation.pdf`.

Copyright (c) 2026 Michael Day. All rights reserved. See LICENSE in the repository root.
