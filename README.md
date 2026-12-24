# Primordial Pond

**Live site: https://primordialpond.com** · watch the live pond: https://primordialpond.com/watch/?watch

An open-ended artificial-life simulation: an early-Earth pond with a hydrothermal vent, and DNA-based life that evolves
in it on its own. It runs entirely in the browser. The official pond runs day and night on one small PC; visitors watch
a copy of its latest save play forward, or start a pond of their own.

## Now (December 2026, engine v3.3)
- **Pond 8** (seed 20261224, started 22 December 2026) is the live pond. A new snapshot is published every 30 minutes.
- Its story, era by era and species by species: https://primordialpond.com/ponds/8/
- Every official pond, with its seed: https://primordialpond.com/ponds/
- For teachers: https://primordialpond.com/teachers/ and the classroom pond, https://primordialpond.com/watch/?classroom

## Guides (PDF)
- [Visitor’s guide](docs/Primordial-Pond-Visitors-Guide.pdf): watching, exploring, how it works, starting your own pond
- [Teacher’s guide](docs/Primordial-Pond-Teachers-Guide.pdf): lesson plans for grades 3 to college, with answers
- Student sheets, free to copy for classroom use: [Pond Explorer](docs/Primordial-Pond-Pond-Explorer.pdf) (grades 3–5),
  [Student guide](docs/Primordial-Pond-Student-Guide.pdf) (6–10), [Seed experiment lab](docs/Primordial-Pond-Seed-Experiment-Lab.pdf) (AP, college)
- [Full documentation](docs/Primordial-Pond-Documentation.pdf): the world, chemistry, DNA, evolution, publishing and version history
- [Earlier editions](https://primordialpond.com/docs/archive/) of every guide

## How it works, briefly
- Water, heat, light, currents, weather, mud and 21 substances follow real chemistry; every atom and joule is counted.
- Colonies carry real-style DNA, read with the real genetic code. What a protein can do comes from its amino acids.
- The same seed on the same engine grows the same pond, and every save can be checked by its fingerprint.
- Nothing about the life in it is scripted.

## What is where
| Path | What it is |
|---|---|
| `index.html`, `teachers/`, `contact/`, `support/`, `privacy/` | The website’s pages |
| `watch/` | The pond itself: app and engine in one page |
| `sim.js`, `viewer.html` | The engine, and the page template the app is built from |
| `live/` | A backup copy of the live pond, and saved moments of earlier ponds |
| `functions/`, `lib/` | The story pages and the addresses that serve the live pond (Cloudflare Pages) |
| `docs/`, `docs/source/` | The guides and their sources |
| `tools/` | Publishing tools that run on the pond’s PC |
| `v1/` to `v3.2/` | Earlier engines, kept so earlier ponds still open |
| `preview/`, `sandbox/` | Test copies; not the live site |

## Credits and license
Created by **Michael Day**, developed together with **Claude** (an AI model by Anthropic) as co-developer;
commits carry `Co-Authored-By: Claude` lines.

Copyright (c) 2026 Michael Day. All rights reserved — see [LICENSE](LICENSE). The code is public to view;
reusing it needs written permission.
