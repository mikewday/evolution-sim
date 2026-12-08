# Benchmarks: Pond 3 against real-world numbers (Dec 2026, engine v2.2)

Measured over one simulated day from Pond 3's Year 14 save.

| Quantity | Pond 3 | Real-world range | Verdict |
|---|---|---|---|
| Cells per mL | ~1 × 10^6 | 10^5–10^7 in lakes and ponds | realistic |
| Biomass (mg C per litre) | 0.47 | 0.1–2 | realistic |
| Colony doublings per day | 0.14 | 0.1–2 for slow hydrogen-eaters | realistic, slow end |
| Dissolved phosphate (µM) | 0.21 | 0.04–1 estimated for iron-rich early oceans | realistic (after vivianite) |
| Dissolved iron Fe2+ (µM) | 122 | 40–120 estimated for Archean oceans | realistic, high end |
| Virus particles per cell | ~0.02 | 1–100, typically ~10 | far too low in Pond 3 now |
| Biomass killed by viruses per day | ~0% | 10–50% in surface waters | far too low in Pond 3 now |
| Colonies carrying a sleeping virus | 0% in Pond 3; 30–66% in fresh v2.2 worlds | ~40–70% of bacterial genomes | realistic in fresh worlds |
| Virus burst size | 60 | 10–500 | realistic |
| Virus decay | ~4% per hour | 1–10% per hour | realistic |
| Adsorption constant (mL/min) | 3 × 10^-9 | 10^-9–10^-8 | realistic |
| Q10 of growth | 2 | 1.5–3 | realistic |

Fixed by design (not checked against data): mutant lineages split off at 60% of divisions
and start with 20% of the colony; time is compressed (1 year = 36 days of 24 h).
