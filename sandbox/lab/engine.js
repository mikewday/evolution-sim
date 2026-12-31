// Copyright (c) 2026 Michael Day. All rights reserved. Primordial Pond, built with Claude (Anthropic). No license is granted; see LICENSE at https://github.com/mikewday/evolution-sim
// ===== Evolution Sim — Phase 1 core: the water world =====
// Deterministic, mass- and energy-conserving model of a vertical slice of a shallow
// early-Earth sea with a hydrothermal vent. Units: meters, seconds, mmol, joules, kelvin.
// Amounts (mmol) are stored per patch; mmol x (kJ/mol) = J, so chemical enthalpy is in joules.
// ===== HOW THIS MODEL RELATES TO REAL LIFE =====
// Search for "REAL LIFE:" to find every place where the model knowingly departs from physics, chemistry or biology, and why.
// Taken from measurements or textbooks: heats and free energies of formation, gas solubilities, the genetic code, the
//   water-repelling scale of amino acids (Kyte-Doolittle), and the rule that reactions only run downhill in free energy.
// Kept exact: every atom and every joule is accounted for. Nothing is created or lost, apart from rounding.
// Chosen, not measured: most speeds (reaction rates, uptake, upkeep, mutation, death). They are set to a believable size so that
//   a pond stays alive and changes fast enough to watch. Treat them as settings, not as data.
// The biggest departures:
//   1. Time is squeezed. A pond year is 36 days, and Earth's history (a cooling planet, a brightening sun) passes in
//      hundreds of pond years instead of billions of real ones. Evolution is sped up to match.
//   2. One dot is a whole colony of about 100 million to 10 billion identical cells, not one cell.
//   3. At most 4,000 colonies are followed. That limit is the computer's, not nature's, and it affects who can get a foothold.
//   4. Life starts ready-made. How the first cell arose is not modeled.
//   5. Genomes are about 5,000 letters. The smallest free-living microbes known have over a million. The machinery every
//      cell needs (copying DNA, building proteins) is taken for granted.
//   6. What a protein does is read from short stretches of its sequence, not from its folded 3-D shape.
// So: patterns here can suggest how evolution works, but they do not predict what happened on Earth.
var EvoSim = (function () {
  'use strict';

  // REAL LIFE: there are thousands of dissolved substances; these stand for the ones that matter most here. "Dissolved organics" (CH2O)
  // stands for every sugar, acid and amino acid. Ammonia includes ammonium, and phosphate all its charged forms. Salt is not modeled.
  // Solubilities (henry) are for 25 C and do not change with temperature; real gases dissolve better in colder water.
  // ---- Substances (standard enthalpies of formation, kJ/mol, aqueous where relevant) ----
  var SPECIES = [
    { id: 'CO2', name: 'Carbon dioxide', el: { C: 1, O: 2 }, Gf: -385.98, Hf: -413.8, henry: 0.034 },
    { id: 'O2', name: 'Oxygen', el: { O: 2 }, Gf: 16.4, Hf: -11.7, henry: 0.0013 },
    { id: 'H2', name: 'Hydrogen', el: { H: 2 }, Gf: 17.6, Hf: -4.2, henry: 0.00078 },
    { id: 'CH4', name: 'Methane', el: { C: 1, H: 4 }, Gf: -34.39, Hf: -89.0, henry: 0.0014 },
    { id: 'H2S', name: 'Hydrogen sulfide', el: { H: 2, S: 1 }, Gf: -27.87, Hf: -39.7, henry: 0.1 },
    { id: 'NH3', name: 'Ammonia', el: { N: 1, H: 3 }, Gf: -26.57, Hf: -80.3 },
    { id: 'PO4', name: 'Phosphate', el: { H: 2, P: 1, O: 4 }, Gf: -1130.39, Hf: -1302.6 },
    { id: 'Fe', name: 'Dissolved iron (Fe2+)', el: { Fe: 1 }, Gf: -78.87, Hf: -89.1 },
    { id: 'SO4', name: 'Sulfate', el: { S: 1, O: 4 }, Gf: -744.63, Hf: -909.3 },
    { id: 'Hp', name: 'Acidity (H+)', el: { H: 1 }, Gf: 0, Hf: 0 },
    { id: 'HCO3', name: 'Bicarbonate', el: { H: 1, C: 1, O: 3 }, Gf: -586.85, Hf: -692.0 },
    { id: 'DOM', name: 'Dissolved organics', el: { C: 1, H: 2, O: 1 }, Gf: -198.3, Hf: -242.9 },
    { id: 'FeS', name: 'Iron sulfide (solid)', el: { Fe: 1, S: 1 }, Gf: -100.4, Hf: -100.0, settle: 1e-4 },
    { id: 'Fe2O3', name: 'Iron oxide / rust (solid)', el: { Fe: 2, O: 3 }, Gf: -742.2, Hf: -824.2, settle: 2e-4 },
    { id: 'POM', name: 'Dead organic matter (particles)', el: { C: 1, H: 1.66, O: 0.58, N: 0.2, P: 0.02, S: 0.01 }, Gf: -67.0, Hf: -91.0, settle: 2e-5 },
    { id: 'SIG', name: 'Signal molecules', el: { C: 1, H: 2, O: 1 }, Gf: -198.3, Hf: -242.9 },
    { id: 'SIG2', name: 'Signal 2 (short-lived)', el: { C: 1, H: 2, O: 1 }, Gf: -198.3, Hf: -242.9 },
    { id: 'SIG3', name: 'Signal 3 (long-lasting)', el: { C: 1, H: 2, O: 1 }, Gf: -198.3, Hf: -242.9 },
    { id: 'N2', name: 'Nitrogen gas', el: { N: 2 }, Gf: 18.7, Hf: -10.4, henry: 0.00065 },
    { id: 'NO3', name: 'Nitrate', el: { N: 1, O: 3 }, Gf: -108.74, Hf: -205.0 },
    // Vivianite, Fe3(PO4)2·8H2O: in oxygen-free, iron-rich water (like the early oceans) it locks phosphate away as a mineral
    { id: 'VIV', name: 'Vivianite (iron phosphate mineral)', el: { Fe: 3, P: 2, O: 16, H: 16 }, Gf: -4381.6, Hf: -5180.0, settle: 1e-4 }
  ];
  var WATER = { el: { H: 2, O: 1 }, Hf: -285.8, Gf: -237.18 };
  var CHEMV = 3;                  // version of the chemistry tables (saves made with another version get their ledger rebased)
  var RGAS = 0.0083145;           // kJ/(mol K)
  // Gibbs energy of a reaction at temperature T from its standard enthalpy and Gibbs energy (Gibbs–Helmholtz, constant ΔS)
  function dGT(dH, dG0, T) { return dH - T * (dH - dG0) / 298.15; }
  // REAL LIFE: "activity" should be corrected for the crowding of charged ions in sea water. Here it is simply the concentration.
  function act(mmol) { var m = mmol / (0.125 * 1000); return m > 1e-12 ? m : 1e-12; }   // mmol in a patch -> molar activity
  var ELEMENTS = ['C', 'H', 'O', 'N', 'P', 'S', 'Fe'];
  var NS = SPECIES.length;
  var IDX = {};
  SPECIES.forEach(function (s, i) { IDX[s.id] = i; });

  // REAL LIFE: the k values are chosen to give sensible speeds, and do not change with temperature or acidity. Real ones do: iron, for
  // example, rusts far faster in alkaline water. Every reaction is treated as one simple step, although many real ones take several.
  // All kinds of rust are treated as one mineral (Fe2O3).
  // ---- Abiotic reactions: reactants/products {species: coeff}; 'W' = water. k in mM^-1 s^-1 ----
  var REACTIONS = [
    { name: 'Iron sulfide precipitation', r: { Fe: 1, H2S: 1 }, p: { FeS: 1, Hp: 2 }, k: 2e-4 },
    { name: 'Iron rusting', r: { Fe: 4, O2: 1, W: 4 }, p: { Fe2O3: 2, Hp: 8 }, k: 1e-2 },
    { name: 'Sulfide oxidation', r: { H2S: 1, O2: 2 }, p: { SO4: 1, Hp: 2 }, k: 1e-3 },
    { name: 'Organic oxidation', r: { DOM: 1, O2: 1 }, p: { CO2: 1, W: 1 }, k: 1e-6 },
    { name: 'Hydrogen burning', r: { H2: 2, O2: 1 }, p: { W: 2 }, k: 1e-7 },
    { name: 'Signal breakdown', r: { SIG: 1 }, p: { DOM: 1 }, k: 2e-5 },
    { name: 'Signal 2 breakdown', r: { SIG2: 1 }, p: { DOM: 1 }, k: 2e-4 },   // an alarm call: gone within hours
    { name: 'Signal 3 breakdown', r: { SIG3: 1 }, p: { DOM: 1 }, k: 2e-6 },   // a scent mark: lingers for days
    { name: 'Decay of dead matter', r: { POM: 1 }, p: { DOM: 1, NH3: 0.2, PO4: 0.02, H2S: 0.01, W: -0.5 }, k: 2e-6 },
    { name: 'Vivianite (iron phosphate) precipitation', r: { Fe: 3, PO4: 2, W: 8 }, p: { VIV: 1, Hp: 4 }, k: 1e-3 },
    { name: 'Vivianite dissolving', r: { VIV: 1, Hp: 4 }, p: { Fe: 3, PO4: 2, W: 8 }, k: 10 },
    // v3: sediment chemistry. Sulfide turns iron phosphate into iron sulfide and frees the phosphate (a real route for phosphorus
    // to return from anoxic mud); sulfide also dissolves rust back to dissolved iron where there is no oxygen.
    { name: 'Vivianite sulfidization', r: { VIV: 1, H2S: 3 }, p: { FeS: 3, PO4: 2, Hp: 2, W: 8 }, k: 2e-4 },
    { name: 'Rust reduced by sulfide', r: { Fe2O3: 4, H2S: 1, Hp: 14 }, p: { Fe: 8, SO4: 1, W: 8 }, k: 1e-5 }
  ];

  // REAL LIFE: the pond is a thin vertical slice. Nothing can move toward or away from the viewer, and the left and right edges join up,
  // so water leaving one side comes back on the other. That avoids side walls at the cost of a true shoreline.
  // ---- World constants ----
  var NX = 160, NY = 48, DX = 0.05, Z = 0.05;          // 8 m x 2.4 m slice, 5 cm thick
  var N = NX * NY, H = NY * DX, L = NX * DX;
  // ---- Living mud (v3): four layers under every floor column, about 6, 6, 8 and 10 cm thick (30 cm in all), holding pore water and solids ----
  // Layer 0 (the top ~6 cm, the living, burrowed zone of real sediment) holds exactly one water cell's volume of pore water,
  // so colonies living in it run the same life code against the mud's own chemistry.
  var NL = 4, POR = [0.85, 0.8, 0.7, 0.6], LTH = [0.125 / (DX * Z * 0.85 * 1000), 0.06, 0.08, 0.10];
  var PORE = LTH.map(function (t, l) { return t * DX * Z * POR[l] * 1000; });   // litres of pore water per layer cell
  // REAL LIFE: burial is sped up. This is about 15 cm of mud in a real year; most lakes and shallow seas gather millimeters to a few
  // centimeters. The slower real rate would leave the mud unchanged for a whole pond's life.
  var D_MUD = 1.5e-9, W_BUR = 4.8e-9;   // molecular diffusion in pore water (m2/s, before tortuosity); burial speed (m/s): ~20 years to pass 30 cm
  // ---- Terrain (v2.4 worlds): a real pond floor — a sunlit shelf about 30 cm deep, a slope, the deep basin with its vents,
  // and a beach rising again on the far side. Rock cells hold no water: nothing flows, mixes, settles or swims into them.
  // Older worlds keep the flat 2.4 m floor, and run exactly as before.
  var TERR = false, FB = new Int32Array(NX), WET = new Uint8Array(N), NWET = N, DC = new Float64Array(NX + 1), CMASK = new Uint8Array((NX + 1) * (NY + 1));
  var BASIN0 = 64, BASIN1 = 136;
  function terrainRows(i) { // water depth of column i, in cells
    function ss(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }
    if (i < 40) return 6 + (i > 8 && i < 30 ? Math.round(0.6 * Math.sin(i * 0.7)) : 0);   // the shelf, gently uneven
    if (i < BASIN0) return 6 + Math.round(42 * ss((i - 40) / (BASIN0 - 40)));
    if (i < BASIN1) return NY;
    return Math.max(7, Math.round(NY - 41 * ss((i - BASIN1) / (NX - 1 - BASIN1))));   // beach back up to the shelf
  }
  function setTerrain(on) {
    TERR = !!on; NWET = 0; var i, j;
    for (i = 0; i < NX; i++) { FB[i] = TERR ? terrainRows(i) - 1 : NY - 1; for (j = 0; j < NY; j++) { WET[j * NX + i] = j <= FB[i] ? 1 : 0; NWET += WET[j * NX + i]; } }
    for (i = 0; i <= NX; i++) DC[i] = TERR ? (Math.max(FB[(i + NX - 1) % NX], FB[i % NX]) + 1) * DX : H;
    for (j = 0; j <= NY; j++) for (i = 0; i <= NX; i++) { var m = 0;
      if (TERR) for (var dj = -1; dj <= 0; dj++) for (var di = -1; di <= 0; di++) { var jj = j + dj, ii = (i + di + NX) % NX; if (jj >= 0 && jj < NY && !WET[jj * NX + ii]) m = 1; }
      CMASK[j * (NX + 1) + i] = m; }
    PLAN.seed = null;
  }
  var TERR_NEW = true;   // new worlds get the shaped floor
  function floorY(x) { var i = Math.floor(x / DX); if (i < 0) i += NX; if (i >= NX) i -= NX; return (FB[i] + 1) * DX; }
  var VOL_L = DX * DX * Z * 1000;                      // litres per patch (0.125)
  var CAP = VOL_L * 1000 * 4.184;                      // J/K per patch (water)
  var AREA = DX * Z;                                   // m^2 of each surface/floor face
  // ---- Deterministic maths ----
  // Browsers and Node each ship their own exp/log/sin/cos, and they differ in the last bits. That is enough to make the same
  // world drift apart on two computers. These versions use only + − × ÷ and √ (which every engine computes identically),
  // so a world runs exactly the same everywhere: on the PC, in a visitor's phone browser, and in replays.
  var DM = (function () {
    var buf = new DataView(new ArrayBuffer(8));
    function pow2(k) { buf.setUint32(0, ((k + 1023) << 20) >>> 0); buf.setUint32(4, 0); return buf.getFloat64(0); }
    function ldexp(y, k) { if (k > 1023) { y *= pow2(1023); k -= 1023; if (k > 1023) k = 1023; } else if (k < -1022) { y *= pow2(-1022); k += 1022; if (k < -1022) k = -1022; } return y * pow2(k); }
    var LN2HI = 6.93147180369123816490e-01, LN2LO = 1.90821492927058770002e-10, INVLN2 = 1.44269504088896338700e+00;
    var P1 = 1.66666666666666019037e-01, P2 = -2.77777777770155933842e-03, P3 = 6.61375632143793436117e-05, P4 = -1.65339022054652515390e-06, P5 = 4.13813679705723846039e-08;
    function exp(x) {
      if (x !== x) return x; if (x > 709.78) return Infinity; if (x < -745.2) return 0;
      var k = Math.round(x * INVLN2), hi = x - k * LN2HI, lo = k * LN2LO, r = hi - lo, t = r * r;
      var c = r - t * (P1 + t * (P2 + t * (P3 + t * (P4 + t * P5))));
      var y = 1 - ((lo - (r * c) / (2 - c)) - hi);
      return ldexp(y, k);
    }
    var Lg1 = 6.666666666666735130e-01, Lg2 = 3.999999999940941908e-01, Lg3 = 2.857142874366239149e-01, Lg4 = 2.222219843214978396e-01,
      Lg5 = 1.818357216161805012e-01, Lg6 = 1.531383769920937332e-01, Lg7 = 1.479819860511658591e-01, SQRT2 = 1.4142135623730951;
    function log(x) {
      if (x !== x || x < 0) return NaN; if (x === 0) return -Infinity; if (x === Infinity) return x;
      var k = 0; if (x < 2.2250738585072014e-308) { x *= 18014398509481984; k = -54; }
      buf.setFloat64(0, x); var hw = buf.getUint32(0), e = ((hw >>> 20) & 0x7ff) - 1023;
      buf.setUint32(0, (hw & 0x000fffff) | 0x3ff00000); var m = buf.getFloat64(0); k += e;
      if (m > SQRT2) { m /= 2; k++; }
      var f = m - 1, s = f / (2 + f), z = s * s, w = z * z;
      var t1 = w * (Lg2 + w * (Lg4 + w * Lg6)), t2 = z * (Lg1 + w * (Lg3 + w * (Lg5 + w * Lg7))), R = t2 + t1, hfsq = 0.5 * f * f;
      return k * LN2HI - ((hfsq - (s * (hfsq + R) + k * LN2LO)) - f);
    }
    var S1 = -1.66666666666666324348e-01, S2 = 8.33333333332248946124e-03, S3 = -1.98412698298579493134e-04, S4 = 2.75573137070700676789e-06,
      S5 = -2.50507602534068634195e-08, S6 = 1.58969099521155010221e-10;
    var C1 = 4.16666666666666019037e-02, C2 = -1.38888888888741095749e-03, C3 = 2.48015872894767294178e-05, C4 = -2.75573143513906633035e-07,
      C5 = 2.08757232129817482790e-09, C6 = -1.13596475577881948265e-11;
    var PIO2_1 = 1.57079632673412561417e+00, PIO2_2 = 6.07710050630396597660e-11, PIO2_3 = 2.02226624879595063154e-21, INVPIO2 = 6.36619772367581382433e-01;
    function ksin(x) { var z = x * x; return x + x * z * (S1 + z * (S2 + z * (S3 + z * (S4 + z * (S5 + z * S6))))); }
    function kcos(x) { var z = x * x; return 1 - 0.5 * z + z * z * (C1 + z * (C2 + z * (C3 + z * (C4 + z * (C5 + z * C6))))); }
    function reduce(x) { var n = Math.round(x * INVPIO2); return [x - n * PIO2_1 - n * PIO2_2 - n * PIO2_3, ((n % 4) + 4) % 4]; }
    function sin(x) { if (!isFinite(x)) return NaN; var q = reduce(x), r = q[0]; switch (q[1]) { case 0: return ksin(r); case 1: return kcos(r); case 2: return -ksin(r); default: return -kcos(r); } }
    function cos(x) { if (!isFinite(x)) return NaN; var q = reduce(x), r = q[0]; switch (q[1]) { case 0: return kcos(r); case 1: return -ksin(r); case 2: return -kcos(r); default: return ksin(r); } }
    function tanh(x) { if (x > 22) return 1; if (x < -22) return -1; if (Math.abs(x) < 1e-9) return x; var e = exp(2 * x); return (e - 1) / (e + 1); }
    function atan(x) {
      var sg = x < 0 ? -1 : 1, inv = false; x = Math.abs(x); if (x > 1) { x = 1 / x; inv = true; }
      var y = x / (1 + Math.sqrt(1 + x * x)); y = y / (1 + Math.sqrt(1 + y * y));   // atan(x) = 4·atan(y), with y ≤ 0.2
      var y2 = y * y, t = 1 / 25; for (var n = 23; n >= 1; n -= 2) t = 1 / n - y2 * t;
      var r = 4 * y * t; if (inv) r = Math.PI / 2 - r; return sg * r;
    }
    function atan2(y, x) { if (x > 0) return atan(y / x); if (x < 0) return y >= 0 ? atan(y / x) + Math.PI : atan(y / x) - Math.PI; return y > 0 ? Math.PI / 2 : y < 0 ? -Math.PI / 2 : 0; }
    function hypot(a, b) { return Math.sqrt(a * a + b * b); }
    return { exp: exp, log: log, sin: sin, cos: cos, tanh: tanh, atan2: atan2, hypot: hypot, log10: function (x) { return log(x) / 2.302585092994046; } };
  })();
  var DT = 60;                                         // s per step
  // REAL LIFE: a day is a full 24 hours, but a year is 36 days, about ten times shorter than ours, so seasons and long-term change can be
  // watched. The early Earth also spun faster, so its real days were shorter than 24 hours.
  var DAY = 86400, YEAR_DAYS = 36;                     // compressed year: 36 days
  // REAL LIFE: all sunlight is treated as one color. Real water absorbs red light first, so deep water is lit mostly in blue and green.
  var ATTEN = 0.8, SHADE = null;                                     // light attenuation, 1/m
  // REAL LIFE: small swirls are too fine to follow, so they are replaced by one steady mixing rate everywhere. The way currents carry
  // substances from square to square adds some extra blurring of its own.
  var KDIFF = 1e-5, EDDY = 0;                                    // eddy diffusivity, m^2/s
  // REAL LIFE: lightning really does turn nitrogen gas into nitrate, but how much it made on the early Earth is uncertain. This amount is
  // chosen so that storms matter to the pond.
  var BOLT_N = 1.7e-3;                                 // v3.2: mmol of nitrogen fixed per second by lightning at full storm strength (about 150 mmol a storm)
  var RUN_P = 6e-6, RUN_FE = 6e-5, RUN_MUD = 1.2e-5;     // v3.2: runoff at full storm strength, mmol/s (about 0.5 mmol phosphate, 5 mmol iron, 1 mmol rusty mud a storm)
  var RAIN_RATE = 2.8e-6;                              // v3.2: heavy rain, m/s (10 mm an hour)
  // REAL LIFE: gases cross the surface at one fixed speed (about 1.7 m of water a day), faster in storms. Really it depends on the wind, the
  // temperature and the gas. The air above is 8 km deep, about what all of today's air would fill at sea-level density, but
  // only above this slice: life here changes its air much faster than life could change a whole planet's.
  var KGAS = 2e-5;                                     // gas transfer velocity, m/s
  var AIR_MMOL = 3200 * 41.6 * 1000;                   // air column above the slice
  // REAL LIFE: shallow vents exist, but the best-known ones lie kilometers down, where pressure lets water stay liquid far above 100 C. This
  // one gives gentle warmth. Its output is chosen so that it can feed a pond this size.
  var VENT_X0 = 108, VENT_X1 = 112;                    // vent cells on the floor
  var VENT_HEAT = 30;                                  // W
  var VENT_FLUX = { H2: 4e-4, H2S: 3e-4, Fe: 3e-4, CO2: 4e-4, NH3: 4e-5, PO4: 1e-5 }; // mmol/s
  var WEATHER_K = 3e-5;                                // carbonate weathering at the floor, 1/s
  var RIVER = { PO4: 6e-6, NH3: 2e-5, Fe: 5e-5, HCO3: 2e-4 };  // mmol/s at full flow

  // REAL LIFE: what the early sea held is worked out from old rocks, and estimates differ widely. These are plausible values, not known ones.
  // Open-sea water the pond slowly exchanges with (mM): a lagoon flushed through a channel.
  var SEAWATER = { HCO3: 2.0, CO2: 0.68, NH3: 0.05, PO4: 0.005, Fe: 0.05, H2S: 0.01, DOM: 0.02, H2: 0.0005, CH4: 0.007 };
  var FLUSH_DAYS = 200;
  function rngNext(st) { // mulberry32 on a saveable state object {a}
    st.a = (st.a + 0x6D2B79F5) >>> 0; var t = st.a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function rng(seed) { var st = { a: seed >>> 0 }; return function () { return rngNext(st); }; }

  function create(seed) {
    seed = seed >>> 0;
    var MUD0 = new Float64Array(NL * NS * NX), THM0 = null;
    var S = {
      seed: seed, step: 0, t: 0, createdAt: (typeof Date !== 'undefined' ? Date.now() : null),   // wall-clock start, for display only
      A: SHARED ? SHARED.A.fill(0) : new Float64Array(NS * N),      // amounts, mmol, species-major
      T: SHARED ? SHARED.T.fill(0) : new Float64Array(N),           // temperature, K
      light: new Float64Array(N),       // W/m^2 at patch centre
      glow: new Float64Array(N),        // light given off by glowing cells last minute, W/m^2 (seen this minute)
      mud: MUD0,                       // living mud: layer, species, column (mmol); layer 0 is the old single sediment layer
      sed: MUD0.subarray(0, NS * NX),   // the top mud layer, per species and column, mmol
      bub: new Float64Array(NX),          // bubbles leaving each column recently (for drawing), mmol
      atm: new Float64Array(NS),        // atmosphere, mmol
      crust: new Float64Array(NS),      // net amount given to (+) / taken from (-) the crust
      ocean: new Float64Array(NS),      // net amount given to (+) / taken from (-) the open sea
      crustC: new Float64Array(NS), oceanC: new Float64Array(NS), atmC: new Float64Array(NS),   // the rounding left over when adding small amounts to these big totals
      water: 0,                         // net water made (+) or used (-) by reactions, mmol
      ledger: { sunIn: 0, ventHeat: 0, surfOut: 0 },
      surge: 1, surgeUntil: 0, nextSurgeCheck: 0,
      events: [], firsts: { up08: 1, up09: 1, up10: 1, up11: 1, up13: 1, up14: 1, up15: 1, up16: 1, up17: 1, up18: 1, up22: 1, up32: 1, ventRand: 2, solHeat: 1 },   // ventRand 2 = a v3.3 world: seed-set first vent and first cell, early weathering
      rs: { a: (seed ^ 0x9E3779B9) >>> 0 }, gs: null,
      agents: [], geno: {}, forms: {}, nextGeno: 0, nextAgent: 0, vir: [], vp: [], nextVir: 0, nextCluster: 0, lifeSeeded: false, hist: [], census: null,
      stats: { births: 0, deaths: 0, eaten: 0, mutants: 0 }
    };
    S.rand = function () { return rngNext(S.rs); };
    var r = rng(seed);
    var init = SEAWATER;
    var unused = { HCO3: 2.0, CO2: 0.68, NH3: 0.05, PO4: 0.005, Fe: 0.05, H2S: 0.01, DOM: 0.02, H2: 0.0005, CH4: 0.007 };
    for (var k = 0; k < N; k++) {
      S.T[k] = 293.15 + (r() - 0.5) * 0.02;
      for (var id in init) S.A[IDX[id] * N + k] = init[id] * VOL_L * (1 + (r() - 0.5) * 0.02);
      S.A[IDX.Hp * N + k] = 1e-5 * VOL_L;   // pH ~ 8 seawater-like start (shown as pH)
    }
    // REAL LIFE: the make-up of the early air is also uncertain. Most estimates agree on nitrogen, much more CO2 than today, some methane and
    // almost no oxygen. The amounts here are one reasonable choice.
    // Early-Earth-like air: N2 bulk (inert), CO2 2%, CH4 0.5%, H2 0.1%, no O2
    S.atm[IDX.CO2] = 0.02 * AIR_MMOL; S.atm[IDX.CH4] = 0.005 * AIR_MMOL; S.atm[IDX.H2] = 0.001 * AIR_MMOL;
    addNitrogenAir(S);
    if (TERR_NEW) { S.firsts.terrain = 1; setTerrain(true); for (k = 0; k < N; k++) if (!WET[k]) for (var s0 = 0; s0 < NS; s0++) S.A[s0 * N + k] = 0; } else setTerrain(false);
    S.base = totals(S);
    log(S, 'World created — seed ' + seed + '. Early-Earth sea: no oxygen, iron-rich water, a hydrothermal vent.');
    return S;
  }

  // An event can carry where it happened (x, y in meters): a 'first' logged while a colony is being worked on is placed at that colony
  function log(S, msg, kind, x, y) {
    if (/ take over — /.test(msg)) { S.eraDayAt = S.t + 5 * DAY; S.eraDayMsg = msg.split(' take over')[0]; }   // a new era: catch an ordinary day in it five pond days later
    var e = { t: S.t, msg: msg, kind: kind || 'info' };
    if (x === undefined && S._cur && kind === 'first') { x = S._cur.x; y = S._cur.y; e.id = S._cur.id; }   // v3.2: the colony it happened to, so the viewer can mark it as it moves
    if (x !== undefined) { e.x = Math.round(x * 1000) / 1000; e.y = Math.round(y * 1000) / 1000; }
    if (S.lifeSeeded && (kind === 'first' || kind === 'event' || kind === 'form' || kind === 'earth')) { var wy = whyText(S); if (wy) e.why = wy; }
    S.events.push(e);
    if (S.events.length > 400) {   // v3.3: routine news (vent surges and the like) makes room first; firsts, earth events, new forms and extinction are kept
      var drop = -1; for (var q = 0; q < S.events.length - 1; q++) { var ek = S.events[q].kind; if (ek !== 'first' && ek !== 'earth' && ek !== 'form' && !/^Life has gone extinct/.test(S.events[q].msg)) { drop = q; break; } }
      S.events.splice(drop >= 0 && S.events.length <= 600 ? drop : 0, 1); }
  }

  // REAL LIFE: billions of years are squeezed into hundreds of pond years. The young sun starts at 85% of full strength; the real one gave
  // about 75% when life began. Rising land, impacts, eruptions and ice ages all happened, but their dates and sizes here come from
  // the seed, and they come far more often than they did on Earth.
  // ---- Earth timeline: a cooling planet, a brightening sun, rising land, rare catastrophes ----
  // Everything here is fixed by the world's seed and its age, so a run is still exactly repeatable.
  var YEAR = YEAR_DAYS * DAY;
  function geoEnv(Y) { if (Y < 150) return 1; if (Y > 650) return 0; return 0.5 * (1 + DM.cos(Math.PI * (Y - 150) / 500)); } // the planet's inner heat
  var PLAN = { seed: null };
  setTerrain(false);
  function earthPlan(seed, rf) {
    if (PLAN.seed === seed && PLAN.rf === (rf || 0) && PLAN.terr === TERR) return PLAN;
    var VX = TERR ? function (u) { return BASIN0 + 4 + Math.floor(u * (BASIN1 - BASIN0 - 12)); } : function (u) { return 4 + Math.floor(u * (NX - 12)); };
    var r = rng((seed ^ 0x5EAF100D) >>> 0), vents = [], cats = [];
    var x00 = rf ? VX(hash01(seed, 777)) : VENT_X0;   // worlds made from v1.8 on put their first vent anywhere
    vents.push({ x0: x00, start: 0, life: 150 + r() * 100, peak: rf >= 2 ? 0.6 + 0.6 * hash01(seed, 4243) : 1, first: true, mix: { H2: 1, H2S: 1, Fe: 1 } });   // where life begins (v3.3 worlds: 60-120% strength, set by the seed)
    var tn = vents[0].life * (0.55 + 0.5 * r());
    while (vents.length < (V31 ? 600 : 40) && tn < 5000) {
      // v3.1: the planet's heat keeps falling, but vents never stop altogether (they still exist today): a low permanent background
      var env = V31 ? Math.max(geoEnv(tn), 0.08) : geoEnv(tn); if (env < 0.04) break;
      var life = (30 + r() * 120) * (0.5 + 0.5 * env);
      vents.push({ x0: VX(r()), start: tn, life: life, peak: env * (0.5 + 0.7 * r()), mix: { H2: 0.4 + 1.2 * r(), H2S: 0.4 + 1.2 * r(), Fe: 0.4 + 1.2 * r() } });
      tn += life * (0.35 + 0.65 * r()) + r() * 50 * (1.2 - env);
    }
    for (var tc = 60 + r() * 90; tc < 5000; tc += 90 + r() * 180) { var u = r(); cats.push({ t: tc, kind: u < 0.35 ? 'impact' : u < 0.65 ? 'ice' : 'eruption', size: 0.5 + r(), len: 2 + r() * 4 }); }
    PLAN = { seed: seed, rf: rf || 0, terr: TERR, vents: vents, cats: cats }; return PLAN;
  }
  var LAB = { vent: 1, sun: 1 };   // lab dials
  // who is alive, what they can do, and how many lines of descent are left: for the experiment report. It only reads the pond.
  function labAb(S) { var ab = {}; S.agents.forEach(function (a) { var F = phx(S, a).F; for (var i = 0; i < FUNCS.length; i++) if (F[i] > 0.3) ab[FUNCS[i].id] = (ab[FUNCS[i].id] || 0) + 1; }); return ab; }
  function labLines(S, t) { var memo = {}, seen = {}, n = 0; S.agents.forEach(function (a) { var g = a.g, path = []; while (memo[g] === undefined && S.geno[g].t > t && S.geno[g].parent >= 0 && S.geno[S.geno[g].parent]) { path.push(g); g = S.geno[g].parent; } var r = memo[g] === undefined ? g : memo[g]; path.push(g); path.forEach(function (q) { memo[q] = r; }); if (!seen[r]) { seen[r] = 1; n++; } }); return n; }
  function labWho(S, t0, tY) { var sp = {}, o = { n: S.agents.length, sp: [], ab: labAb(S), lines: labLines(S, t0), linesY: labLines(S, tY) };
    S.agents.forEach(function (a) { var P = phx(S, a), g = signature(P), q = sp[g] || (sp[g] = { n: 0, F: new Float64Array(FUNCS.length), hue: S.geno[a.g].hue }); q.n++; for (var i = 0; i < FUNCS.length; i++) q.F[i] += P.F[i]; });
    Object.keys(sp).sort(function (a, b) { return sp[b].n - sp[a].n; }).forEach(function (g) { var q = sp[g], f = S.forms[g] || {}; o.sp.push({ k: g, sp: f.sp || '', d: f.spd || '', n: q.n, hue: Math.round(q.hue), first: f.first === undefined ? null : f.first, F: Array.from(q.F, function (x) { return +(x / q.n).toFixed(2); }) }); });
    try { var L = module_self().pondSummary(S).lim; if (L && L.n) { var top = null; ['N', 'P', 'S', 'food', 'energy', 'none'].forEach(function (k) { if (!top || L[k] > L[top]) top = k; }); o.lim = [top, +(L[top] / L.n).toFixed(2)]; } } catch (e) {}
    try { var dq = (S.dcs || []).slice(-24), g = [0, 0]; dq.forEach(function (q) { if (q[5]) { g[0] += q[5][0]; g[1] += q[5][1]; } }); if (g[0] + g[1] > 0) o.sun = +(g[0] / (g[0] + g[1])).toFixed(3); if (dq.length) { var ev = dq[dq.length - 1][2]; o.env = {}; ['H2', 'NH3', 'PO4', 'DOM', 'H2S', 'Fe', 'O2'].forEach(function (k) { o.env[k] = +(ev[k] || 0).toPrecision(3); }); } } catch (e) {}
    return o; }
  function module_self() { return EvoSim; }
  // the story behind who is alive: which strains from the start still have descendants, and which mutations since then are now common. It only reads the pond.
  function labStory(S, t0) { var N = S.agents.length, anc = {}, fo = {}, o = { n: N, fo: [], mu: [], t: S.t }; if (!N) return o;
    S.agents.forEach(function (a) { var g = a.g, i = 0; while (g >= 0 && S.geno[g] && i++ < 2e5) { anc[g] = (anc[g] || 0) + 1; if (S.geno[g].t <= t0) { fo[g] = (fo[g] || 0) + 1; break; } g = S.geno[g].parent; } });
    o.nfo = Object.keys(fo).length; Object.keys(fo).sort(function (a, b) { return fo[b] - fo[a]; }).slice(0, 5).forEach(function (g) { var P = pheno(S, +g), f = S.forms[signature(P)] || {}; o.fo.push({ g: +g, n: fo[g], sp: f.sp || '', d: f.spd || '', F: Array.from(P.F, function (x) { return +x.toFixed(2); }) }); });
    var big = Object.keys(anc).map(Number).filter(function (g) { return S.geno[g].t > t0 && anc[g] >= Math.max(2, N * 0.2) && S.geno[S.geno[g].parent]; }).sort(function (a, b) { return S.geno[a].t - S.geno[b].t; }).slice(0, 60);
    big.forEach(function (g) { var p = S.geno[g].parent, A = pheno(S, p), B = pheno(S, g), up = [], dn = [], i; for (i = 0; i < FUNCS.length; i++) { var x = A.F[i], y = B.F[i]; if (x <= 0.3 && y > 0.3) up.push([FUNCS[i].id, 1]); else if (x > 0.3 && y <= 0.3) dn.push([FUNCS[i].id, 1]); else if (y > x + 0.04 && y > 0.3) up.push([FUNCS[i].id, 0]); else if (y < x - 0.04 && x > 0.3) dn.push([FUNCS[i].id, 0]); }
      var ga = describeGeno(S, p, null), gb = describeGeno(S, g, null), pa = {}, prot = 0, dT = Math.round((gb.topt - ga.topt) * 10) / 10; ga.genes.forEach(function (q) { pa[q.prot] = (pa[q.prot] || 0) + 1; }); gb.genes.forEach(function (q) { if (pa[q.prot]) pa[q.prot]--; else prot++; });
      o.mu.push({ t: S.geno[g].t, n: anc[g], up: up, dn: dn, dT: dT, prot: prot, len: S.geno[g].seq.length - S.geno[p].seq.length }); }); return o; }
  // the first time each big thing happened after t0: [time, key, message]. (new abilities, new ways to live, viruses, and abilities that spread to half of all colonies)
  function labFirsts(S, t0) { var seen = {}, out = []; S.events.forEach(function (e) { if (e.t <= t0 || out.length > 60) return; var m = e.msg || ''; if (!/ evolves? —|evolves?: |^Viruses: a piece| take over — |^Virus memory spreads|^The first (predator|neuron)/.test(m) || /^A new species|typical day|^(Body growth|Nerve|Bodies)/.test(m)) return; var k = /^A new metabolism/.test(m) ? m : m.split(/ — |: /)[0]; if (seen[k]) return; seen[k] = 1; out.push([e.t, k, m]); }); return out; }
  function labPic(S) { var n = S.agents.length, st = Math.max(1, n / 600), names = [], cnt = {}, d = []; S.agents.forEach(function (a) { var f = S.forms[signature(phx(S, a))], q = f && f.sp || ''; cnt[q] = (cnt[q] || 0) + 1; }); names = Object.keys(cnt).filter(Boolean).sort(function (a, b) { return cnt[b] - cnt[a]; }).slice(0, 8); for (var i = 0; i < n && d.length < 1800; i += st) { var a = S.agents[Math.floor(i)], f2 = S.forms[signature(phx(S, a))]; d.push(Math.min(255, Math.floor(a.x / L * 256)), Math.min(255, Math.floor(a.y / H * 256)), names.indexOf(f2 && f2.sp || '-')); } return { n: n, names: names.map(function (q) { return [q, cnt[q]]; }), d: d }; }
  function ventStrength(v, Y) { return LAB.vent * ventStrength0(v, Y); }
  function ventStrength0(v, Y) {
    var a = Y - v.start; if (a < 0 || a > v.life) return 0;
    return v.peak * (v.first ? 1 : Math.min(1, a / 2)) * Math.min(1, (v.life - a) / (0.3 * v.life));   // grows, holds, then slowly fades
  }
  function ventsNow(seed, t, rf) { var Y = t / YEAR, P = earthPlan(seed, rf), out = [];
    P.vents.forEach(function (v, i) { if (v.start <= Y) out.push({ i: i, x0: v.x0, x1: v.x0 + 4, s: ventStrength(v, Y) }); }); return out; }
  function climate(seed, t) { // sunlight and air-temperature changes from the young sun and from catastrophes
    var Y = t / YEAR, sun = 0.85 + 0.15 * Math.min(1, Y / 1000), dT = 0, P = earthPlan(seed);
    for (var i = 0; i < P.cats.length; i++) { var c = P.cats[i], a = Y - c.t; if (c.t > Y) break; if (a > 8) continue;
      if (c.kind === 'impact' && a < 0.5) sun *= 1 - 0.7 * c.size * (1 - a / 0.5) / 1.5;                   // dust blots out the sun
      if (c.kind === 'eruption' && a < 1) sun *= 1 - 0.3 * c.size * (1 - a) / 1.5;                         // volcanic winter
      if (c.kind === 'ice' && a < c.len) dT -= 14 * c.size / 1.5 * Math.min(1, a / 0.7, (c.len - a) / 0.7); // an ice age
    }
    return { sun: sun, dT: dT };
  }
  function earthEvents(S) {
    var Y = S.t / YEAR, P = earthPlan(S.seed, S.firsts.ventRand), A = S.A, T = S.T, f = S.firsts, i, k;
    if (Y >= 150 && !f.cool) { f.cool = 1; log(S, 'The planet is cooling: from now on its vents will grow weaker and rarer, until they stop altogether.', 'earth'); }
    P.vents.forEach(function (v, vi) {
      var x = ((v.x0 + 2) * DX).toFixed(1);
      if (vi > 0 && Y >= v.start && !f['vopen' + vi]) { f['vopen' + vi] = 1; log(S, 'A new vent opens on the floor at ' + x + ' m' + (v.peak < 0.4 ? ' — a weak one' : '') + '.', 'earth'); }
      if (Y >= v.start + v.life * 0.7 && Y < v.start + v.life && !f['vfade' + vi]) { f['vfade' + vi] = 1; log(S, 'The vent at ' + x + ' m is starting to fade.', 'earth'); }
      if (Y >= v.start + v.life && !f['vclose' + vi]) { f['vclose' + vi] = 1;
        var anyLeft = P.vents.some(function (w, wi) { return wi !== vi && ventStrength(w, Y) > 0; }), later = P.vents.some(function (w) { return w.start > Y; });
        log(S, (!anyLeft && !later ? 'The last vent goes cold. From now on the pond runs on sunlight alone.' : 'The vent at ' + x + ' m has gone cold.' + (anyLeft ? '' : ' No vent is active right now.')), 'earth'); }
    });
    if (Y >= 250 && !f.river) { f.river = 1; log(S, 'Land is rising: a river starts washing weathered rock — phosphate, iron, minerals — in from the left shore.', 'earth'); }
    P.cats.forEach(function (c, ci) {
      if (Y < c.t || f['cat' + ci]) return; f['cat' + ci] = 1;
      if (c.kind === 'impact') { var dT = 4 * c.size, q = 0; for (k = 0; k < N; k++) { T[k] += dT; q += dT * CAP; } S.ledger.ventHeat += q;
        log(S, 'Impact! A meteorite strikes nearby: the water heats by ' + dT.toFixed(0) + ' °C and dust darkens the sky for months.', 'earth'); }
      else if (c.kind === 'eruption') { var g = { CO2: 1e-3, H2S: 2e-5, H2: 2e-5 }; for (var id in g) { var amt = AIR_MMOL * g[id] * c.size; S.atm[IDX[id]] += amt; acct(S.crust, S.crustC, IDX[id], -amt); }
        log(S, 'A huge volcanic eruption fills the air with CO₂ and sulfur gas; ash dims the sun for a year.', 'earth'); }
      else log(S, 'An ice age begins: the air turns bitterly cold for about ' + Math.round(c.len) + ' years.', 'earth');
    });
    var o2f = S.atm[IDX.O2] / AIR_MMOL;
    if (o2f > 0.002 && !f.goe) { f.goe = 1; log(S, 'The Great Oxidation: oxygen made by life is building up in the air.', 'earth'); }
    if (ozoneOf(S) > 0.9 && !f.ozone) { f.ozone = 1; log(S, 'An ozone layer forms: the deadly ultraviolet at the surface fades, and the bright shallows open up to life.', 'earth'); }
  }
  // REAL LIFE: ozone is not made or destroyed here. The shield simply strengthens with the oxygen in the air.
  function ozoneOf(S) { return Math.min(1, (S.atm[IDX.O2] / AIR_MMOL) / 0.002); }  // shield strength (~1% of today's oxygen is enough)
  // ---- Clock / sun ----
  // REAL LIFE: day and night are always 12 hours each, as at the equator; seasons change only how bright it is.
  function sunAt(t, seed) {
    var day = t / DAY, phase = day - Math.floor(day);
    var elev = DM.sin(2 * Math.PI * (phase - 0.25));          // 0 at 6am & 6pm, 1 at noon
    var season = 1 + 0.25 * DM.sin(2 * Math.PI * day / YEAR_DAYS);
    return elev > 0 ? LAB.sun * 1000 * elev * season * (seed === undefined ? 1 : climate(seed, t).sun * weatherSun(seed, t)) : 0;
  }
  // ---- v3.2 weather: storm clouds and overcast days really dim the sunlight (only in ponds made or upgraded to v3.2) ----
  var WX_ON = 0, STORM_X = null;   // set from the world at the start of every step; STORM_X = a storm started by hand [from, to]
  function stormNow(seed, t) { var s0 = stormAt(seed, t);
    if (STORM_X && t >= STORM_X[0] && t <= STORM_X[1]) { var a = (t - STORM_X[0]) / (STORM_X[1] - STORM_X[0]); s0 = Math.max(s0, Math.min(1, a * 6, (1 - a) * 4)); }
    return s0; }
  function cloudAt(seed, t) { if (!WX_ON) return 0; var c = smooth(seed, 0xC10D, t, 1.2 * DAY); return Math.max(0, (c - 0.5) / 0.5) * 0.4; }   // ordinary overcast: up to 40% dimmer, a day or so at a time
  function weatherSun(seed, t) { return WX_ON ? (1 - 0.7 * stormNow(seed, t)) * (1 - cloudAt(seed, t)) : 1; }
  // REAL LIFE: greenhouse gases do not warm this air. It follows the clock, the season and the ice ages, so life cannot change the climate
  // through CO2 or methane. On Earth it did, and that is an important thing this model leaves out.
  function airTemp(t, seed) {
    var day = t / DAY, phase = day - Math.floor(day);
    return 293.15 + 4 * DM.sin(2 * Math.PI * (phase - 0.375)) + 3 * DM.sin(2 * Math.PI * day / YEAR_DAYS) + (seed === undefined ? 0 : climate(seed, t).dT);
  }
  function windAt(S) { // smooth deterministic gusting from day index
    var d = S.t / DAY, i = Math.floor(d), f = d - i;
    var a = hash01(S.seed, i), b = hash01(S.seed, i + 1);
    var w = a + (b - a) * (f * f * (3 - 2 * f));
    return 0.3 + 0.7 * w;
  }
  function hash01(seed, i) { var x = Math.imul((seed ^ Math.imul(i + 1, 0x85EBCA6B)) >>> 0, 0xC2B2AE35); x ^= x >>> 13; x = Math.imul(x, 0x27D4EB2F); x ^= x >>> 16; return (x >>> 0) / 4294967296; }

  // ---- Velocity: divergence-free circulation from a streamfunction at cell corners ----
  var PSI = new Float64Array((NX + 1) * (NY + 1));
  var UF = new Float64Array(NX * NY);   // u at left face of cell (i,j) — positive = rightwards
  var VF = new Float64Array(NX * (NY + 1)); // v at top face of cell (i,j) (row j boundary) — positive = downwards
  // REAL LIFE: currents are drawn as smooth loops rather than worked out from the equations of flowing water. They stir the pond believably
  // and never create or lose water, but they do not respond to a vent's warmth. That is handled separately, by letting warm water rise.
  // ---- Weather: the wind drives a few overlapping loops of current that drift sideways, change strength, sometimes reverse,
  // grow stronger in winter, and storms that churn the whole pond for a few days. All of it follows from the seed and the date.
  function smooth(seed, salt, t, period) { var d = t / period, i = Math.floor(d), f = d - i, a = hash01(seed ^ salt, i), b = hash01(seed ^ salt, i + 1); return a + (b - a) * (f * f * (3 - 2 * f)); }
  var STORM_EVERY = 1.6 * YEAR_DAYS * DAY;
  function stormAt(seed, t) { // 0 calm … 1 full storm
    var slot = Math.floor(t / STORM_EVERY), s0 = slot * STORM_EVERY, start = s0 + hash01(seed ^ 0x570E, slot) * 0.8 * STORM_EVERY, len = (1 + 3 * hash01(seed ^ 0x570F, slot)) * DAY;
    if (t < start || t > start + len) return 0;
    var a = (t - start) / len; return Math.min(1, a * 6, (1 - a) * 4) * (0.6 + 0.4 * hash01(seed ^ 0x5710, slot));
  }
  function flowModes(seed, t, wind) {
    if (seed === undefined || wind === undefined) return [[0.0015 * (wind || 1), 1, 1, 0]];
    var day = t / DAY, season = 1 + 0.35 * DM.cos(2 * Math.PI * (day / YEAR_DAYS - 0.75)), st = stormNow(seed, t);
    var dir = smooth(seed, 0x0D1, t, 9 * DAY) < 0.18 ? -1 : 1;                                  // now and then the wind turns round
    var m = [
      [0.0009 * wind * season * dir * (1 + 1.4 * st), 1, 1, 2 * Math.PI * smooth(seed, 0x0A1, t, 23 * DAY)],
      [0.0004 * (2 * smooth(seed, 0x0B2, t, 5 * DAY) - 1) * (1 + st), 2, 1, 2 * Math.PI * smooth(seed, 0x0B3, t, 17 * DAY)],
      [0.00025 * (2 * smooth(seed, 0x0C4, t, 3 * DAY) - 1), 3, 2, 2 * Math.PI * smooth(seed, 0x0C5, t, 11 * DAY)]
    ];
    if (st > 0) m.push([0.0016 * st, 4, 2, 2 * Math.PI * smooth(seed, 0x0D6, t, 1 * DAY)]);   // storm churn
    return m;
  }
  function flowVel(modes, x, y) { // analytic currents at a point (u to the right, v downwards), from the same loops
    var u = 0, v = 0;
    for (var q = 0; q < modes.length; q++) { var a = modes[q][0], kx = modes[q][1], ny = modes[q][2], ph = modes[q][3], sx = 2 * Math.PI * kx * x / L + ph;
      u += a * DM.cos(ny * Math.PI * y / H) * DM.sin(sx); v -= a * H / (Math.PI * ny) * (2 * Math.PI * kx / L) * DM.sin(ny * Math.PI * y / H) * DM.cos(sx); }
    return [u, v];
  }
  function buildFlow(S) {
    var wind = windAt(S), modes = S.firsts && S.firsts.up18 ? flowModes(S.seed, S.t, wind) : [[0.0015 * wind, 1, 1, 0]];
    S.flowA = 0.0015 * wind; S.flowModes = modes;
    var st = stormNow(S.seed, S.t), f = S.firsts;
    if (f && f.up18) { if (st > 0.3 && !S.storming) { S.storming = 1; log(S, 'A storm whips up the pond: strong winds churn the water from top to bottom.', 'event'); } else if (st === 0 && S.storming) { S.storming = 0; log(S, 'The storm passes.', 'event'); } }
    for (var j = 0; j <= NY; j++) for (var i = 0; i <= NX; i++) {
      var x = i * DX, y = j * DX, p = 0, Hd = TERR ? DC[i] : H;
      if (!TERR || !CMASK[j * (NX + 1) + i]) for (var q = 0; q < modes.length; q++) p += modes[q][0] * Hd / (Math.PI * modes[q][2]) * DM.sin(modes[q][2] * Math.PI * y / Hd) * DM.sin(2 * Math.PI * modes[q][1] * x / L + modes[q][3]);
      PSI[j * (NX + 1) + i] = p;
    }
    for (j = 0; j < NY; j++) for (i = 0; i < NX; i++) {
      // u = dpsi/dy on vertical face at x=i*DX ; v = -dpsi/dx on horizontal face at y=j*DX
      UF[j * NX + i] = (PSI[(j + 1) * (NX + 1) + i] - PSI[j * (NX + 1) + i]) / DX;
    }
    for (j = 0; j <= NY; j++) for (i = 0; i < NX; i++) {
      VF[j * NX + i] = (j === 0 || j === NY) ? 0 : -(PSI[j * (NX + 1) + i + 1] - PSI[j * (NX + 1) + i]) / DX;
    }
    buildCoefs();
  }

  // Fused transport: currents (upwind) + eddy mixing for every field in one pass per sub-step.
  // Each face's exchange is computed from the same product on both sides, so matter is conserved.
  EDDY = Math.sqrt(2 * KDIFF * DT);
  var NBL = new Int32Array(N), NBR = new Int32Array(N), NBU = new Int32Array(N), NBD = new Int32Array(N);
  (function () { for (var j = 0; j < NY; j++) for (var i = 0; i < NX; i++) { var k = j * NX + i;
    NBL[k] = j * NX + (i + NX - 1) % NX; NBR[k] = j * NX + (i + 1) % NX; NBU[k] = j > 0 ? k - NX : k; NBD[k] = j < NY - 1 ? k + NX : k; } })();
  var CS = new Float64Array(N), CL = new Float64Array(N), CR = new Float64Array(N), CU = new Float64Array(N), CD = new Float64Array(N), NSUB = 1;
  function buildCoefs() {
    var worst = 0, k;   // largest share of a cell that would leave in one full step
    for (var j0 = 0; j0 < NY; j0++) for (var i0 = 0; i0 < NX; i0++) { k = j0 * NX + i0;
      var out = Math.max(0, -UF[k]) + Math.max(0, UF[NBR[k]]) + Math.max(0, -VF[j0 * NX + i0]) + Math.max(0, VF[(j0 + 1) * NX + i0]);
      if (out > worst) worst = out; }
    NSUB = Math.max(1, Math.ceil((worst * DT / DX + 4 * KDIFF * DT / (DX * DX)) / 0.95));
    var dt = DT / NSUB, a = KDIFF * dt / (DX * DX);
    for (var j = 0; j < NY; j++) for (var i = 0; i < NX; i++) {
      k = j * NX + i;
      var cl = UF[k] * dt / DX, cr = UF[NBR[k]] * dt / DX, ct = VF[j * NX + i] * dt / DX, cb = VF[(j + 1) * NX + i] * dt / DX;
      var hasU = j > 0, hasD = j < NY - 1, hasL = true, hasR = true;
      if (TERR) { if (!WET[k]) { CS[k] = 1; CL[k] = CR[k] = CU[k] = CD[k] = 0; continue; }
        hasL = !!WET[NBL[k]]; hasR = !!WET[NBR[k]]; hasU = hasU && !!WET[k - NX]; hasD = hasD && !!WET[k + NX]; }
      CL[k] = hasL ? Math.max(0, cl) + a : 0; CR[k] = hasR ? Math.max(0, -cr) + a : 0;
      CU[k] = hasU ? Math.max(0, ct) + a : 0; CD[k] = hasD ? Math.max(0, -cb) + a : 0;
      CS[k] = 1 - (hasL ? Math.max(0, -cl) + a : 0) - (hasR ? Math.max(0, cr) + a : 0) - (hasU ? Math.max(0, -ct) + a : 0) - (hasD ? Math.max(0, cb) + a : 0);
    }
  }
  // ---- Parallel engine: chemistry chunks and transported fields can be shared across CPU cores ----
  var NCHUNK = 4, CHEMOUT = new Float64Array(NCHUNK * (REACTIONS.length + 1));
  (function prepReactions() {
    REACTIONS.forEach(function (R) {
      var hsum = 0, sid;
      for (sid in R.p) hsum += R.p[sid] * (sid === 'W' ? WATER.Hf : SPECIES[IDX[sid]].Hf);
      for (sid in R.r) hsum -= R.r[sid] * (sid === 'W' ? WATER.Hf : SPECIES[IDX[sid]].Hf);
      var gsum = 0;
      for (sid in R.p) gsum += R.p[sid] * (sid === 'W' ? WATER.Gf : SPECIES[IDX[sid]].Gf);
      for (sid in R.r) gsum -= R.r[sid] * (sid === 'W' ? WATER.Gf : SPECIES[IDX[sid]].Gf);
      R.dH = hsum; R.dG0 = gsum; R.wIn = R.r.W || 0; R.ri = Object.keys(R.r).filter(function (x) { return x !== 'W'; }).map(function (x) { return [IDX[x], R.r[x]]; });
      R.pi = Object.keys(R.p).map(function (x) { return [x === 'W' ? -1 : IDX[x], R.p[x]]; });
      // terms of the reaction quotient: dissolved species only (water and solids have activity 1)
      R.qt = [];
      R.ri.forEach(function (q) { if (!SPECIES[q[0]].settle) R.qt.push([q[0], -q[1]]); });
      R.pi.forEach(function (q) { if (q[0] >= 0 && !SPECIES[q[0]].settle) R.qt.push([q[0], q[1]]); });
    });
  })();
  var CUR_A = null, CUR_T = null, CUR_STEP = 0;
  var THF = new Float64Array(N * REACTIONS.length);   // thermodynamic brake per patch & reaction, refreshed every 10 steps   // the arrays the phases work on (set each step; helpers attach to shared ones)
  function chemChunk(c) {
    var A = CUR_A, T = CUR_T, k0 = Math.floor(N * c / NCHUNK), k1 = Math.floor(N * (c + 1) / NCHUNK), ob = c * (REACTIONS.length + 1), water = 0;
    for (var r = 0; r < REACTIONS.length; r++) {
      var R = REACTIONS[r], made = 0, nri = R.ri.length;
      for (var k = k0; k < k1; k++) {
        var rate = R.k * VOL_L, lim = Infinity, q2;
        for (q2 = 0; q2 < nri; q2++) { var a2 = A[R.ri[q2][0] * N + k]; rate *= a2 / VOL_L; var L2 = a2 / R.ri[q2][1]; if (L2 < lim) lim = L2; }
        var x = rate * DT; if (x > lim * 0.5) x = lim * 0.5;
        // thermodynamics: only runs downhill, and slows to a stop as it nears equilibrium
        // v3.3: a reaction too slow to count at the refresh is marked (-1) and worked out when it next matters. Before, it kept an old
        // value that saves do not hold, so a reloaded pond slowly drifted from one that never stopped.
        var ti = r * N + k;
        if (!(x > 1e-15)) { if (CUR_STEP % 10 === 0) THF[ti] = -1; continue; }
        if (CUR_STEP % 10 === 0 || THF[ti] < 0) {
          var Tk = T[k], lnQ = 0; for (q2 = 0; q2 < R.qt.length; q2++) lnQ += R.qt[q2][1] * DM.log(act(A[R.qt[q2][0] * N + k]));
          var dG = dGT(R.dH, R.dG0, Tk) + RGAS * Tk * lnQ;
          THF[ti] = dG >= 0 ? 0 : 1 - DM.exp(dG / (RGAS * Tk));
        }
        x *= THF[ti]; if (!(x > 1e-15)) continue;
        for (q2 = 0; q2 < nri; q2++) A[R.ri[q2][0] * N + k] -= x * R.ri[q2][1];
        water -= x * R.wIn;
        for (q2 = 0; q2 < R.pi.length; q2++) { var ps = R.pi[q2]; if (ps[0] < 0) water += x * ps[1]; else A[ps[0] * N + k] += x * ps[1]; }
        T[k] -= x * R.dH / CAP; made += x;
      }
      CHEMOUT[ob + r] = made;
    }
    CHEMOUT[ob + REACTIONS.length] = water;
  }
  function transIndex(i) { if (i === 0) transportField(CUR_T); else transportField(CUR_A.subarray((i - 1) * N, i * N)); }
  // A phase's work split into units; thread t of nt does units u with u % nt == t
  function doShare(phase, t, nt) {
    if (phase === 1) { for (var c = t; c < NCHUNK; c += nt) chemChunk(c); }
    else if (phase === 3) { for (var c3 = t; c3 < NCHUNK; c3 += nt) convectCols(Math.floor(NX * c3 / NCHUNK), Math.floor(NX * (c3 + 1) / NCHUNK)); }
    else if (phase === 2) { for (var i = t; i < NS + 1; i += nt) transIndex(i); }
  }
  var PAR = null; // { ctrl: Int32Array, helpers: n }
  function runPhase(phase) {
    if (!PAR) { doShare(phase, 0, 1); return; }
    var ctrl = PAR.ctrl, nt = PAR.helpers + 1;
    ctrl[1] = phase; ctrl[3] = NSUB; ctrl[4] = CUR_STEP % 10 === 0 ? 1 : 0; Atomics.store(ctrl, 2, 0); Atomics.add(ctrl, 0, 1); Atomics.notify(ctrl, 0);
    doShare(phase, 0, nt);
    var d; while ((d = Atomics.load(ctrl, 2)) < PAR.helpers) Atomics.wait(ctrl, 2, d);
  }
  var SHARED = null; // shared buffers for A, T and the transport coefficients
  function makeShared() {
    function f64(n) { return new Float64Array(new SharedArrayBuffer(n * 8)); }
    var fbS = new Int32Array(new SharedArrayBuffer(NX * 4)); fbS.set(FB); FB = fbS;
    SHARED = { FB: fbS, A: f64(NS * N), T: f64(N), CS: f64(N), CL: f64(N), CR: f64(N), CU: f64(N), CD: f64(N), OUT: f64(NCHUNK * (REACTIONS.length + 1)), ctrl: new Int32Array(new SharedArrayBuffer(64)) };
    CS = SHARED.CS; CL = SHARED.CL; CR = SHARED.CR; CU = SHARED.CU; CD = SHARED.CD; CHEMOUT = SHARED.OUT;
    return SHARED;
  }
  function attachShared(sh, threadIndex, nt, ready) { // in a helper thread
    SHARED = sh; if (sh.FB) FB = sh.FB; CS = sh.CS; CL = sh.CL; CR = sh.CR; CU = sh.CU; CD = sh.CD; CHEMOUT = sh.OUT; CUR_A = sh.A; CUR_T = sh.T;
    var ctrl = sh.ctrl, g = Atomics.load(ctrl, 0);
    if (ready) ready();
    for (;;) {
      while (Atomics.load(ctrl, 0) === g) Atomics.wait(ctrl, 0, g); g = Atomics.load(ctrl, 0);   // wait again if woken with no new job, so a share is never done twice (Dec 26 2026)
      NSUB = ctrl[3]; CUR_STEP = ctrl[4] ? 0 : 1; doShare(ctrl[1], threadIndex, nt);
      Atomics.add(ctrl, 2, 1); Atomics.notify(ctrl, 2);
    }
  }
  var TMP = new Float64Array(N), TMPA = null;
  function transportField(F) {
    for (var n = 0; n < NSUB; n++) {
      for (var k = 0; k < N; k++) TMP[k] = CS[k] * F[k] + CL[k] * F[NBL[k]] + CR[k] * F[NBR[k]] + CU[k] * F[NBU[k]] + CD[k] * F[NBD[k]];
      F.set(TMP);
    }
  }
  function transportAll(A, skip) { // all species at once: neighbor lookups and coefficients shared
    if (!TMPA || TMPA.length !== A.length) TMPA = new Float64Array(A.length);
    for (var n = 0; n < NSUB; n++) {
      for (var k = 0; k < N; k++) {
        var cs = CS[k], cl = CL[k], cr = CR[k], cu = CU[k], cd = CD[k], l = NBL[k], r = NBR[k], u = NBU[k], d = NBD[k];
        for (var o = 0; o < A.length; o += N) TMPA[o + k] = skip[o / N] ? A[o + k] : cs * A[o + k] + cl * A[o + l] + cr * A[o + r] + cu * A[o + u] + cd * A[o + d];
      }
      A.set(TMPA);
    }
  }
  var SOLID = SPECIES.map(function (s) { return 0; });
  function advect(F, dt) { // conservative upwind flux form, periodic in x, walls top/bottom
    TMP.set(F);
    for (var j = 0; j < NY; j++) {
      for (var i = 0; i < NX; i++) {
        var k = j * NX + i, kl = j * NX + (i === 0 ? NX - 1 : i - 1);
        var u = UF[k], c = u * dt / DX;
        var fl = c > 0 ? c * F[kl] : c * F[k];   // amount moving rightwards across left face
        TMP[kl] -= fl; TMP[k] += fl;
      }
    }
    for (j = 1; j < NY; j++) {
      for (i = 0; i < NX; i++) {
        var kb = j * NX + i, ka = kb - NX;
        var v = VF[j * NX + i], cv = v * dt / DX;
        var fv = cv > 0 ? cv * F[ka] : cv * F[kb]; // amount moving downwards across the face
        TMP[ka] -= fv; TMP[kb] += fv;
      }
    }
    F.set(TMP);
  }
  function diffuse(F, dt) {
    var a = KDIFF * dt / (DX * DX);
    TMP.set(F);
    for (var j = 0; j < NY; j++) for (var i = 0; i < NX; i++) {
      var k = j * NX + i, kr = j * NX + (i === NX - 1 ? 0 : i + 1);
      var f = a * (F[k] - F[kr]); TMP[k] -= f; TMP[kr] += f;
      if (j < NY - 1) { var kd = k + NX, g = a * (F[k] - F[kd]); TMP[k] -= g; TMP[kd] += g; }
    }
    F.set(TMP);
  }
  // REAL LIFE: warm water is always treated as lighter than cold. Salt is ignored, and so is the fact that fresh water is heaviest at 4 C.
  // Convective adjustment: warmer (lighter) water below cooler water overturns and mixes.
  function convectCols(i0, i1) { // columns are independent, so they can be split across threads
    var T = CUR_T, A = CUR_A;
    for (var i = i0; i < i1; i++) for (var j = FB[i]; j > 0; j--) {
      var lo = j * NX + i, up = lo - NX, dT = T[lo] - T[up];
      if (dT > 0.002) {
        var m = Math.min(0.45, dT * 2);
        var d = (T[lo] - T[up]) * m * 0.5; T[lo] -= d; T[up] += d;
        for (var s = 0; s < NS; s++) {
          if (SPECIES[s].settle) continue;
          var o = s * N, e = (A[o + lo] - A[o + up]) * m * 0.5; A[o + lo] -= e; A[o + up] += e;
        }
      }
    }
  }

  // ---- Living mud: exchange with the water, burial, carbonate, and the same chemistry as the water, at pore-water volume ----
  var BUBG;   // [species, saturation mM at 1 atm] for the gases that form bubbles
  var NR = REACTIONS.length, THM = new Float64Array(NL * NX * NR), DLAY = POR.map(function (p) { return D_MUD * p * p; });
  function mudStep(S, A, T) {
    if (!BUBG) BUBG = [[IDX.CH4, 1.4], [IDX.H2, 0.8], [IDX.N2, 0.65], [IDX.CO2, 33]];
    var M = S.mud, area = DX * Z, i, l, s, o, NSX = NS * NX, bur = new Float64Array(NS);
    // 1. Dissolved substances diffuse between the bottom water and the top layer, and between layers
    for (s = 0; s < NS; s++) { if (SPECIES[s].settle) continue;
      for (i = 0; i < NX; i++) {
        var kb = s * N + FB[i] * NX + i, om = s * NX + i;
        var f = DLAY[0] * area * (A[kb] / VOL_L - M[om] / PORE[0]) / ((DX + LTH[0]) / 2) * DT * 1000;
        if (f > 0.25 * A[kb]) f = 0.25 * A[kb]; else if (-f > 0.25 * M[om]) f = -0.25 * M[om];
        A[kb] -= f; M[om] += f;
        for (l = 0; l < NL - 1; l++) { var o1 = l * NSX + om, o2 = o1 + NSX, Dh = 2 * DLAY[l] * DLAY[l + 1] / (DLAY[l] + DLAY[l + 1]);
          var g = Dh * area * (M[o1] / PORE[l] - M[o2] / PORE[l + 1]) / ((LTH[l] + LTH[l + 1]) / 2) * DT * 1000;
          if (g > 0.25 * M[o1]) g = 0.25 * M[o1]; else if (-g > 0.25 * M[o2]) g = -0.25 * M[o2];
          M[o1] -= g; M[o2] += g; }
      } }
    // 2. Burial: new mud settling on top pushes every layer down; the bottom slice becomes crust
    for (l = 0; l < NL; l++) { var b = W_BUR * DT / LTH[l];
      for (s = 0; s < NS; s++) for (i = 0; i < NX; i++) { o = l * NSX + s * NX + i; var m = M[o] * b; if (!(m > 0)) continue;
        M[o] -= m; if (l < NL - 1) M[o + NSX] += m; else bur[s] += m; } }
    for (s = 0; s < NS; s++) if (bur[s] > 0) acct(S.crust, S.crustC, s, bur[s]);
    // 3. Carbonate in the mud: rock neutralises acid, and CO2 / bicarbonate stay in balance with H+
    var hp = IDX.Hp, hb = IDX.HCO3, ic = IDX.CO2, KA = 4.47e-4;
    var dHw = 2 * SPECIES[hb].Hf - SPECIES[ic].Hf - WATER.Hf - SPECIES[hb].Hf + SPECIES[hp].Hf, dHb = SPECIES[hb].Hf - SPECIES[ic].Hf - WATER.Hf;
    for (l = 0; l < NL; l++) for (i = 0; i < NX; i++) {
      var V = PORE[l], kT = FB[i] * NX + i, oC = l * NSX + ic * NX + i, oB = l * NSX + hb * NX + i, oH = l * NSX + hp * NX + i;
      var w = M[oC] * WEATHER_K * DT; M[oC] -= w; S.water -= w; M[oB] += 2 * w; acct(S.crust, S.crustC, hb, -w); acct(S.crust, S.crustC, hp, w); T[kT] -= w * dHw / CAP;
      var nz = M[oH] * 3e-4 * DT; M[oH] -= nz; M[oB] += nz; acct(S.crust, S.crustC, hb, -nz); acct(S.crust, S.crustC, hp, nz);   // carbonate grains in the mud soak up acid (H+ + CO3 -> HCO3-)
      var hh = M[oH] / V, bb = M[oB] / V, cc = M[oC] / V, B2 = hh + bb + KA, C2 = hh * bb - KA * cc;
      var xi = (-B2 + Math.sqrt(B2 * B2 - 4 * C2)) / 2; if (xi > cc) xi = cc; if (-xi > hh) xi = -hh; if (-xi > bb) xi = -bb;
      var xa = xi * V; M[oH] += xa; M[oB] += xa; M[oC] -= xa; S.water -= xa; T[kT] -= xa * dHb / CAP;
    }
    // 4. Bubbles: when the dissolved gases in the mud would boil out at the local pressure, the excess rises straight to the air
    for (i = 0; i < NX; i++) { S.bub[i] *= 0.995;
      var depthW = (FB[i] + 1) * DX, zl = 0;
      for (l = 0; l < NL; l++) { zl += LTH[l] / 2; var Vb = PORE[l], ratio = 0, gi;
        for (gi = 0; gi < BUBG.length; gi++) ratio += M[l * NSX + BUBG[gi][0] * NX + i] / Vb / BUBG[gi][1];
        var Pb = 1 + (depthW + zl) / 10.3; zl += LTH[l] / 2;
        if (ratio > Pb) { var fx = 0.5 * (1 - Pb / ratio);
          for (gi = 0; gi < BUBG.length; gi++) { var ob2 = l * NSX + BUBG[gi][0] * NX + i, mb = M[ob2] * fx; if (!(mb > 0)) continue;
            M[ob2] -= mb; acct(S.atm, S.atmC, BUBG[gi][0], mb); S.bub[i] += mb;
            if (BUBG[gi][0] === IDX.CH4 && !S.firsts.bubbles && mb > 1e-4) { S.firsts.bubbles = 1; log(S, 'Methane bubbles: gas from rotting mud starts rising to the air.', 'first', (i + 0.5) * DX, depthW - 0.01); } } } } }
    // 5. Chemistry: the same reactions as in the water, at the pore water's volume (heat goes to the water above)
    var water = 0, refresh = S.step % 10 === 0;
    for (l = 0; l < NL; l++) { var V2 = PORE[l], base = l * NSX;
      for (i = 0; i < NX; i++) { var kT2 = FB[i] * NX + i, Tk = T[kT2];
        for (var r = 0; r < NR; r++) {
          var R = REACTIONS[r], rate = R.k * V2, lim = Infinity, q2, nri = R.ri.length;
          for (q2 = 0; q2 < nri; q2++) { var a2 = M[base + R.ri[q2][0] * NX + i]; rate *= a2 / V2; var L2 = a2 / R.ri[q2][1]; if (L2 < lim) lim = L2; }
          var x = rate * DT; if (x > lim * 0.5) x = lim * 0.5; var ti = (l * NX + i) * NR + r;
          if (!(x > 1e-15)) { if (refresh) THM[ti] = 0; continue; }
          if (refresh || THM[ti] === 0) { var lnQ = 0;
            for (q2 = 0; q2 < R.qt.length; q2++) { var mol = M[base + R.qt[q2][0] * NX + i] / (V2 * 1000); lnQ += R.qt[q2][1] * DM.log(mol > 1e-12 ? mol : 1e-12); }
            var dG = dGT(R.dH, R.dG0, Tk) + RGAS * Tk * lnQ; THM[ti] = dG >= 0 ? -1 : 1 - DM.exp(dG / (RGAS * Tk)); }
          var th = THM[ti]; if (th <= 0) continue; x *= th; if (!(x > 1e-15)) continue;
          for (q2 = 0; q2 < nri; q2++) M[base + R.ri[q2][0] * NX + i] -= x * R.ri[q2][1];
          water -= x * R.wIn;
          for (q2 = 0; q2 < R.pi.length; q2++) { var ps = R.pi[q2]; if (ps[0] < 0) water += x * ps[1]; else M[base + ps[0] * NX + i] += x * ps[1]; }
          T[kT2] -= x * R.dH / CAP;
        }
      } }
    S.water += water;
  }
  function step(S) {
    WX_ON = S.firsts && S.firsts.up32 ? 1 : 0; STORM_X = S.stormX || null;
    var A = S.A, T = S.T, t = S.t, i, j, k, s;
    CUR_A = A; CUR_T = T; CUR_STEP = S.step;
    if (S.step % 10 === 0) buildFlow(S);

    // Sunlight, absorbed with depth (Beer–Lambert); the rest warms the floor water.
    // Water itself dims the light, and so does everything in it: living cells (self-shading — a dense bloom darkens the water
    // below it), dead particles and minerals. About 3.6 per metre for each mM of carbon in cells or particles, as in real lakes.
    var sun = sunAt(t, S.seed), Pcol = sun * AREA, SHB = SHADE || (SHADE = new Float64Array(N)), ag0 = S.agents;
    SHB.fill(0);
    for (i = 0; i < ag0.length; i++) { var a0 = ag0[i]; SHB[patchOf(a0.x, a0.y)] += a0.B; }
    var iPOM = IDX.POM * N, iFeS = IDX.FeS * N, iRust = IDX.Fe2O3 * N;
    for (i = 0; i < NX; i++) {
      var I = sun, jb = FB[i];
      for (j = 0; j <= jb; j++) {
        k = j * NX + i;
        var xa = (ATTEN + 3.6 * (SHB[k] + A[iPOM + k]) / VOL_L + 5 * (A[iFeS + k] + A[iRust + k]) / VOL_L) * DX, att = xa < 0.5 ? 1 / (1 + xa * (1 + xa * (0.5 + xa * (0.16666666666666666 + xa * 0.041666666666666664)))) : DM.exp(-xa);   // exp(-x) by its series when small: fast and the same on every computer
        S.light[k] = I * Math.sqrt(att);
        var Iout = I * att, absorbed = (I - Iout) * AREA * DT;
        if (j === jb) absorbed += Iout * AREA * DT;
        T[k] += absorbed / CAP; I = Iout;
      }
    }
    S.ledger.sunIn += Pcol * NX * DT;

    // Surface heat loss (net long-wave + evaporation + contact with air)
    var Ta = airTemp(t, S.seed);
    for (i = 0; i < NX; i++) {
      var q = (25 * (T[i] - Ta) + 300) * AREA * DT;
      T[i] -= q / CAP; S.ledger.surfOut += q;
    }

    // Vent: geothermal heat + minerals from the crust, with occasional surges
    if (t >= S.nextSurgeCheck) {
      S.nextSurgeCheck = t + 6 * 3600;
      if (S.surge === 1 && S.rand() < 0.06) {
        S.surge = 3 + S.rand() * 6; S.surgeUntil = t + (2 + S.rand() * 10) * 3600;
        if (LAB.vent > 0) log(S, 'Vent surge: output up ' + S.surge.toFixed(1) + '× — a plume of hot, mineral-rich water.', 'event');
      }
    }
    if (S.surge !== 1 && t >= S.surgeUntil) { S.surge = 1; if (LAB.vent > 0) log(S, 'Vent surge ends.', 'event'); }
    var VN = ventsNow(S.seed, t, S.firsts.ventRand), nv = 4;
    for (var vi = 0; vi < VN.length; vi++) { var vs = VN[vi].s; if (vs <= 0) continue; var vmix = earthPlan(S.seed, S.firsts.ventRand).vents[VN[vi].i].mix;
      for (i = VN[vi].x0; i < VN[vi].x1; i++) {
        k = FB[i] * NX + i;
        var h = VENT_HEAT * vs * S.surge * DT / nv; T[k] += h / CAP; S.ledger.ventHeat += h;
        for (var id in VENT_FLUX) { s = IDX[id]; var amt = VENT_FLUX[id] * (vmix[id] || 1) * vs * S.surge * DT / nv; A[s * N + k] += amt; acct(S.crust, S.crustC, s, -amt); (S._vadd || (S._vadd = new Float64Array(NS)))[s] += amt; if (s === IDX.H2) srcOf(S)[3] += amt; }
      }
    }
    // Rivers: once land rises, weathered rock washes in at the left shore
    var Yr = t / YEAR, riv = Yr < 250 ? 0 : Math.min(1, (Yr - 250) / 200);
    if (S.firsts.ventRand >= 2) riv = Math.max(riv, 0.25);   // v3.3 worlds: rain on the young shore always washes a little weathered rock in, a quarter of a full river
    if (riv > 0) for (j = 0; j < 3; j++) { k = j * NX;
      for (var rid in RIVER) { s = IDX[rid]; var ra = RIVER[rid] * riv * DT / 3; A[s * N + k] += ra; acct(S.crust, S.crustC, s, -ra); } }
    if (S.step % 60 === 0) earthEvents(S);
    // Floor carbonate rock neutralizes acidity: H+ + CaCO3 -> Ca2+ + HCO3- (calcium stays in the rock budget)
    var hp = IDX.Hp, hb = IDX.HCO3;
    // Net: CO2 + H2O + CO3(rock) -> 2 HCO3-   (the crust's share is booked as -HCO3 +H+, i.e. -CO3)
    var ic = IDX.CO2, dHw = 2 * SPECIES[hb].Hf - SPECIES[ic].Hf - WATER.Hf - SPECIES[hb].Hf + SPECIES[hp].Hf;
    for (i = 0; i < NX; i++) {
      k = FB[i] * NX + i; var w = A[ic * N + k] * WEATHER_K * DT;
      A[ic * N + k] -= w; S.water -= w; A[hb * N + k] += 2 * w; acct(S.crust, S.crustC, hb, -w); acct(S.crust, S.crustC, hp, w);
      T[k] -= w * dHw / CAP;
    }

    // Exchange with the open sea (dissolved substances only): each patch relaxes toward seawater
    if (S.step % 10 === 0) {
      var fl = 10 * DT / (FLUSH_DAYS * DAY);
      for (s = 0; s < NS; s++) {
        if (SPECIES[s].settle) continue;
        var ref = (SEAWATER[SPECIES[s].id] || (SPECIES[s].id === 'Hp' ? 1e-5 : 0)) * VOL_L, o = s * N, net = 0;
        for (k = 0; k < N; k++) { if (TERR && !WET[k]) continue; var dq = (ref - A[o + k]) * fl; A[o + k] += dq; net += dq; }
        acct(S.ocean, S.oceanC, s, -net);
        if (net > 0) { if (s === IDX.H2) srcOf(S)[4] += net; else if (s === IDX.DOM) srcOf(S)[6] += net; }
      }
    }

    // Gas exchange with a finite atmosphere at the surface row (v3.2: storm wind and rain mix gases in up to 4x faster)
    var kBoost = WX_ON ? 1 + 3 * stormNow(S.seed, S.t) : 1;
    for (s = 0; s < NS; s++) {
      var sp = SPECIES[s]; if (!sp.henry) continue;
      var p = S.atm[s] / AIR_MMOL, csat = sp.henry * p * 1000; // mM
      for (i = 0; i < NX; i++) {
        var c = A[s * N + i] / VOL_L;
        var f = KGAS * kBoost * AREA * 1000 * (csat - c) * DT;       // mmol into the water
        if (f < 0 && -f > A[s * N + i] * 0.5) f = -A[s * N + i] * 0.5;
        if (f > 0 && f > S.atm[s] * 0.5) f = S.atm[s] * 0.5;
        A[s * N + i] += f; if (f > 0 && s === IDX.H2) srcOf(S)[4] += f; acct(S.atm, S.atmC, s, -f);   // the air is a big total: keep the rounding
      }
    }
    // v3.2 weather, step 2: lightning in a storm fixes nitrogen from the air into nitrate, and the rain washes it into the surface water.
    // With oxygen in the air: N2 + 2.5 O2 + H2O -> 2 NO3- + 2 H+. Before there is oxygen, the bolt splits water instead: N2 + 6 H2O -> 2 NO3- + 2 H+ + 5 H2.
    // The lightning's energy is counted coming in (ledger.boltIn), so the energy check still balances.
    if (WX_ON) { var stL = stormNow(S.seed, S.t);
      if (stL > 0.05) { var nN = BOLT_N * stL * stL * DT, half = nN / 2;
        if (S.atm[IDX.N2] > half * 100) { var HF = function (id) { return SPECIES[IDX[id]].Hf; }, dH, oxic = S.atm[IDX.O2] > 50 * 2.5 * half;
          acct(S.atm, S.atmC, IDX.N2, -half);
          if (oxic) { acct(S.atm, S.atmC, IDX.O2, -2.5 * half); S.water -= half; dH = 2 * HF('NO3') + 2 * HF('Hp') - (HF('N2') + 2.5 * HF('O2') + WATER.Hf); }
          else { S.water -= 6 * half; acct(S.atm, S.atmC, IDX.H2, 5 * half); dH = 2 * HF('NO3') + 2 * HF('Hp') + 5 * HF('H2') - (HF('N2') + 6 * WATER.Hf); }
          var per = nN / NX; for (i = 0; i < NX; i++) { A[IDX.NO3 * N + i] += per; A[IDX.Hp * N + i] += per; }
          S.ledger.boltIn = (S.ledger.boltIn || 0) + dH * half; S.boltN = (S.boltN || 0) + nN; } }
      else if (S.boltN > 1 || S.runP > 0.01) { log(S, 'After the storm: lightning turned ' + Math.round(S.boltN || 0) + ' mmol of nitrogen from the air into nitrate, and runoff from the banks washed in ' + (S.runP || 0).toFixed(2) + ' mmol of phosphate, ' + (S.runFe || 0).toFixed(1) + ' mmol of iron and some fine mud.', 'event'); S.boltN = 0; S.runP = 0; S.runFe = 0; }
      // v3.2 weather, step 3: storm rain washes phosphate, iron and fine rusty mud off the land into the water at both banks (from the crust's account,
      // so every atom is still counted), and fresh, cool rain dilutes and cools the top layer; what it pushes out overflows to the open water.
      if (stL > 0.05) { var w2 = stL * stL * DT, banks = S._banks;
        if (!banks) { banks = S._banks = []; var wet = []; for (i = 0; i < NX; i++) if (!TERR || WET[i]) wet.push(i); banks = S._banks = wet.slice(0, 6).concat(wet.slice(-6)); }
        var nb = banks.length, addP = RUN_P * w2, addFe = RUN_FE * w2, addMud = RUN_MUD * w2;
        acct(S.crust, S.crustC, IDX.PO4, -addP); acct(S.crust, S.crustC, IDX.Fe, -addFe); acct(S.crust, S.crustC, IDX.Fe2O3, -addMud);
        for (var bi = 0; bi < nb; bi++) { var kb = banks[bi]; A[IDX.PO4 * N + kb] += addP / nb; A[IDX.Fe * N + kb] += addFe / nb; A[IDX.Fe2O3 * N + kb] += addMud / nb; }
        S.runP = (S.runP || 0) + addP; S.runFe = (S.runFe || 0) + addFe;
        var r = RAIN_RATE * stL * DT / DX, Tr = Ta - 3;           // the fraction of the top layer replaced by rain this step, and the rain's temperature
        for (i = 0; i < NX; i++) { if (TERR && !WET[i]) continue;
          for (s = 0; s < NS; s++) { var sp2 = SPECIES[s]; if (sp2.henry || sp2.settle || s === IDX.Hp) continue; var out2 = A[s * N + i] * r; if (out2) { A[s * N + i] -= out2; acct(S.ocean, S.oceanC, s, out2); } }
          var dT2 = (Tr - T[i]) * r; T[i] += dT2; S.ledger.surfOut -= dT2 * CAP; } }
    }

    // Chemistry: mass-action rates, heat released/absorbed = -ΔH (run in fixed chunks, possibly in parallel)
    runPhase(1);
    var water = 0, madeR = new Float64Array(REACTIONS.length);
    for (var ch = 0; ch < NCHUNK; ch++) { var ob = ch * (REACTIONS.length + 1); for (var rr = 0; rr < REACTIONS.length; rr++) madeR[rr] += CHEMOUT[ob + rr]; water += CHEMOUT[ob + REACTIONS.length]; }
    S.water += water;
    for (var r = 0; r < REACTIONS.length; r++) {
      var R = REACTIONS[r];
      if (madeR[r] > 1e-6 && !S.firsts[R.name]) { S.firsts[R.name] = 1; log(S, 'First ' + R.name.toLowerCase() + '.', 'chem'); }
    }

    lifeStep(S);
    // v3.2: the last colony gone is a moment of its own (the hourly census that used to report it only runs while there is life)
    if (S.lifeSeeded && !S.agents.length) {
      if (!S.census || S.census.pop) S.census = { pop: 0, genotypes: 0, biomass: 0, funcs: new Array(NF).fill(0) };   // the counts go to zero too (the census only runs while there is life)
      if (!S.firsts.extinct) { S.firsts.extinct = 1; log(S, 'Life has gone extinct: the last colony has died. The water, the vents and the weather carry on.', 'first'); } }

    // Carbonate buffer: CO2 + H2O <=> H+ + HCO3-  (pKa 6.35), solved exactly each step
    var iC = IDX.CO2, iB = IDX.HCO3, KA = 4.47e-4, dHb = SPECIES[iB].Hf - SPECIES[iC].Hf - WATER.Hf;
    for (k = 0; k < N; k++) {
      var hh = A[hp * N + k] / VOL_L, bb = A[iB * N + k] / VOL_L, cc = A[iC * N + k] / VOL_L;
      var B2 = hh + bb + KA, C2 = hh * bb - KA * cc;
      var xi = (-B2 + Math.sqrt(B2 * B2 - 4 * C2)) / 2;          // mM, + means CO2 dissociates
      if (xi > cc) xi = cc; if (-xi > hh) xi = -hh; if (-xi > bb) xi = -bb;
      var xa = xi * VOL_L;
      A[hp * N + k] += xa; A[iB * N + k] += xa; A[iC * N + k] -= xa; S.water -= xa;
      T[k] -= xa * dHb / CAP;
    }

    // Settling of solids; what reaches the floor becomes sediment
    for (s = 0; s < NS; s++) {
      var ws = SPECIES[s].settle; if (!ws) continue;
      var fr = Math.min(0.9, ws * DT / DX), o = s * N;
      for (i = 0; i < NX; i++) {
        var bot = FB[i] * NX + i, m2 = A[o + bot] * fr; A[o + bot] -= m2; S.sed[s * NX + i] += m2;
        for (j = FB[i] - 1; j >= 0; j--) { k = j * NX + i; var mv = A[o + k] * fr; A[o + k] -= mv; A[o + k + NX] += mv; }
      }
    }

    // The floor: currents and burrowing stir settled matter back up (much more in storms); deeper layers are slowly buried
    // for good, and become part of the crust — taking their carbon, phosphorus and iron out of play.
    var resus = DT * 6e-7 * (S.storming ? 20 : 1), bury = 0;   // ~20 days to be stirred back up; burial now happens layer by layer in the mud
    for (s = 0; s < NS; s++) {
      if (!SPECIES[s].settle) continue;
      var bur = 0;
      for (i = 0; i < NX; i++) { var so = s * NX + i, sd = S.sed[so]; if (!(sd > 0)) continue;
        var up = sd * resus, dn = sd * bury; S.sed[so] = sd - up - dn; A[s * N + FB[i] * NX + i] += up; bur += dn; }
      if (bur > 0) acct(S.crust, S.crustC, s, bur);
    }

    mudStep(S, A, T);

    // Transport: currents (sub-stepped for stability), mixing, convection
    runPhase(2);
    runPhase(3);

    S.step++; S.t += DT;
    if (S.t % DAY === 0) {
      var d = S.t / DAY;
      if (d % YEAR_DAYS === 0) log(S, 'Year ' + (d / YEAR_DAYS) + ' complete.', 'info');
    }
  }

  // =====================================================================
  // ===== LIFE: DNA -> genes -> proteins -> functions -> cells ==========
  // =====================================================================
  // Each simulated cell is a clone colony ("super-individual") of identical microbes,
  // the standard way plankton models represent huge populations. Its biomass is real
  // matter taken from the water, and every reaction it runs uses real energies.

  // The standard genetic code (DNA codons -> amino acids; '*' = stop)
  var BASES = 'TCAG', AA_TABLE = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
  var CODON = {}, AA_CODONS = {};
  (function () {
    var n = 0;
    for (var a = 0; a < 4; a++) for (var b = 0; b < 4; b++) for (var c = 0; c < 4; c++) {
      var cod = BASES[a] + BASES[b] + BASES[c], aa = AA_TABLE[n++]; CODON[cod] = aa;
      (AA_CODONS[aa] = AA_CODONS[aa] || []).push(cod);
    }
  })();
  // Amino-acid families: swapping within a family keeps most of a protein's function
  var AA_CLASS = {};
  ['AVLIMFWC', 'STNQGY', 'KRH', 'DE', 'P'].forEach(function (g, i) { for (var q = 0; q < g.length; q++) AA_CLASS[g[q]] = i; });

  // REAL LIFE: the genetic code used here is the real, standard one, and genes are really read from start to stop. But only one strand is read,
  // and a gene needs an exact TATAAT in front of it. Real cells accept near misses, read both strands and use many other signals.
  // What proteins can do. A protein has a function when its sequence contains something
  // close to that function's active-site motif.
  var FUNCS = [
    { id: 'T_DOM', name: 'Organic-food pump', motif: 'WKDLSE', desc: 'pulls dissolved organics into the cell' },
    { id: 'T_NH3', name: 'Ammonia pump', motif: 'NHQGRL', desc: 'takes up nitrogen for building proteins' },
    { id: 'T_PO4', name: 'Phosphate pump', motif: 'PRKTSG', desc: 'takes up phosphorus for DNA and membranes' },
    { id: 'E_CHEMO', name: 'Hydrogen carbon-fixer', motif: 'HCGDEM', desc: 'CO₂ + hydrogen → sugar, with energy to spare' },
    { id: 'E_METH', name: 'Methane maker', motif: 'MCRFYG', desc: 'CO₂ + hydrogen → methane, for energy' },
    { id: 'E_FERM', name: 'Fermenter', motif: 'FDAKVL', desc: 'splits sugar into CO₂ + methane without oxygen' },
    { id: 'E_RESP', name: 'Oxygen breather', motif: 'CYWHEK', desc: 'burns sugar with oxygen — lots of energy' },
    { id: 'E_PHOTO', name: 'Water-splitting photosynthesis', motif: 'QYFWNP', desc: 'light + CO₂ + water → sugar + oxygen' },
    { id: 'PIG', name: 'Light-catching pigment', motif: 'LHWYRF', desc: 'absorbs sunlight; alone it powers a small light pump' },
    { id: 'FLAG', name: 'Swimming tail', motif: 'AKVEML', desc: 'a flagellum for swimming' },
    { id: 'ADH', name: 'Sticky surface', motif: 'TSNGYW', desc: 'sticks to the floor and forms mats' },
    { id: 'SENSE', name: 'Sensor', motif: 'RCKMDH', desc: 'steers swimming toward light or food' },
    { id: 'PRED', name: 'Engulfing', motif: 'DPWCIN', desc: 'swallows smaller cells' },
    { id: 'DIGEST', name: 'Scavenger enzyme', motif: 'EGLVKH', desc: 'digests dead organic particles' },
    { id: 'MEMB', name: 'Tough membrane', motif: 'IVLAFG', desc: 'protects against being eaten' },
    { id: 'OXPROT', name: 'Oxygen shield', motif: 'KCSPHE', desc: 'protects against oxygen poisoning' },
    { id: 'REPAIR', name: 'DNA repair', motif: 'GMRNDT', desc: 'fewer copying mistakes' },
    { id: 'SW_LIGHT', name: 'Light switch', motif: 'YKRWDQ', desc: 'turns certain genes on or off with sunlight', sw: 'light' },
    { id: 'SW_FOOD', name: 'Food switch', motif: 'HNMEYK', desc: 'turns certain genes on or off with food nearby', sw: 'food' },
    { id: 'SW_O2', name: 'Oxygen switch', motif: 'WPDKTR', desc: 'turns certain genes on or off with oxygen', sw: 'o2' },
    { id: 'SW_HUNGER', name: 'Hunger switch', motif: 'QDFRHG', desc: 'turns certain genes on or off when energy runs low', sw: 'hunger' },
    { id: 'SW_SIGNAL', name: 'Signal receiver', motif: 'MKYNPE', desc: 'turns certain genes on or off when neighbors signal', sw: 'signal' },
    { id: 'SIG_MAKE', name: 'Signal maker', motif: 'TWEHNR', desc: 'releases signal molecules into the water' },
    { id: 'CONJ', name: 'Gene-swapping pilus', motif: 'NFKPWS', desc: 'trades pieces of DNA with neighbors' },
    { id: 'GLUE', name: 'Cell glue', motif: 'CDKHWY', desc: 'daughter cells stay stuck together' },
    { id: 'ENZ', name: 'Enzyme', motif: 'HGEDRK', desc: 'runs a reaction chosen by its binding pockets', enz: true },
    { id: 'COMP', name: 'DNA uptake', motif: 'RWQPYG', desc: 'picks up loose DNA left by dead cells and splices it in' },
    { id: 'SW_EDGE', name: 'Position switch', motif: 'GTHKPW', desc: 'turns certain genes on or off depending on whether the cell is on the outside or inside of its body', sw: 'edge' },
    { id: 'NEUR', name: 'Neuron', motif: 'DWHKCR', desc: 'links what the organism senses to what it does', neu: true },
    { id: 'LUX', name: 'Light maker (luciferase)', motif: 'YFKGWD', desc: 'burns stored organics with oxygen to give off light' },
    { id: 'HOST', name: 'Partner keeper', motif: 'QHWRPF', desc: 'can keep a swallowed cell alive inside as a permanent partner' },
    { id: 'SW_FRONT', name: 'Head switch', motif: 'EKWNMY', desc: 'turns certain genes on or off in the cells at the front of a body', sw: 'front' },
    { id: 'SW_BACK', name: 'Tail switch', motif: 'RCYDHW', desc: 'turns certain genes on or off in the cells at the back of a body', sw: 'back' },
    { id: 'ELONG', name: 'Axis growth', motif: 'PWMHKE', desc: 'daughter cells are added in a line, so the body grows long instead of round' },
    { id: 'BODY', name: 'Body size regulator', motif: 'WKRYEH', desc: 'keeps cells dividing inside a body before it reproduces: each step up doubles the body' },
    { id: 'WALL', name: 'Cell wall', motif: 'GWYCTN', desc: 'a stiff wall: harder to eat, slower to swim, and anchored bodies can stand upright' },
    { id: 'FIX', name: 'Nitrogen fixer (nitrogenase)', motif: 'VNFCMK', desc: 'turns nitrogen gas into ammonia: very costly in energy, and spoiled by oxygen' },
    { id: 'CRISPR', name: 'Virus memory (CRISPR)', motif: 'KRGDWS', desc: 'keeps snippets of viruses that attacked it, and cuts up those viruses next time' },
    { id: 'SW_NERVE', name: 'Nerve switch', motif: 'NQWDKE', desc: 'turns certain genes on or off when its neurons release transmitter, so the nervous system can switch on any protein', sw: 'nerve' },
    { id: 'REST', name: 'Resting switch (hibernation factor)', motif: 'KHRWGK', desc: 'a few cells of a starving colony shut down and wait for better times' }
  ];
  var NF = FUNCS.length, FI = {};
  FUNCS.forEach(function (f, i) { FI[f.id] = i; });

  function translate(seq, start) { // from an ATG to the next stop codon
    var p = '';
    for (var i = start; i + 3 <= seq.length; i += 3) { var aa = CODON[seq.substr(i, 3)]; if (aa === '*') return { p: p, end: i + 3 }; p += aa; }
    return { p: p, end: seq.length };
  }
  function motifBest(prot, motif) {
    var best = 0, at = -1, m = motif.length;
    for (var i = 0; i + m <= prot.length; i++) {
      var sc = 0;
      for (var j = 0; j < m; j++) { var a = prot[i + j], b = motif[j]; sc += a === b ? 1 : (AA_CLASS[a] === AA_CLASS[b] ? 0.4 : 0); }
      if (sc > best) { best = sc; at = i; }
    }
    var s = best / m; return [s <= 0.55 ? 0 : (function (q) { return q * Math.sqrt(q); })((s - 0.55) / 0.45), at];
  }
  function motifActivity(prot, motif) {
    var best = 0, m = motif.length;
    for (var i = 0; i + m <= prot.length; i++) {
      var sc = 0;
      for (var j = 0; j < m; j++) { var a = prot[i + j], b = motif[j]; sc += a === b ? 1 : (AA_CLASS[a] === AA_CLASS[b] ? 0.4 : 0); }
      if (sc > best) best = sc;
    }
    var s = best / m; return s <= 0.55 ? 0 : (function (q) { return q * Math.sqrt(q); })((s - 0.55) / 0.45);
  }
  var RXLIB = [[[["O2",2],["NH3",1]],[["NO3",1]],1,1,"ammonia burning","nitrification"],[[["NO3",4],["DOM",5]],[["N2",2],["CO2",5]],7,-4,"nitrate breathing with organics","denitrification"],[[["NO3",2],["H2",5]],[["N2",1]],6,-2,"nitrate breathing with hydrogen","denitrification"],[[["NO3",1],["H2",4]],[["NH3",1]],3,-1,"nitrate to ammonia with hydrogen","DNRA"],[[["O2",3],["CH4",2]],[["CO2",1],["DOM",1]],3,0,null,null],[[["O2",2],["CH4",1]],[["CO2",1]],2,0,"methane burning","methanotrophy"],[[["O2",2],["FeS",1]],[["Fe",1],["SO4",1]],0,0,null,null],[[["O2",2],["H2S",1]],[["SO4",1]],0,2,"sulfide burning","sulfide oxidation"],[[["O2",1],["DOM",3]],[["CO2",2],["CH4",1]],1,0,null,null],[[["O2",1],["DOM",1]],[["CO2",1]],1,0,"oxygen breathing","aerobic respiration"],[[["O2",1],["CH4",1]],[["DOM",1]],1,0,null,null],[[["O2",1],["DOM",2]],[["CO2",2],["H2",2]],0,0,null,null],[[["O2",1],["CH4",1]],[["CO2",1],["H2",2]],0,0,null,null],[[["O2",1],["CH4",2]],[["H2",2],["DOM",2]],0,0,null,null],[[["H2",4],["SO4",1]],[["H2S",1]],4,-2,"sulfate breathing with hydrogen","sulfate reduction"],[[["O2",1],["FeS",4]],[["H2S",4],["Fe2O3",2]],-4,0,null,null],[[["O2",1],["Fe",4]],[["Fe2O3",2]],-4,8,"iron rusting for energy","iron oxidation"],[[["O2",1],["H2S",1]],[["H2",2],["SO4",1]],-2,2,null,null],[[["Fe2O3",2],["DOM",1]],[["CO2",1],["Fe",4]],5,-8,"rust breathing with organics","iron reduction"],[[["CO2",1],["H2",4]],[["CH4",1]],2,0,"methane making","methanogenesis"],[[["CH4",1],["Fe2O3",2]],[["Fe",4],["DOM",1]],5,-8,null,null],[[["H2",1],["Fe2O3",1]],[["Fe",2]],3,-4,"rust breathing with hydrogen","iron reduction"],[[["SO4",1],["DOM",2]],[["CO2",2],["H2S",1]],2,-2,"sulfate breathing with organics","sulfate reduction"],[[["H2",2],["DOM",3]],[["CO2",1],["CH4",2]],1,0,null,null],[[["CH4",1],["SO4",1]],[["CO2",1],["H2S",1]],2,-2,"methane eating without oxygen","anaerobic methane oxidation"],[[["H2",2],["DOM",1]],[["CH4",1]],1,0,null,null],[[["CH4",2],["SO4",1]],[["H2S",1],["DOM",2]],2,-2,null,null],[[["CO2",1],["H2",2]],[["DOM",1]],1,0,"hydrogen carbon-fixing","acetogenesis"],[[["DOM",2]],[["CO2",1],["CH4",1]],0,0,"organics splitting","acetate fermentation"],[[["FeS",1]],[["H2S",1],["Fe",1]],0,-2,null,null],[[["H2S",1],["Fe",1]],[["FeS",1]],0,2,null,null],[[["CO2",1],["CH4",1]],[["DOM",2]],0,0,null,null],[[["DOM",1]],[["CO2",1],["H2",2]],-1,0,null,null],[[["H2S",1],["DOM",2]],[["CH4",2],["SO4",1]],-2,2,null,null],[[["CH4",1]],[["H2",2],["DOM",1]],-1,0,null,null],[[["CO2",1],["H2S",1]],[["CH4",1],["SO4",1]],-2,2,null,null],[[["CO2",1],["CH4",2]],[["H2",2],["DOM",3]],-1,0,null,null],[[["CO2",2],["H2S",1]],[["SO4",1],["DOM",2]],-2,2,"sulfur photosynthesis","anoxygenic photosynthesis"],[[["Fe",2]],[["H2",1],["Fe2O3",1]],-3,4,null,null],[[["Fe",4],["DOM",1]],[["CH4",1],["Fe2O3",2]],-5,8,null,null],[[["CH4",1]],[["CO2",1],["H2",4]],-2,0,null,null],[[["CO2",1],["Fe",4]],[["Fe2O3",2],["DOM",1]],-5,8,null,null],[[["H2",2],["SO4",1]],[["O2",1],["H2S",1]],2,-2,null,null],[[["Fe2O3",2]],[["O2",1],["Fe",4]],4,-8,null,null],[[["H2S",4],["Fe2O3",2]],[["O2",1],["FeS",4]],4,0,null,null],[[["H2S",1]],[["H2",4],["SO4",1]],-4,2,null,null],[[["H2",2],["DOM",2]],[["O2",1],["CH4",2]],0,0,null,null],[[["CO2",1],["H2",2]],[["O2",1],["CH4",1]],0,0,null,null],[[["CO2",2],["H2",2]],[["O2",1],["DOM",2]],0,0,null,null],[[["DOM",1]],[["O2",1],["CH4",1]],-1,0,null,null],[[["CO2",1]],[["O2",1],["DOM",1]],-1,0,"oxygenic photosynthesis","water-splitting photosynthesis"],[[["CO2",2],["CH4",1]],[["O2",1],["DOM",3]],-1,0,null,null],[[["SO4",1]],[["O2",2],["H2S",1]],0,-2,null,null],[[["Fe",1],["SO4",1]],[["O2",2],["FeS",1]],0,0,null,null],[[["CO2",1]],[["O2",2],["CH4",1]],-2,0,null,null],[[["CO2",1],["DOM",1]],[["O2",3],["CH4",2]],-3,0,null,null]];
  // REAL LIFE: this list holds every reaction that balances, not only those known from nature. So a cell here can invent a way of living that
  // no known microbe uses. Each still has to release energy, or be driven by light, to be of any use.
  // RXLIB rows: [substrates [[id,n]...], products [[id,n]...], water made (+) or used (-), H+ made (+) or used (-), name, textbook name]
  // Generated by enumerating every element- and charge-balanced reaction among the metabolites below.
  var RXNOUN = { 'hydrogen carbon-fixing': 'hydrogen carbon-fixer', 'methane making': 'methane maker', 'sulfate breathing with hydrogen': 'sulfate breather',
    'sulfate breathing with organics': 'sulfate breather', 'methane eating without oxygen': 'anaerobic methane eater', 'methane burning': 'methane burner',
    'iron rusting for energy': 'iron rusting microbe', 'rust breathing with hydrogen': 'rust breather', 'rust breathing with organics': 'rust breather', 'sulfide burning': 'sulfide burner',
    'oxygen breathing': 'oxygen breather', 'organics splitting': 'organics splitter', 'sulfur photosynthesis': 'sulfur photosynthesizer', 'oxygenic photosynthesis': 'photosynthesizer',
    'ammonia burning': 'ammonia burner', 'nitrate breathing with organics': 'nitrate breather', 'nitrate breathing with hydrogen': 'nitrate breather', 'nitrate to ammonia with hydrogen': 'nitrate reducer' };
  // Each metabolite has a 3-amino-acid "shape" an enzyme pocket must resemble to hold it.
  var POCKET = { CO2: 'RDS', O2: 'WFY', H2: 'GAG', CH4: 'LVI', H2S: 'CMC', NH3: 'NQK', Fe: 'HEH', SO4: 'RKR', FeS: 'CHE', Fe2O3: 'EDE', DOM: 'STN', N2: 'MPM', NO3: 'KYK' };
  var POCKET_IDS = Object.keys(POCKET);

  // ---- v3 physical proteins (Tier 1). A protein's abilities come from physics-style properties of its amino acids, not a menu:
  // a stretch of water-repelling amino acids spans the membrane; any 4-amino-acid site binds whichever substance its properties
  // fit (water-repelling with water-repelling, opposite charges, a cavity that matches the molecule's size, ring stacking,
  // hydrogen bonding). A membrane protein that binds a substance moves it into the cell; a soluble protein that binds every
  // substance of an energy-releasing reaction speeds that reaction; a site that holds light (ring-rich, water-repelling) is a pigment.
  // REAL LIFE: a real binding site is built by amino acids from distant parts of a folded protein. Here it is 4 in a row, because working out
  // how a protein folds would be far too slow to do for thousands of mutants. The properties are real; the way they are combined is a
  // simplification.
  var PHYS = true, LEAK = 2e-6, V31 = true;   // v3.1: freer neuron wiring, learning, directional light
  // per amino acid: [water-repelling 0..1 (Kyte-Doolittle), charge, side-chain size 0..1, ring (aromatic), hydrogen-bonding]
  var AAP = { A: [0.70, 0, 0.20, 0, 0], R: [0, 1, 0.80, 0, 1], N: [0.11, 0, 0.40, 0, 1], D: [0.11, -1, 0.35, 0, 1], C: [0.78, 0, 0.30, 0, 0.6],
    Q: [0.11, 0, 0.55, 0, 1], E: [0.11, -1, 0.50, 0, 1], G: [0.46, 0, 0, 0, 0], H: [0.14, 0.3, 0.60, 0.5, 1], I: [1, 0, 0.70, 0, 0],
    L: [0.92, 0, 0.70, 0, 0], K: [0.07, 1, 0.70, 0, 1], M: [0.71, 0, 0.65, 0, 0], F: [0.81, 0, 0.80, 1, 0], P: [0.32, 0, 0.35, 0, 0],
    S: [0.41, 0, 0.20, 0, 1], T: [0.42, 0, 0.40, 0, 1], W: [0.40, 0, 1, 1, 0.4], Y: [0.36, 0, 0.85, 1, 1], V: [0.97, 0, 0.50, 0, 0] };
  var KD = { A: 1.8, R: -4.5, N: -3.5, D: -3.5, C: 2.5, Q: -3.5, E: -3.5, G: -0.4, H: -3.2, I: 4.5, L: 3.8, K: -3.9, M: 1.9, F: 2.8, P: -1.6, S: -0.8, T: -0.7, W: -0.9, Y: -1.3, V: 4.2 };
  // per substance: a 4-amino-acid site that holds it well, modeled on real binding sites (hydrogenase and iron-sulfur cysteines,
  // the greasy pocket of methane enzymes, the P-loop that holds phosphate, the tryptophan/aspartate of ammonium channels, the
  // aspartate/glutamate/histidine of iron sites, the ring-stacked pocket of a pigment). A site binds a substance as well as its
  // physical properties [water-repelling, charge, size, rings, hydrogen bonds] resemble this ideal site's.
  var SMOTIF = { H2: 'CGVC', O2: 'HFMH', N2: 'MHCV', CH4: 'LVIL', CO2: 'KRTS', H2S: 'CSSC', NH3: 'DWYN', DOM: 'NSWT', PO4: 'GKST',
    SO4: 'RSTN', NO3: 'RNHY', Fe: 'HEDH', FeS: 'CPCK', Fe2O3: 'HWHN', LIGHT: 'FWYF',
    // molecules a cell senses rather than eats: the sugar coat on cell surfaces (what adhesins and contact sensors grip), the
    // signal molecule neighbors release, two internal gradient molecules that mark head and tail of a body (like bicoid and nanos)
    GLYCAN: 'YQHW', SIGM: 'PMWE', MA: 'KFPQ', MB: 'EGMY',
    NT: 'MWNQ' };   // a transmitter released inside the cell when its neurons fire
  var SPROF = {};
  // how close a site must come to hold each substance: set so that in a random 60-amino-acid protein each substance has a small
  // chance of finding a site (about 1 in 30; 1 in 60 for the hard-to-hold gases and light), so new abilities are rare but reachable
  var BRAD = { H2: 0.068, O2: 0.22, N2: 0.063, CH4: 0.02, CO2: 0.031, H2S: 0.097, NH3: 0.173, DOM: 0.09, PO4: 0.031, SO4: 0.013, NO3: 0.119, Fe: 0.251, FeS: 0.051, Fe2O3: 0.239, LIGHT: 0.333, GLYCAN: 0.237, SIGM: 0.14, MA: 0.053, MB: 0.038, NT: 0.067 };
  var BIND_IDS = Object.keys(SMOTIF), SITE = 4, BIND_W = [1, 1.2, 1, 1.4, 0.8];
  function siteProfile(p, i) { var h = 0, q = 0, v = 0, ar = 0, po = 0;
    for (var j = 0; j < SITE; j++) { var x = AAP[p[i + j]] || AAP.G; h += x[0]; q += x[1]; v += x[2]; ar += x[3]; po += x[4]; }
    q = Math.max(-1, Math.min(1, q / 2)); return [h / SITE, q, v / SITE, ar / SITE, po / SITE]; }
  for (var smk in SMOTIF) SPROF[smk] = siteProfile(SMOTIF[smk], 0);
  function siteDist(sp, t) { var d = 0; for (var c = 0; c < 5; c++) d += BIND_W[c] * (sp[c] - t[c]) * (sp[c] - t[c]); return Math.sqrt(d); }
  function bindAct(d, id) { var r = BRAD[id]; return d >= r ? 0 : 1 - d / r; }
  // a membrane-spanning helix: about 15 amino acids whose average water-repelling score (Kyte-Doolittle) is high enough to sit in oil
  function tmScore(p) { var best = -9, W = 15, m = 0, i; if (p.length < W) return 0;
    for (i = 0; i < W; i++) m += KD[p[i]] || 0; best = m;
    for (i = W; i < p.length; i++) { m += (KD[p[i]] || 0) - (KD[p[i - W]] || 0); if (m > best) best = m; }
    return Math.max(0, Math.min(1, (best / W - 1.6) / 1.0)); }
  // the best binding of this protein to each substance (and to light), and where on the protein that site is
  function physBind(p) { var n = Math.max(0, p.length - SITE + 1), D = new Array(BIND_IDS.length), best = {}, b, i;
    for (b = 0; b < BIND_IDS.length; b++) { D[b] = new Float64Array(n); best[BIND_IDS[b]] = 0; }
    for (i = 0; i < n; i++) { var sp = siteProfile(p, i);
      for (b = 0; b < BIND_IDS.length; b++) { var a = bindAct(siteDist(sp, SPROF[BIND_IDS[b]]), BIND_IDS[b]); D[b][i] = a; if (a > best[BIND_IDS[b]]) best[BIND_IDS[b]] = a; } }
    return { act: D, best: best, n: n }; }
  var PHYS_FUNCS = ['E_CHEMO', 'E_METH', 'E_FERM', 'E_RESP', 'E_PHOTO', 'FIX', 'T_DOM', 'T_NH3', 'T_PO4', 'PIG', 'ENZ',
    'SW_LIGHT', 'SW_FOOD', 'SW_O2', 'SW_HUNGER', 'SW_SIGNAL', 'SW_EDGE', 'SW_FRONT', 'SW_BACK', 'SENSE', 'FLAG', 'ADH', 'GLUE', 'WALL', 'MEMB', 'DIGEST', 'PRED', 'OXPROT',
    'LUX', 'SIG_MAKE', 'REPAIR', 'COMP', 'CONJ', 'HOST', 'ELONG', 'BODY', 'CRISPR', 'NEUR', 'SW_NERVE', 'REST'];
  // what a gene switch can sense, by the molecule its sensing site holds
  var SW_INPUT = [['LIGHT', 'light', 'SW_LIGHT'], ['DOM', 'food', 'SW_FOOD'], ['O2', 'o2', 'SW_O2'], ['PO4', 'hunger', 'SW_HUNGER'],   // hunger: the phosphates of ATP, as in AMP-sensing kinases
    ['SIGM', 'signal', 'SW_SIGNAL'], ['GLYCAN', 'edge', 'SW_EDGE'], ['MA', 'front', 'SW_FRONT'], ['MB', 'back', 'SW_BACK'], ['NT', 'nerve', 'SW_NERVE']];
  // A DNA-binding helix: 7 amino acids carrying at least four lysines/arginines and a strong net positive charge (DNA is negative),
  // like the recognition helix of real repressors. Returns [strength 0..1, index after the helix].
  function dnaHelix(p) { var best = 0, at = -1;
    for (var i = 0; i + 7 <= p.length; i++) { var kr = 0, q = 0; for (var j = 0; j < 7; j++) { var c = p[i + j]; if (c === 'K' || c === 'R') kr++; q += AAP[c] ? AAP[c][1] : 0; }
      var sc = kr >= 4 ? Math.min(1, (q - 2.5) / 2) : 0; if (sc > best) { best = sc; at = i + 7; } }
    return [best, at]; }
  function rnaClamp(p) { var hs = [], strong = false;   // two helices of 7: each with 3+ lysines/arginines and a net positive charge, one of them with 4+
    for (var i = 0; i + 7 <= p.length; i++) { var kr = 0, q = 0; for (var j = 0; j < 7; j++) { var c = p[i + j]; if (c === 'K' || c === 'R') kr++; q += AAP[c] ? AAP[c][1] : 0; }
      if (kr >= 3 && q >= 2.5) { if ((i > 0 && 'HCDE'.indexOf(p[i - 1]) >= 0) || (i + 7 < p.length && 'HCDE'.indexOf(p[i + 7]) >= 0)) continue; hs.push(q); if (kr >= 4) strong = true; i += 6; } }
    if (hs.length < 2 || !strong) return 0; hs.sort(function (a, b) { return b - a; });
    return Math.min(1.5, 0.4 + 0.5 * (hs[0] + hs[1] - 5)); }
  // A coiled coil: a run of heptads whose 1st and 4th places are water-repelling, so two helices wind together into a long rigid rod —
  // the shaft of motor proteins and filaments. Returns the longest run in heptads.
  function coilRun(p) { var best = 0, HY = 'ILVMF', PO = 'DEKRQNSTH';   // ... and whose outer places are water-loving (an amphipathic helix)
    for (var f = 0; f < 7; f++) { var run = 0; for (var i = f; i + 7 <= p.length; i += 7) {
      var out = (PO.indexOf(p[i + 1]) >= 0) + (PO.indexOf(p[i + 2]) >= 0) + (PO.indexOf(p[i + 5]) >= 0);
      if (HY.indexOf(p[i]) >= 0 && HY.indexOf(p[i + 3]) >= 0 && out >= 2) { run++; if (run > best) best = run; } else run = 0; } }
    return best; }
  // A collagen-like G-x-y repeat: glycine every third place lets strands pack tightly and cross-link into a stiff mesh.
  function glyRun(p) { var best = 0; for (var f = 0; f < 3; f++) { var run = 0; for (var i = f; i < p.length; i += 3) { if (p[i] === 'G') { run++; if (run > best) best = run; } else run = 0; } } return best; }
  function tmCount(p) { var W = 15, n = 0, i = 0; if (p.length < W) return 0;
    while (i + W <= p.length) { var m = 0; for (var j = 0; j < W; j++) m += KD[p[i + j]] || 0; if (m / W >= 1.6) { n++; i += W + 3; } else i++; } return n; }
  function tmEndOf(p) { var W = 15, best = -99, at = -1; for (var i = 0; i + W <= p.length; i++) { var m = 0; for (var j = 0; j < W; j++) m += KD[p[i + j]] || 0; if (m > best) { best = m; at = i + W; } } return at; }
  var RXP = [], RXKEY = {};
  function rxText(R) {
    function side(list, w, h, prod) { var t = list.map(function (x) { return (x[1] > 1 ? x[1] + ' ' : '') + x[0].replace('NO3', 'NO₃⁻').replace('N2', 'N₂').replace('DOM', 'organics').replace('Fe2O3', 'rust').replace('Fe', 'Fe²⁺').replace('SO4', 'SO₄').replace('CO2', 'CO₂').replace('O2', 'O₂').replace('H2S', 'H₂S').replace('H2', 'H₂').replace('CH4', 'CH₄').replace('NH3', 'NH₃'); });
      if (prod ? w > 0 : w < 0) t.push((Math.abs(w) > 1 ? Math.abs(w) + ' ' : '') + 'H₂O'); if (prod ? h > 0 : h < 0) t.push((Math.abs(h) > 1 ? Math.abs(h) + ' ' : '') + 'H⁺'); return t.join(' + '); }
    return side(R.s, R.w, R.h, false) + ' → ' + side(R.p, R.w, R.h, true);
  }
  RXLIB.forEach(function (row, idx) {
    var R = { s: row[0], p: row[1], w: row[2], h: row[3], name: row[4], textbook: row[5] }, dH = R.w * WATER.Hf, dG = R.w * WATER.Gf;
    R.s.forEach(function (x) { dH -= x[1] * SPECIES[IDX[x[0]]].Hf; dG -= x[1] * SPECIES[IDX[x[0]]].Gf; });
    R.p.forEach(function (x) { dH += x[1] * SPECIES[IDX[x[0]]].Hf; dG += x[1] * SPECIES[IDX[x[0]]].Gf; });
    R.dH = dH; R.dG0 = dG; R.text = rxText(R); R.noun = R.name ? RXNOUN[R.name] : null;
    R.si = R.s.map(function (x) { return [x[0] === 'DOM' ? -1 : IDX[x[0]], x[1], !!SPECIES[IDX[x[0]]].settle]; });
    R.pi = R.p.map(function (x) { return [x[0] === 'DOM' ? -1 : IDX[x[0]], x[1], !!SPECIES[IDX[x[0]]].settle]; });
    RXP.push(R);
    RXKEY[R.s.map(function (x) { return x[0]; }).sort().join('+') + '>' + R.p.map(function (x) { return x[0]; }).sort().join('+')] = idx;
  });
  // An enzyme speeds its reaction both ways: the same site holds the same substances. Which way it runs is set by thermodynamics.
  RXP.forEach(function (R) { var kk = R.p.map(function (x) { return x[0]; }).sort().join('+') + '>' + R.s.map(function (x) { return x[0]; }).sort().join('+'); R.rev = RXKEY[kk] !== undefined ? RXKEY[kk] : -1; });
  // ---- Neurons: the 8 amino acids after the motif are 4 inputs (sense, weight), the next 4 are 2 outputs (action, weight) ----
  var AAS = 'ACDEFGHIKLMNPQRSTVWY';
  var SENSES = ['always on', 'light', 'food', 'oxygen', 'hunger', 'signal', 'prey nearby', 'threat nearby', 'kin nearby', 'depth', 'outer cell',
    'food ahead', 'light ahead', 'touch', 'signal 2', 'signal 3', 'signal ahead', 'body size', 'oxygen ahead', 'flicker',
    // v3: any dissolved substance a neuron's binding site holds can be smelled (how much is here; with a sensor, which way it gets stronger)
    'smell hydrogen', 'smell CO₂', 'smell methane', 'smell hydrogen sulfide', 'smell ammonia', 'smell sulfate', 'smell nitrate', 'smell iron', 'smell nitrogen gas',
    // v3.1: light from four directions (sun, glow, and the shadows of nearby colonies); how well each is seen depends on where pigment sits
    'see front', 'see left', 'see right', 'see back'];
  var ACTIONS = ['swim', 'chase food', 'chase light', 'flee', 'attack', 'send signal', 'hold on', 'mate', 'turn left', 'turn right', 'send signal 2', 'send signal 3', 'glow',
    'release transmitter'];   // v3: transmitter switches on whatever genes carry a nerve switch — behavior beyond this list
  var SMELL = [['H2', 20], ['CO2', 21], ['CH4', 22], ['H2S', 23], ['NH3', 24], ['SO4', 25], ['NO3', 26], ['Fe', 27], ['N2', 28]];
  var NSENS = SENSES.length, NACT = ACTIONS.length;
  // senses that a binding site can provide: [molecule, sense when the protein is inside the cell, sense when it sits in the membrane]
  var CHEM_SENSE = [['LIGHT', 1, 12], ['DOM', 2, 11], ['O2', 3, 18], ['PO4', 4, 4], ['SIGM', 5, 16], ['GLYCAN', 13, 13],
    ['H2', 20, 20], ['CO2', 21, 21], ['CH4', 22, 22], ['H2S', 23, 23], ['NH3', 24, 24], ['SO4', 25, 25], ['NO3', 26, 26], ['Fe', 27, 27], ['N2', 28, 28]];
  function aaWeight(c) { var i = AAS.indexOf(c); return (c === 'G' || c === 'P' || i < 0) ? 0 : Math.round((i - 9.5) / 4.75 * 10) / 10; }
  function neuronWiring(prot, at) {
    if (PHYS && V31) return neuronWiring31(prot, at);
    var p = at + 6, ins = [], outs = [];
    var tmN = PHYS ? tmScore(prot) > 0 : false;
    for (var q = 0; q < 4 && p + 1 < prot.length; q++, p += 2) { var w = aaWeight(prot[p + 1]); if (!w) continue;
      var sn = AAS.indexOf(prot[p]) % NSENS;
      if (PHYS && p + SITE <= prot.length) {   // v3: if this input's stretch is a binding site, it senses what it holds (a receptor in the membrane reads the gradient: "ahead")
        var sp = siteProfile(prot, p), bestA = 0, bestS = -1;
        for (var c = 0; c < CHEM_SENSE.length; c++) { var cs = CHEM_SENSE[c], av = bindAct(siteDist(sp, SPROF[cs[0]]), cs[0]); if (av > bestA) { bestA = av; bestS = tmN ? cs[2] : cs[1]; } }
        if (bestS >= 0) sn = bestS; }
      ins.push([sn, w]); }
    for (q = 0; q < 2 && p + 1 < prot.length; q++, p += 2) { w = aaWeight(prot[p + 1]); if (w) outs.push([AAS.indexOf(prot[p]) % NACT, w]); }
    var links = [];   // the next 4 amino acids: connections FROM other neurons (numbered by their order along the DNA), felt one step later
    for (q = 0; q < 2 && p + 1 < prot.length; q++, p += 2) { w = aaWeight(prot[p + 1]); if (w) links.push([AAS.indexOf(prot[p]) % 8, w]); }
    return (ins.length || links.length) && (outs.length || links.length) ? { ins: ins, outs: outs, links: links } : null;
  }
  // v3.1: freer wiring. After the channel filter, the chain is read as synapses of 3 amino acids each, up to 12 of them:
  // the 1st amino acid's class decides the kind (input, output or link from another neuron), the first two together pick
  // which sense, action or neuron (400 combinations, so every sense and action and all 64 neurons can be reached), the 3rd
  // sets the strength (G and P: none). An input whose stretch is a binding site senses what it holds, as before.
  // Up to 6 inputs, 3 outputs and 6 links per neuron.
  function neuronWiring31(prot, at) {
    var p = at + 6, ins = [], outs = [], links = [], tmN = tmScore(prot) > 0;
    for (var q = 0; q < 12 && p + 2 < prot.length; q++, p += 3) {
      var w = aaWeight(prot[p + 2]); if (!w) continue;
      var i1 = AAS.indexOf(prot[p]), i2 = AAS.indexOf(prot[p + 1]); if (i1 < 0 || i2 < 0) continue;
      var kind = i1 % 3, pick = i1 * 20 + i2;
      if (kind === 0 && ins.length < 6) {
        var sn = pick % NSENS;
        if (p + SITE <= prot.length) { var sp = siteProfile(prot, p), bestA = 0, bestS = -1;
          for (var c = 0; c < CHEM_SENSE.length; c++) { var cs = CHEM_SENSE[c], av = bindAct(siteDist(sp, SPROF[cs[0]]), cs[0]); if (av > bestA) { bestA = av; bestS = tmN ? cs[2] : cs[1]; } }
          if (bestS >= 0) sn = bestS; }
        ins.push([sn, w]);
      } else if (kind === 1 && outs.length < 3) outs.push([pick % NACT, w]);
      else if (kind === 2 && links.length < 6) links.push([pick % 64, w]);
    }
    return (ins.length || links.length) && (outs.length || links.length) ? { ins: ins, outs: outs, links: links } : null;
  }
  function neuText(nn, self) { function f(w) { return (w > 0 ? '+' : '−') + Math.abs(w).toFixed(1); }
    var ins = nn.ins.map(function (x) { return SENSES[x[0]] + ' ' + f(x[1]); }).concat((nn.links || []).map(function (x) { return (x[0] === self ? 'its own last state (memory)' : 'neuron ' + (x[0] + 1)) + ' ' + f(x[1]); }));
    return (self !== undefined ? 'neuron ' + (self + 1) + ': ' : '') + ins.join(', ') + ' → ' + (nn.outs.length ? nn.outs.map(function (x) { return ACTIONS[x[0]] + ' ' + f(x[1]); }).join(', ') : 'other neurons only') + (nn.plast > 0 ? ' · learns (transmitter receptor ' + Math.round(nn.plast * 100) + '%)' : ''); }
  function pocketSpecies(trip) { // which metabolite does this 3-amino-acid pocket hold (if any)?
    if (!trip || trip.length < 3) return null; var best = null, bs = 1.99;
    for (var i = 0; i < POCKET_IDS.length; i++) { var sig = POCKET[POCKET_IDS[i]], sc = 0;
      for (var j = 0; j < 3; j++) sc += trip[j] === sig[j] ? 1 : (AA_CLASS[trip[j]] === AA_CLASS[sig[j]] ? 0.4 : 0);
      if (sc > bs) { bs = sc; best = POCKET_IDS[i]; } }
    return best;
  }
  function enzymeReaction(prot, at) { // two substrate pockets then two product pockets follow the catalytic motif
    var s1 = pocketSpecies(prot.substr(at + 6, 3)), s2 = pocketSpecies(prot.substr(at + 9, 3)), p1 = pocketSpecies(prot.substr(at + 12, 3)), p2 = pocketSpecies(prot.substr(at + 15, 3));
    if (!s1 || !p1) return -1;
    var tries = [[[s1, s2], [p1, p2]], [[s1], [p1, p2]], [[s1, s2], [p1]], [[s1], [p1]]];
    for (var t = 0; t < tries.length; t++) {
      var ss = tries[t][0].filter(Boolean), pp = tries[t][1].filter(Boolean);
      if (ss.length !== tries[t][0].length || pp.length !== tries[t][1].length) continue;
      var key = ss.slice().sort().join('+') + '>' + pp.slice().sort().join('+');
      if (RXKEY[key] !== undefined) return RXKEY[key];
    }
    return -1;
  }

  // Read a genome: promoter TATAAT, then the first ATG within 30 bases starts a gene.
  // What a protein does depends only on its amino acids, and most proteins in a new genome are unchanged copies of its
  // parent's, so each protein is worked out once and remembered.
  var PROT = new Map();
  var PHYS_SET = null, RX_LABEL = { 'hydrogen carbon-fixing': 'E_CHEMO', 'methane making': 'E_METH', 'organics splitting': 'E_FERM', 'oxygen breathing': 'E_RESP', 'oxygenic photosynthesis': 'E_PHOTO' };
  function isCat(c) { return c === 'H' || c === 'C' || c === 'D' || c === 'E' || c === 'K'; }
  // What the physics of one protein lets it do: pump, pigment, enzyme, nitrogenase.
  function physInfo(p) {
    var B = physBind(p), tm = tmScore(p), out = { tm: tm, pump: {}, pig: 0, enz: null, fix: 0 }, bi = {}, b;
    if (!B.n) return out;
    for (b = 0; b < BIND_IDS.length; b++) bi[BIND_IDS[b]] = b;
    // can a residue next to the best site for this substance do chemistry on it?
    function catAt(id) { var D = B.act[bi[id]], best = 0, at = -1; for (var i = 0; i < D.length; i++) if (D[i] > best) { best = D[i]; at = i; }
      return at >= 0 && ((at > 0 && isCat(p[at - 1])) || (at + SITE < p.length && isCat(p[at + SITE]))) ? best : 0; }
    // pumps: a membrane-spanning protein that holds the substance carries it across
    if (tm > 0) { out.pump.NH3 = Math.min(1, 2 * tm * B.best.NH3); out.pump.PO4 = Math.min(1, 2 * tm * B.best.PO4); out.pump.DOM = Math.min(1, 2 * tm * B.best.DOM); }
    out.pig = Math.min(1, 2 * tm * B.best.LIGHT);   // light-harvesting proteins sit in the membrane, like rhodopsins and photosystems
    // nitrogenase: holds N2 next to an iron-sulfur cluster, with a residue to pass it electrons
    out.fix = Math.min(1.5, 2 * Math.min(catAt('N2'), B.best.FeS));
    // enzymes: holds every substance a reaction starts from and at least one it ends with, with a catalytic residue on a substrate site
    var bestA = 0, bestR = -1;
    for (var ri = 0; ri < RXP.length; ri++) { var R = RXP[ri], a = 9, cat = 0, j, pa = 0;
      for (j = 0; j < R.s.length && a > 0; j++) { var sb = B.best[R.s[j][0]] || 0; if (sb < a) a = sb; }
      if (!(a > 0)) continue;
      for (j = 0; j < R.p.length; j++) pa = Math.max(pa, B.best[R.p[j][0]] || 0);
      a = Math.min(a, pa);
      var nb = 0; for (j = 0; j < R.s.length; j++) nb++; for (j = 0; j < R.p.length; j++) if ((B.best[R.p[j][0]] || 0) > 0) nb++;
      a *= 1 + 0.25 * nb;   // a site that holds every substance of a reaction fits that reaction better than a part of it
      if (!(a > bestA)) continue;
      for (j = 0; j < R.s.length; j++) cat = Math.max(cat, catAt(R.s[j][0]));
      if (cat > 0) { bestA = a; bestR = ri; } }
    // ---- regulation, senses, motors, surfaces (session 4)
    var dh = dnaHelix(p); out.loop = tm > 0 ? Math.min(p.length - 3, tmEndOf(p)) : Math.min(2, Math.max(0, p.length - 3));
    var dcat = dh[1] >= 0 && ((dh[1] < p.length && isCat(p[dh[1]])) || (dh[1] - 8 >= 0 && isCat(p[dh[1] - 8])));   // a catalytic residue beside the DNA helix: it cuts and mends DNA instead
    if (tm === 0 && dh[0] > 0 && !dcat && dh[1] + 5 <= p.length) {   // a gene switch: binds DNA and also holds a molecule that changes its grip
      var sb = 0, si = -1; for (var w = 0; w < SW_INPUT.length; w++) { var v = B.best[SW_INPUT[w][0]]; if (v > sb) { sb = v; si = w; } }
      if (si >= 0) out.sw = { input: si, a: Math.min(1.5, 2 * Math.min(dh[0], sb)), at: dh[1] }; }
    var cr = coilRun(p), motor = cr >= 2 ? Math.min(1, (cr - 1) / 3) : 0;
    out.flag = tm > 0 ? Math.min(1.5, 2 * tm * motor) : 0;   // a flagellar motor: a rod turned by a membrane stator that lets protons through
    out.sense = tm > 0 ? Math.min(1.5, 2 * tm * Math.max(B.best.DOM, B.best.O2, B.best.LIGHT)) : 0;   // a receptor in the membrane that holds food, oxygen or light
    out.adh = tm > 0 ? Math.min(1.5, 2 * tm * B.best.GLYCAN) : 0;     // an adhesin: anchored in the membrane, grips other surfaces
    out.glue = tm === 0 ? Math.min(1.5, 2 * B.best.GLYCAN * Math.max(0.3, motor)) : 0;   // a secreted linker that holds daughter cells together
    var gr = glyRun(p); out.wall = gr >= 5 ? Math.min(1.5, (gr - 4) / 4) : 0;
    var tc = tmCount(p); out.memb = tc >= 2 ? Math.min(1.5, 0.4 * (tc - 1)) : 0;   // many-helix membrane proteins toughen the envelope
    var dD = B.act[bi.DOM], d1 = -1, d2 = -1; for (var di = 0; di < dD.length; di++) if (dD[di] > 0) { if (d1 < 0) d1 = di; d2 = di; }
    // a hydrolase: grips a long organic chain at two places at least 6 apart, with a catalytic residue on one of them, and cuts it
    out.digest = tm === 0 && d1 >= 0 && d2 - d1 >= 6 ? Math.min(1.5, 2 * catAt('DOM')) : 0;
    out.pred = tm === 0 ? Math.min(1.5, 2 * motor * B.best.PO4) : 0;   // engulfing: an inner filament motor that burns ATP (phosphate site) to wrap the membrane round prey
    out.oxprot = Math.min(1.5, 2 * Math.min(catAt('O2'), B.best.Fe));   // catalase-like: an iron site that destroys oxygen radicals
    out.lux = tm === 0 ? Math.min(1.5, 2 * Math.min(catAt('O2'), B.best.DOM, B.best.LIGHT)) : 0;   // luciferase: burns organics with oxygen beside a ring-rich light emitter
    out.sigm = tm === 0 ? Math.min(1.5, 2 * Math.min(catAt('DOM'), B.best.SIGM)) : 0;   // a synthase that turns organics into the signal molecule
    var dcat2 = dh[1] >= 0 && dh[1] < p.length && dh[1] - 8 >= 0 && isCat(p[dh[1]]) && isCat(p[dh[1] - 8]);
    out.repair = tm === 0 && dh[0] > 0 && dcat && !dcat2 ? Math.min(1.5, dh[0]) : 0;   // a DNA-gripping protein with a catalytic residue: mends damage
    // CRISPR-style defence: a DNA-gripping helix with a cutting residue on both sides (two nuclease sites, like Cas9), long enough to carry a guide
    out.crispr = tm === 0 && dh[0] > 0 && dcat2 && p.length >= 60 ? Math.min(1.5, dh[0]) : 0;
    // v3.3: a hibernation factor, like the small basic proteins (HPF, RMF) that clamp a bacterium's ribosomes shut when it starves:
    // a short protein, not in the membrane, that grips RNA with two separate positively charged helices and has no cutting residue beside them.
    out.rest = tm === 0 && !out.sw && p.length <= 80 ? rnaClamp(p) : 0;
    out.comp = tm > 0 && dh[0] > 0 && !dcat ? Math.min(1.5, 2 * tm * dh[0] * motor) : 0;   // a membrane channel that grips DNA, pulled in by a retracting pilus rod (ComEC + type IV pilus)
    out.conj = tm > 0 && dh[0] > 0 && dcat ? Math.min(1.5, 2 * tm * dh[0] * motor) : 0;   // a pilus plus a DNA-cutting relaxase: pushes a copy of its DNA into a neighbor
    out.host = tm > 0 ? Math.min(1.5, 2 * tm * Math.min(B.best.GLYCAN, B.best.DOM)) : 0;   // a vacuole membrane that grips a partner's surface and passes it food
    out.elong = tm === 0 ? Math.min(1.5, 2 * motor * B.best.MA) : 0;   // a filament that lines up with the head-tail gradient: new cells added along one axis
    out.body = tm === 0 ? Math.min(1.5, 2 * Math.min(B.best.GLYCAN, B.best.MB)) : 0;   // keeps dividing while it feels neighbors and the body gradient
    // a neuron: an ion channel — two or more membrane helices with a selectivity filter (T-x-G-Y/F-G, as in potassium channels).
    // The amino acids after the filter wire it: inputs (their binding sites decide what they sense), outputs and links to other neurons.
    out.neu = null; var fm = tc >= 2 ? /[TS].G[YF]G/.exec(p) : null;
    if (fm && fm.index + 5 + 20 <= p.length) { var wr = neuronWiring(p, fm.index + 5 - 6); if (wr) { wr.act = Math.min(1.5, 0.5 * tc); if (V31) wr.plast = Math.round(B.best.NT * 100) / 100; out.neu = wr; } }   // v3.1: a transmitter-receptor site makes it learn
    if (bestR >= 0 && !RXP[bestR].name && RXP[bestR].rev >= 0 && RXP[RXP[bestR].rev].name) bestR = RXP[bestR].rev;   // the same enzyme, called by its better-known direction
    if (bestR >= 0) { var nb2 = RXP[bestR].s.length; RXP[bestR].p.forEach(function (x) { if ((B.best[x[0]] || 0) > 0) nb2++; }); out.enz = { r: bestR, act: Math.min(1.5, 2 * bestA / (1 + 0.25 * nb2)) }; }
    return out;
  }
  function protInfo(p) {
    var hit = PROT.get(p); if (hit) return hit;
    var acts = {}, regs = [], enz = null, neu = null, f, loop = -1;
    if (PHYS && !PHYS_SET) { PHYS_SET = {}; PHYS_FUNCS.forEach(function (id) { PHYS_SET[FI[id]] = 1; }); }
    if (PHYS) {
      var ph = physInfo(p);
      if (ph.pump.NH3 > 0) acts[FI.T_NH3] = ph.pump.NH3; if (ph.pump.PO4 > 0) acts[FI.T_PO4] = ph.pump.PO4; if (ph.pump.DOM > 0) acts[FI.T_DOM] = ph.pump.DOM;
      if (ph.pig > 0) acts[FI.PIG] = ph.pig; if (ph.fix > 0) acts[FI.FIX] = ph.fix;
      var PX = { SENSE: ph.sense, FLAG: ph.flag, ADH: ph.adh, GLUE: ph.glue, WALL: ph.wall, MEMB: ph.memb, DIGEST: ph.digest, PRED: ph.pred, OXPROT: ph.oxprot, LUX: ph.lux, SIG_MAKE: ph.sigm, REPAIR: ph.repair, COMP: ph.comp,
        CONJ: ph.conj, HOST: ph.host, ELONG: ph.elong, BODY: ph.body, CRISPR: ph.crispr, REST: ph.rest };
      if (ph.neu) { neu = ph.neu; acts[FI.NEUR] = ph.neu.act; }
      for (var px in PX) if (PX[px] > 0) acts[FI[px]] = PX[px];
      if (ph.sw && ph.sw.a > 0) { var swd = SW_INPUT[ph.sw.input], word = '', tail = p.substr(ph.sw.at, 5);
        for (var w2 = 0; w2 < 4; w2++) word += 'ACGTT'[AA_CLASS[tail[w2]]];
        acts[FI[swd[2]]] = ph.sw.a; regs.push({ sw: swd[1], a: ph.sw.a, word: word, repress: AA_CLASS[tail[4]] === 0 }); }
      loop = ph.loop;
      if (ph.enz) { enz = ph.enz; acts[FI.ENZ] = ph.enz.act; var R0 = RXP[ph.enz.r], lab = RX_LABEL[R0.name] || (R0.rev >= 0 ? RX_LABEL[RXP[R0.rev].name] : null); if (lab) acts[FI[lab]] = ph.enz.act; }
    }
    for (f = 0; f < NF; f++) {
      if (PHYS && PHYS_SET[f]) continue;
      var mb = (FUNCS[f].sw || FUNCS[f].enz || FUNCS[f].neu) ? motifBest(p, FUNCS[f].motif) : null, a = mb ? mb[0] : motifActivity(p, FUNCS[f].motif);
      if (a >= 0.3 && FUNCS[f].neu) { var wr = neuronWiring(p, mb[1]); if (wr) { wr.act = a; neu = wr; } }
      if (a > 0 && FUNCS[f].enz) { var rxi = enzymeReaction(p, mb[1]); if (rxi >= 0) enz = { r: rxi, act: a }; }
      if (a > 0) {
        acts[f] = a;
        if (mb && FUNCS[f].sw && mb[1] + 10 <= p.length) { // a switch: the 4 amino acids after the motif decide which DNA it binds
          var word = '', tail = p.substr(mb[1] + 6, 5);
          for (var w = 0; w < 4; w++) word += 'ACGTT'[AA_CLASS[tail[w]]];
          regs.push({ sw: FUNCS[f].sw, a: a, word: word, repress: AA_CLASS[tail[4]] === 0 });
        }
      }
    }
    var af = [], av = []; for (var fk in acts) { af.push(+fk); av.push(acts[fk]); }
    hit = { acts: acts, af: af, av: av, regs: regs, enz: enz, neu: neu, loop: loop };
    if (PROT.size > 400000) PROT.clear();
    PROT.set(p, hit); return hit;
  }
  // REAL LIFE: how strongly a gene is read depends here on how many A's follow its promoter. That is a stand-in for the many things that
  // really set it. Each ability is then capped (at 1.5), so extra copies of a gene stop helping.
  function readGenome(seq) {
    var genes = [], F = new Float64Array(NF), cost = 0, i = 0;
    while (true) {
      var pr = seq.indexOf('TATAAT', i); if (pr < 0) break;
      var st = seq.indexOf('ATG', pr + 6);
      if (st < 0 || st - pr > 36) { i = pr + 1; continue; }
      var tr = translate(seq, st);
      if (tr.p.length >= 8) {
        var sp = seq.substr(pr + 6, 6), aCount = 0; for (var q = 0; q < sp.length; q++) if (sp[q] === 'A') aCount++;
        var strength = 0.25 + 0.75 * aCount / 6, pi = protInfo(tr.p);
        for (var j0 = 0; j0 < pi.af.length; j0++) F[pi.af[j0]] += pi.av[j0] * strength;
        var reg = null;
        for (var j1 = 0; j1 < pi.regs.length; j1++) { var cr = pi.regs[j1]; if (!reg || cr.a > reg.act) reg = { sw: cr.sw, act: cr.a * strength, word: cr.word, repress: cr.repress }; }
        genes.push({ at: st, len: tr.p.length, strength: strength, acts: pi.acts, af: pi.af, av: pi.av, prot: tr.p, op: seq.substr(pr + 6, 4), reg: reg, enz: pi.enz, neu: pi.neu });
        cost += strength * tr.p.length;
      }
      i = Math.max(pr + 1, tr.end);
    }
    for (var f2 = 0; f2 < NF; f2++) if (F[f2] > 1.5) F[f2] = 1.5;
    // wire switches to the genes whose operator DNA they bind
    var dynamic = false;
    genes.forEach(function (g) { g.ctl = []; genes.forEach(function (rg) { if (rg.reg && rg.reg.word === g.op) { g.ctl.push(rg.reg); dynamic = true; } }); });
    var enzList = []; genes.forEach(function (g) { if (g.enz) enzList.push([g.enz.r, g.enz.act * g.strength]); });
    var neuList = []; genes.forEach(function (g) { if (g.neu) { g.neuIdx = neuList.length; neuList.push([g.neu, g.neu.act * g.strength]); } });
    var canMate = neuList.some(function (n) { return n[0].outs.some(function (o) { return o[0] === 7 && o[1] > 0; }); });
    return { F: F, genes: genes, cost: cost, dynamic: dynamic, enz: enzList, neu: neuList, canMate: canMate, glen: seq.length };
  }

  // Expression right now: switches turn genes up or down with conditions (light, food, oxygen, hunger, signals)
  var EF = new Float64Array(64), EXPR = { F: EF, cost: 0, enz: [], neu: [] };
  // Genes without a switch always give the same amounts, so they are added up once per genome ("plan");
  // each step only the switched genes are worked out again.
  var EXD = new Float64Array(4096);
  function exprPlan(P) {
    var sF = new Float64Array(NF), sCost = 0, dyn = [], enzS = [], neuS = [], i, j, g;
    for (i = 0; i < P.genes.length; i++) {
      g = P.genes[i];
      if (g.ctl.length) { dyn.push(i); continue; }
      for (j = 0; j < g.af.length; j++) sF[g.af[j]] += g.av[j] * g.strength;
      sCost += g.strength * g.len;
    }
    for (i = 0; i < P.genes.length; i++) { g = P.genes[i];
      if (g.enz) enzS.push([g.enz.r, g.enz.act, g.ctl.length ? i : -1, g.strength]);
      if (g.neu) neuS.push([g.neu, g.neu.act, g.ctl.length ? i : -1, g.strength]); }
    var ctl = dyn.map(function (gi) { return P.genes[gi].ctl.map(function (rg) { return [rg.sw, Math.min(1, rg.act), rg.repress ? 1 : 0]; }); });
    var regional = ctl.some(function (cl) { return cl.some(function (c) { return c[0] === 'edge' || c[0] === 'front' || c[0] === 'back'; }); });
    return P.plan = { sF: sF, sCost: sCost, dyn: dyn, ctl: ctl, enzS: enzS, neuS: neuS, regional: regional };
  }
  function expressed(P, cond) {
    if (!P.dynamic) return P;
    var pl = P.plan || exprPlan(P), F = EF, f, i, j;
    F.set(pl.sF); var cost = pl.sCost;
    for (i = 0; i < pl.dyn.length; i++) {
      var gi = pl.dyn[i], g = P.genes[gi], cl = pl.ctl[i], fac = 1;
      for (j = 0; j < cl.length; j++) { var c = cond[cl[j][0]], k = cl[j][1]; fac *= cl[j][2] ? 1 - k * c : (1 - k) + k * c; }
      var ex = g.strength * fac; EXD[gi & 4095] = ex;
      for (j = 0; j < g.af.length; j++) F[g.af[j]] += g.av[j] * ex;
      cost += ex * g.len;
    }
    for (f = 0; f < NF; f++) if (F[f] > 1.5) F[f] = 1.5;
    var en = EXPR.enz, nu = EXPR.neu, q;
    en.length = pl.enzS.length; for (q = 0; q < pl.enzS.length; q++) { var e = pl.enzS[q], eq = en[q] || (en[q] = [0, 0]); eq[0] = e[0]; eq[1] = e[1] * (e[2] < 0 ? e[3] : EXD[e[2] & 4095]); }   // reuse the small arrays: no garbage
    nu.length = pl.neuS.length; for (q = 0; q < pl.neuS.length; q++) { var nq = pl.neuS[q], uq = nu[q] || (nu[q] = [null, 0]); uq[0] = nq[0]; uq[1] = nq[1] * (nq[2] < 0 ? nq[3] : EXD[nq[2] & 4095]); }
    EXPR.cost = cost; return EXPR;
  }

  // REAL LIFE: the last common ancestor of all life is a reconstruction, and scientists still debate it. A warm-water microbe living on hydrogen
  // is one leading idea. Here it arrives complete; how it came to exist is not modeled.
  // ---- The first genome: a hydrogen-eating vent microbe (like Earth's likely last common ancestor) ----
  function codonsFor(prot, r) { var s = ''; for (var i = 0; i < prot.length; i++) { var c = AA_CODONS[prot[i]]; s += c[Math.floor(r() * c.length)]; } return s; }
  function randomAA(n, r) { var AAs = 'ACDEFGHIKLMNPQRSTVWY', s = ''; for (var i = 0; i < n; i++) s += AAs[Math.floor(r() * 20)]; return s; }
  function partial(motif, keep, r) { // a motif with only `keep` positions intact: a distant relative of that protein
    var s = motif.split(''), idx = [0, 1, 2, 3, 4, 5];
    for (var i = 5; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
    for (var k = keep; k < 6; k++) s[idx[k]] = randomAA(1, r);
    return s.join('');
  }
  function randomDNA(n, r) { var s = ''; for (var i = 0; i < n; i++) s += 'ACGT'[Math.floor(r() * 4)]; return s.replace(/TATAAT/g, 'TATCAT'); }
  function makeGene(prot, strengthA, r) {
    var spacer = ''; for (var i = 0; i < 6; i++) spacer += i < strengthA ? 'A' : 'CGT'[Math.floor(r() * 3)];
    return 'TATAAT' + spacer + 'GGAGG' + 'ATG' + codonsFor(prot, r) + 'TAA' + randomDNA(20 + Math.floor(r() * 40), r);
  }
  // ---- v3 nursery: the ancestor's working proteins are not written by hand. Each is grown from a random protein by mutation and
  // selection for one job (like directed evolution in a lab), so its abilities come only from its physics.
  function minDist(p, id) { var m = 9; for (var i = 0; i + SITE <= p.length; i++) { var d = siteDist(siteProfile(p, i), SPROF[id]); if (d < m) m = d; } return m; }
  // A working protein is put together the way real ones often arose: short binding loops, each picked from many random ones for
  // how well it holds one substance, joined by random linkers (domain shuffling); a membrane helix is added for a pump.
  function nurseryOK(p, goal) { var ph = physInfo(p);
    return goal.pump ? ph.pump[goal.pump] >= 0.8 && !ph.enz : (ph.enz && (ph.enz.r === goal.rx || ph.enz.r === RXP[goal.rx].rev) && ph.enz.act >= 1); }
  function nurseryProtein(goal, len, aa, r) {
    var AA20 = 'ACDEFGHIKLMNPQRSTVWY', ids = goal.pump ? [goal.pump] : RXP[goal.rx].s.map(function (x) { return x[0]; }).concat([RXP[goal.rx].p[0][0]]);
    function rnd(n) { var s = ''; for (var i = 0; i < n; i++) s += AA20[Math.floor(r() * 20)]; return s; }
    function loop(id) { // a random loop, improved one amino acid at a time until it holds the substance well
      var q = rnd(SITE), bd = siteDist(siteProfile(q, 0), SPROF[id]);
      for (var rs = 0; rs < 30 && bd > 0.35 * BRAD[id]; rs++) { if (rs) { q = rnd(SITE); bd = siteDist(siteProfile(q, 0), SPROF[id]); }
      for (var sweep = 0; sweep < 6 && bd > 0.35 * BRAD[id]; sweep++) for (var i = 0; i < SITE; i++) { var o = Math.floor(r() * SITE);
        for (var c = 0; c < 20; c++) { var q2 = q.substr(0, o) + AA20[c] + q.substr(o + 1), d = siteDist(siteProfile(q2, 0), SPROF[id]); if (d < bd) { bd = d; q = q2; } } } }
      return q; }
    var p = '';
    for (var tries = 0; tries < 40; tries++) {
      p = '';
      if (goal.pump) for (var t = 0; t < 18; t++) p += 'ILVFAMLG'[Math.floor(r() * 8)];
      p += aa(4, r);
      for (var k = 0; k < ids.length; k++) p += 'H' + loop(ids[k]) + aa(5 + Math.floor(r() * 4), r);
      p += aa(Math.max(4, len - p.length), r);
      if (nurseryOK(p, goal)) return p;
    }
    return p;
  }
  var NURSERY = new Map();
  // v3.3 worlds: the first cell is one of two hydrogen eaters, set by the seed. With no oxygen, sulfate or rust in the young pond,
  // hydrogen is the only fuel a first cell can live on (as for Earth's earliest life): it either makes organics from it, or makes methane.
  function ancKind(S) { if (S.firsts.anc) return S.firsts.anc; var kd = S.firsts.ventRand >= 2 && hash01(S.seed, 919) < 0.5 ? 'meth' : 'fix';
    if (kd === 'meth' && !(readGenome(seedGenome(S.seed, 'meth')).F[FI.E_METH] > 0.5)) kd = 'fix';   // no working methane maker among the draws: the seed's first cell makes organics instead
    if (S.firsts.ventRand >= 2) S.firsts.anc = kd; return kd; }
  function seedGenome(seed, kind) { // the ancestor is a warm-water microbe, like Earth's likely last common ancestor: pick a draw whose proteins suit 28–36 °C
    var g = null; for (var t = 0; t < 300; t++) { g = seedGenome0(seed + t * 7919, kind); var Pg = readGenome(g), tc = toptOf(Pg) - 273.15;
      if (tc >= 28 && tc <= 36 && Pg.F[FI.T_NH3] > 0.5 && Pg.F[FI.T_PO4] > 0.5 && Pg.F[FI.MEMB] > 0.3 && Pg.F[FI.ENZ] > 1 && (kind !== 'meth' || Pg.F[FI.E_METH] > 0.5)) return g; }   // ... and whose core genes all read correctly
    return g;
  }
  function seedGenome0(seed, kind) {
    if (PHYS) return seedGenomeP(seed, kind);
    var r = rng(seed ^ 0xC0FFEE), g = randomDNA(120, r);
    function randomAA(n, r) { var s = '', HOT = 'IVYWREL', REST = 'ACDFGHKMNPQST'; for (var i = 0; i < n; i++) s += r() < 0.5 ? HOT[Math.floor(r() * 7)] : REST[Math.floor(r() * 13)]; return s; }   // the ancestor's proteins: a warm-water mix
    function gene(motif, keep, sA) { g += makeGene(randomAA(10, r) + partial(motif, keep, r) + randomAA(14, r), sA, r); }
    // main way of life: an enzyme whose pockets hold CO2 + H2 and release organics (CO2 + 2H2 -> organics + water)
    function enzyme(pk, keep, sA) { g += makeGene(randomAA(10, r) + partial('HGEDRK', keep, r) + pk.map(function (m) { return POCKET[m] || randomAA(3, r); }).join('') + randomAA(12, r), sA, r); }
    enzyme(['CO2', 'H2', 'DOM', '-'], 6, 6);
    enzyme(['CO2', 'H2', 'DOM', '-'], 6, 1);   // a weak spare copy — free to drift into new reactions
    enzyme(['O2', 'DOM', 'CO2', '-'], 3, 1);   // broken relatives of other enzymes
    enzyme(['SO4', 'H2', 'H2S', '-'], 4, 1);
    enzyme(['Fe2O3', 'H2', 'Fe', '-'], 3, 1);
    gene('NHQGRL', 6, 5);   // ammonia pump
    gene('PRKTSG', 6, 5);   // phosphate pump
    gene('IVLAFG', 5, 3);   // membrane
    gene('GMRNDT', 4, 3);   // weak DNA repair
    gene('MCRFYG', 3, 2);   // distant relatives of other functions — raw material for evolution
    gene('FDAKVL', 3, 2);
    gene('WKDLSE', 3, 2);
    gene('AKVEML', 3, 2);
    gene('TSNGYW', 3, 2);
    gene('LHWYRF', 2, 2);
    gene('EGLVKH', 2, 2);
    gene('RWQPYG', 3, 2);
    gene('DWHKCR', 4, 2);   // a protein a few mutations away from a neuron
    gene('GTHKPW', 3, 2);   // ... and from a position switch
    gene('VNFCMK', 3, 1);   // a distant relative of nitrogenase
    gene('KRGDWS', 3, 1);   // ... and of a CRISPR protein
    gene('WKRYEH', 3, 1); gene('YFKGWD', 3, 1); gene('QHWRPF', 3, 1); gene('EKWNMY', 3, 1); gene('RCYDHW', 3, 1); gene('PWMHKE', 3, 1); gene('GWYCTN', 3, 1);   // distant relatives of later inventions (new worlds only)
    g += randomDNA(400, r);
    return g;
  }
  function seedGenomeP(seed, kind) {
    var r = rng(seed ^ 0xC0FFEE), g = randomDNA(120, r);
    function warmAA(n, r) { var s = '', HOT = 'IVYWREL', REST = 'ACDFGHKMNPQST'; for (var i = 0; i < n; i++) s += r() < 0.42 ? HOT[Math.floor(r() * 7)] : REST[Math.floor(r() * 13)]; return s; }
    // the core proteins depend only on the world's seed, so the 300 tries for a warm-water ancestor reuse them
    var key = (seed % 7919) + (kind === 'meth' ? 'm' : ''), core = NURSERY.get(key);
    function runs(p, k) { var e = physInfo('M' + p).enz, q = RXKEY[k]; return !!e && (e.r === q || e.r === RXP[q].rev) && e.act > 0.5; }   // as the cell will read it: every protein starts with M, which can change what the first loop holds
    if (!core) { var rc = rng((seed % 7919) ^ 0xB00B5), again = 0;
      do { if (again) rc = rng(((seed % 7919) ^ 0xB00B5) + again * 104729);   // Dec 23 2026: a few seeds drew a first enzyme that did not work, and their ponds died at once; those draw again (every other seed is unchanged)
      core = { fixC: nurseryProtein({ rx: RXKEY['CO2+H2>DOM'] }, 44, warmAA, rc), nh3: nurseryProtein({ pump: 'NH3' }, 36, warmAA, rc), po4: nurseryProtein({ pump: 'PO4' }, 36, warmAA, rc) };
      if (kind === 'meth') core.meth = nurseryProtein({ rx: RXKEY['CO2+H2>CH4'] }, 44, warmAA, rc);
      } while ((!runs(core.fixC, 'CO2+H2>DOM') || (core.meth && !runs(core.meth, 'CO2+H2>CH4'))) && ++again < 40);
      NURSERY.set(key, core); }
    function gene(motif, keep, sA) { g += makeGene(warmAA(10, r) + partial(motif, keep, r) + warmAA(14, r), sA, r); }
    if (kind === 'meth') { g += makeGene(core.meth, 6, r); g += makeGene(core.fixC, 3, r); }   // a methane maker: energy from CO2 + 4 H2 -> methane, and a weaker carbon-fixing enzyme to build its body
    else g += makeGene(core.fixC, 6, r);   // main way of life: CO2 + 2 H2 -> organics, grown in the nursery
    g += makeGene(core.fixC, 1, r);   // a weak spare copy — free to drift into new reactions
    g += makeGene(core.nh3, 5, r);    // ammonia pump
    g += makeGene(core.po4, 5, r);    // phosphate pump
    var mp = ''; for (var h = 0; h < 3; h++) { for (var t2 = 0; t2 < 18; t2++) mp += 'ILVFAMLG'[Math.floor(r() * 8)]; mp += warmAA(6, r); }
    g += makeGene(mp, 5, r);   // a three-helix membrane protein: a sturdier envelope
    g += makeGene(warmAA(12, r) + 'KRLKKAR' + 'D' + warmAA(20, r), 0, r);   // weak DNA repair: a DNA-gripping helix with a catalytic residue
    for (var k = 0; k < 6; k++) g += makeGene(warmAA(30 + Math.floor(r() * 30), r), 2, r);   // spare random proteins: raw material
    // no keyword genes at all: swimming, sticking, switches, walls, neurons, bodies and the rest must be found by mutation
    // in these spare proteins and in duplicated copies of the working ones
    return g + randomDNA(400, r);
  }


  // ---- Life constants ----
  // REAL LIFE: MAXPOP is a limit of computing, not of nature. When a pond is full, a newcomer needs a free place, which favors whoever is
  // already there. Real ponds limit life through food, space, viruses and hunters, all of which act here as well.
  // A newborn colony (B0) is about 125 million cells of about 0.5 trillionths of a gram of carbon each: large for a real microbe.
  var B0 = 0.005, BMAX = 3 * B0, MAXPOP = 4000, BIG = 64 * B0;   // when the pond is full, colonies keep growing (to ~10^10 cells) instead of stopping          // birth biomass (mmol C), size cap, population cap
  var ETA = 0.4;                                          // share of reaction energy captured as usable energy
  // REAL LIFE: close to measurements. Microbes grow about 10 g of cells per mole of ATP, which works out at roughly 100-130 J per mmol.
  var EC = 100;                                           // J to build 1 mmol of biomass (ATP cost)
  var H_SOL = 3 * SPECIES[IDX.Fe].Hf + 2 * SPECIES[IDX.PO4].Hf + 8 * WATER.Hf - SPECIES[IDX.VIV].Hf - 4 * SPECIES[IDX.Hp].Hf;   // heat taken up when acid dissolves 1 mmol of vivianite (left out before Dec 23 2026)
  var REST_AFTER = 6 * 3600, E_SOL = 200, REST_SLOW = 0.05, REST_ODDS = 0.25, REST_KEEP = 0.2;   // v3.3: seconds without useful growth before a colony may rest; J to free 1 mmol of vivianite; growth (share of full speed) too slow to be worth staying awake; chance that some cells shut down in time; share of the colony that does
  // REAL LIFE: real upkeep differs enormously, from fast-growing lab microbes to deep-mud cells that barely tick over. One value is used for
  // everyone, then adjusted for genes in use, swimming, genome length, size and temperature.
  var M0 = 6e-4;                                          // upkeep, J per mmol biomass per s
  // REAL LIFE: a cell's ATP lasts only seconds. This reserve stands for everything a cell can fall back on.
  var EBUF = 60;                                          // energy reserve a cell tries to keep, J per mmol biomass
  var KM = 0.002;                                         // half-saturation, mM
  var ASPEC = 2e-4;                                       // light-catching area, m^2 per mmol biomass at full pigment
  // REAL LIFE: every cell here is built from the same recipe: for each 106 carbon, about 21 nitrogen and 2 phosphorus. Ocean plankton average
  // 106 : 16 : 1. Real cells can also stretch a scarce element; these cannot.
  var BIO_EL = SPECIES[IDX.POM].el, HF_BIO = SPECIES[IDX.POM].Hf, HF_DOM = SPECIES[IDX.DOM].Hf;
  var E_FIX = 800;   // J per mmol N2: 16 ATP at about 50 kJ/mol each
  var DH_FIX = 2 * SPECIES[IDX.NH3].Hf + 1.5 * SPECIES[IDX.CO2].Hf - SPECIES[IDX.N2].Hf - 1.5 * HF_DOM - 1.5 * WATER.Hf;
  var DH_BIO = HF_BIO + 0.5 * WATER.Hf - (HF_DOM + 0.2 * SPECIES[IDX.NH3].Hf + 0.02 * SPECIES[IDX.PO4].Hf + 0.01 * SPECIES[IDX.H2S].Hf);
  var HfW = WATER.Hf, Hf = function (id) { return SPECIES[IDX[id]].Hf; };
  var DH_CHEMO = HF_DOM + HfW - Hf('CO2') - 2 * Hf('H2');            // CO2 + 2H2 -> CH2O + H2O
  var DH_METH = Hf('CH4') + 2 * HfW - Hf('CO2') - 4 * Hf('H2');      // CO2 + 4H2 -> CH4 + 2H2O
  var DH_FERM = Hf('CO2') + Hf('CH4') - 2 * HF_DOM;                  // 2CH2O -> CO2 + CH4
  var DH_RESP = Hf('CO2') + HfW - HF_DOM - Hf('O2');                 // CH2O + O2 -> CO2 + H2O
  var DH_PHOTO = HF_DOM + Hf('O2') - Hf('CO2') - HfW;                // CO2 + H2O -> CH2O + O2 (needs light)
  var Gf = function (id) { return SPECIES[IDX[id]].Gf; }, GfW = WATER.Gf, GF_DOM = SPECIES[IDX.DOM].Gf;
  var DG_CHEMO = GF_DOM + GfW - Gf('CO2') - 2 * Gf('H2'), DG_METH = Gf('CH4') + 2 * GfW - Gf('CO2') - 4 * Gf('H2');
  var DG_FERM = Gf('CO2') + Gf('CH4') - 2 * GF_DOM, DG_RESP = Gf('CO2') + GfW - GF_DOM - Gf('O2'), DG_PHOTO = GF_DOM + Gf('O2') - Gf('CO2') - GfW;
  var ETA_G = 0.5;            // share of a reaction's free energy a cell captures (ATP); the rest becomes heat
  // REAL LIFE: real microbes have been found living on roughly 10-20 kJ per mole, so this is near the known edge of life.
  var DGMIN = 10;             // kJ/mol: below this much free energy a cell can't make use of a reaction
  var LN_DOMIN = DM.log(1e-3); // stored organics inside a cell are kept near 1 mM

  var phenoCache = new Map();
  function pheno(S, gid) { var p = phenoCache.get(gid); if (!p) { p = readGenome(S.geno[gid].seq); phenoCache.set(gid, p); } return p; }
  function newGeno(S, seq, parent, hue) {
    var id = S.nextGeno++; S.geno[id] = { seq: seq, parent: parent, t: S.t, n: 0, hue: hue }; return id;
  }

  function mutate(S, seq, repair) {
    var r = S.rand, rate = 6e-4 * (1 - 0.85 * Math.min(1, repair));
    var n = 0, L = seq.length, expect = rate * L;
    // number of point events ~ Poisson(expect)
    var k = 0, p = DM.exp(-expect), cum = p, u = r(); while (u > cum && k < 50) { k++; p *= expect / k; cum += p; }
    for (var e = 0; e < k; e++) {
      var pos = Math.floor(r() * seq.length), roll = r();
      if (roll < 0.7) seq = seq.slice(0, pos) + 'ACGT'[Math.floor(r() * 4)] + seq.slice(pos + 1);
      else if (roll < 0.82) seq = seq.slice(0, pos) + randomDNA(1 + Math.floor(r() * 3), r) + seq.slice(pos);
      else if (roll < 0.94) seq = seq.slice(0, pos) + seq.slice(pos + 1 + Math.floor(r() * 3));
      else if (roll < 0.98 && seq.length < 6000) { var len = 60 + Math.floor(r() * 400), a = Math.min(pos, seq.length - len); if (a > 0) seq = seq.slice(0, a + len) + seq.slice(a, a + len) + seq.slice(a + len); } // gene duplication
      else if (seq.length > 300) { var dl = 30 + Math.floor(r() * 200); seq = seq.slice(0, pos) + seq.slice(pos + dl); }
      n++;
    }
    return { seq: seq, n: n };
  }

  // REAL LIFE: a real cell makes far fewer than one copying mistake per division. But a colony here is over 100 million cells, so mutants are always
  // present. We follow only the one that might take over, and make that happen often, so evolution can be watched. This is one of the
  // largest speed-ups in the model.
  var P_SWEEP = 0.6, MUT_SHARE = 0.2;    // chance per colony division that some mutant takes the colony over
  function mutate2(S, seq) { // one sweep: one to a few changes (the same kinds as before: point, insertion, deletion, duplication, loss)
    var r = S.rand, k = 1 + (r() < 0.35 ? 1 : 0) + (r() < 0.1 ? 1 : 0), n = 0;
    for (var e = 0; e < k; e++) {
      var pos = Math.floor(r() * seq.length), roll = r();
      if (roll < 0.66) seq = seq.slice(0, pos) + 'ACGT'[Math.floor(r() * 4)] + seq.slice(pos + 1);
      else if (roll < 0.76) seq = seq.slice(0, pos) + randomDNA(1 + Math.floor(r() * 3), r) + seq.slice(pos);
      else if (roll < 0.86) seq = seq.slice(0, pos) + seq.slice(pos + 1 + Math.floor(r() * 3));
      else if (roll < 0.92 && seq.length < 6000) { // a whole gene, with its switch, is copied next to itself: a spare copy free to take up a new job
        var GP = readGenomeCached(seq).genes; if (GP.length) { var gg = GP[Math.floor(r() * GP.length)], pr0 = seq.lastIndexOf('TATAAT', gg.at), end = Math.min(seq.length, gg.at + 3 * (gg.len + 1));
          if (pr0 >= 0 && gg.at - pr0 <= 36) { seq = seq.slice(0, end) + seq.slice(pr0, end) + seq.slice(end); if (!S.firsts.geneDup) { S.firsts.geneDup = 1; log(S, 'Gene duplication: a cell carries a spare copy of one of its genes — raw material for new inventions.', 'first'); } } }
      }
      else if (roll < 0.95 && seq.length < 6000) { var len = 60 + Math.floor(r() * 400), a = Math.min(pos, seq.length - len); if (a > 0) seq = seq.slice(0, a + len) + seq.slice(a, a + len) + seq.slice(a + len); }
      else if (seq.length > 300) { var dl = 30 + Math.floor(r() * 200); seq = seq.slice(0, pos) + seq.slice(pos + dl); }
      n++;
    }
    return { seq: seq, n: n };
  }
  var RG_TMP = new Map();
  function readGenomeCached(seq) { var p = RG_TMP.get(seq); if (!p) { p = readGenome(seq); if (RG_TMP.size > 2000) RG_TMP.clear(); RG_TMP.set(seq, p); } return p; }
  function sweepOK(Pold, Pnew, r) { // purifying selection inside the colony: a mutant that wrecks an ability the colony relies on rarely wins
    for (var f = 0; f < NF; f++) if (Pold.F[f] >= 0.3 && Pnew.F[f] < 0.5 * Pold.F[f]) return r() < 0.08;
    return true;
  }
  // Normal random numbers, two per draw (the spare is part of the saved state so resumes stay exact)
  function gauss(S) {
    if (S.gs !== null && S.gs !== undefined) { var z = S.gs; S.gs = null; return z; }
    var u = Math.max(1e-12, S.rand()), v = S.rand(), m = Math.sqrt(-2 * DM.log(u)), a = 2 * Math.PI * v;
    S.gs = m * DM.sin(a); return m * DM.cos(a);
  }
  function phx(S, a) { return a.P || (a.P = a.sym >= 0 && S.geno[a.sym] ? symPheno(S, a.g, a.sym) : pheno(S, a.g)); }
  // REAL LIFE: the partner's genes never change here, and none move to the host. In real cells, mitochondria and chloroplasts lost most of
  // their genes or passed them to the host over a very long time.
  // ---- Endosymbiosis: a host carrying a captured partner cell uses the partner's metabolism as well as its own ----
  var SYM_FUNCS = ['E_CHEMO', 'E_METH', 'E_FERM', 'E_RESP', 'E_PHOTO', 'PIG', 'OXPROT', 'T_DOM', 'DIGEST', 'ENZ'], SYM_SET = {}, symCache = new Map(), SYM_SHARE = 0.7;
  SYM_FUNCS.forEach(function (id) { SYM_SET[FI[id]] = 1; });
  function symPheno(S, hg, sg) {
    var key = hg + ':' + sg, P = symCache.get(key); if (P) return P;
    var H = pheno(S, hg), Y = pheno(S, sg), genes = H.genes.slice(), F = new Float64Array(NF), cost = 0, i, j;
    Y.genes.forEach(function (g) { // the partner's own genes keep running inside the host, but only those for making energy and food
      var af = [], av = []; for (j = 0; j < g.af.length; j++) if (SYM_SET[g.af[j]]) { af.push(g.af[j]); av.push(g.av[j]); }
      if (!af.length && !g.enz) return;
      genes.push({ at: -1, len: g.len, strength: g.strength * SYM_SHARE, acts: g.acts, af: af, av: av, prot: g.prot, op: '', reg: null, enz: g.enz, neu: null, ctl: [], sym: true });
    });
    for (i = 0; i < genes.length; i++) { var g = genes[i]; for (j = 0; j < g.af.length; j++) F[g.af[j]] += g.av[j] * g.strength; cost += g.strength * g.len; }
    for (i = 0; i < NF; i++) if (F[i] > 1.5) F[i] = 1.5;
    var enzList = []; genes.forEach(function (g) { if (g.enz) enzList.push([g.enz.r, g.enz.act * g.strength]); });
    P = { F: F, genes: genes, cost: cost, dynamic: H.dynamic, enz: enzList, neu: H.neu, canMate: H.canMate, symbiont: sg };
    if (symCache.size > 50000) symCache.clear();
    symCache.set(key, P); return P;
  }

  // Every colony record has the same fields in the same order, so the JS engine can keep its fast path.
  function mkAgent(id, x, y, B, D, E, g, gen, born, att, dir, cl) {
    return { id: id, x: x, y: y, B: B, D: D, E: E, g: g, gen: gen, born: born, att: att, dir: dir, cl: cl, P: null, dead: 0, _ci: -1, nm: null, gl: 0, sym: -1, sp: null, pro: null };
  }
  function seedLife(S) {
    var seq = seedGenome(S.seed, ancKind(S)), gid = newGeno(S, seq, -1, 150), r = S.rand;
    var x0 = (earthPlan(S.seed, S.firsts.ventRand).vents[0].x0 + 2) * DX;
    for (var i = 0; i < 120; i++) {
      var B = B0 * (1 + r()), x = x0 + gauss(S) * 0.15, y = (TERR ? floorY(x) : H) - 0.02 - Math.abs(gauss(S)) * 0.25;
      // seed biomass is assembled from the water's own ingredients
      var k = patchOf(x, y); takeForBiomass(S, k, B);
      S.agents.push(mkAgent(S.nextAgent++, (x + L) % L, y, B, 0, 0, gid, 0, S.t, 0, r() * 6.283, 0));
      S.geno[gid].n++;
    }
    S.lifeSeeded = true;
    pheno(S, gid).enz.forEach(function (e) { if (e[1] > 0.3) { S.firsts['rx_' + e[0]] = 1; S.firsts['rxtake_' + e[0]] = 1; } }); // the ancestor's own reactions are not news
    log(S, 'Life appears at the vent: 120 colonies of a hydrogen-eating microbe' + (ancKind(S) === 'meth' ? ' that makes methane' : '') + ', the common ancestor of everything that follows.', 'first');
  }
  function patchOf(x, y) { var i = Math.floor(x / DX), j = Math.floor(y / DX); if (i < 0) i += NX; if (i >= NX) i -= NX; if (j < 0) j = 0; if (j > FB[i]) j = FB[i]; return j * NX + i; }
  function takeForBiomass(S, k, B) { // seeding only: the first biomass is assembled from ingredients drawn evenly from the whole pond
    var A = S.A, need = [[IDX.DOM, B], [IDX.NH3, 0.2 * B], [IDX.PO4, 0.02 * B], [IDX.H2S, 0.01 * B]];
    need.forEach(function (nd) {
      var o = nd[0] * N, tot = 0, q; for (q = 0; q < N; q++) tot += A[o + q];
      var f = nd[1] / tot; if (f > 0.5) throw new Error('pond too poor to seed life');
      for (q = 0; q < N; q++) A[o + q] -= A[o + q] * f;
    });
    S.water += 0.5 * B; S.T[k] -= B * DH_BIO / CAP;
  }
  function digestInto(S, a, k, B) { // biomass broken back down: sugar to the cell's store, nutrients to the water
    var A = S.A; a.D += B; A[IDX.NH3 * N + k] += 0.2 * B; A[IDX.PO4 * N + k] += 0.02 * B; A[IDX.H2S * N + k] += 0.01 * B; S.water -= 0.5 * B;
    S.T[k] += B * DH_BIO / CAP;
  }
  // ---- Viruses ----
  // REAL LIFE: nobody knows for certain how viruses began. "Escaped genes" is one of several ideas, and the one used here. A virus here is only a
  // 3-letter key, a door it uses, a tendency to sleep, and sometimes a borrowed gene; it has no working genome of its own. Its burst
  // size and how readily it sticks are within the range measured for real ones. Only the 48 most common strains are followed.
  // A virus is a strand of DNA in a protein shell. Its tail fibres must fit a protein on the host's surface — here the cell's main
  // nutrient pump, as many real phages use transporters as their door. The fit is a 3-amino-acid shape on each side, so a host can
  // escape by changing its pump (which may make the pump work worse), and the virus can follow by changing its fibres.
  // Each colony stands for ~10^8 cells: infection kills a share of them, and each killed cell releases a burst of new particles.
  // Particles are tracked as counts per patch; their own mass (~1% of their hosts') is left in the dead matter, so the ledger stays exact.
  var VMAX = 48, CELL_MMOL = 4e-11, BURST = 60, ADS = 3e-9, PATCH_ML = 125, V_MUT = 1e-6;
  var PUMPS = null;
  function recOf(P) {
    if (P.rec !== undefined) return P.rec;
    if (!PUMPS) PUMPS = [FI.T_DOM, FI.T_NH3, FI.T_PO4];
    var best = null, bv = 0;
    for (var gi = 0; gi < P.genes.length; gi++) { var g = P.genes[gi];
      for (var q = 0; q < 3; q++) { var fi = PUMPS[q], av = (g.acts[fi] || 0) * g.strength;
        if (av > bv) { var mb = motifBest(g.prot, FUNCS[fi].motif); if (mb && mb[1] + 6 <= g.prot.length) { bv = av; best = g.prot.substr(mb[1] + 3, 3); P.recAt = g.at >= 0 ? g.at + 3 * (mb[1] + 3) : -1; } } } }
    return P.rec = best;
  }
  // Several surface proteins can serve as a virus's door, as on real bacteria: the three pumps, the outer-membrane protein,
  // the tail (flagellum) and the sticky hairs (pili/adhesins). Each virus strain uses one of them. Fewer copies of the
  // protein on the surface means fewer places to land.
  var DOORS = null, DOOR_NAMES = ['organic-food pump', 'ammonia pump', 'phosphate pump', 'outer-membrane protein', 'tail', 'sticky hairs'];
  function recsOf(P) {
    if (P.recs) return P.recs;
    if (!DOORS) DOORS = [FI.T_DOM, FI.T_NH3, FI.T_PO4, FI.MEMB, FI.FLAG, FI.ADH];
    var out = [];
    for (var d = 0; d < DOORS.length; d++) {
      var fi = DOORS[d], best = null, bv = 0;
      for (var gi = 0; gi < P.genes.length; gi++) { var g = P.genes[gi], av = (g.acts[fi] || 0) * g.strength;
        if (av > bv) {
          if (PHYS) { var lp = protInfo(g.prot).loop; if (lp >= 0 && lp + 3 <= g.prot.length) { bv = av; best = { rec: g.prot.substr(lp, 3), at: g.at >= 0 ? g.at + 3 * lp : -1, amt: Math.min(1, P.F[fi] / 0.2) }; } continue; }   // v3: the loop a protein shows on the outside
          var mb = motifBest(g.prot, FUNCS[fi].motif); if (mb && mb[1] + 6 <= g.prot.length) { bv = av; best = { rec: g.prot.substr(mb[1] + 3, 3), at: g.at >= 0 ? g.at + 3 * (mb[1] + 3) : -1, amt: Math.min(1, P.F[fi] / 0.2) }; } } }
      out.push(best);
    }
    return P.recs = out;
  }
  function doorMatch(P, V) {   // how well a virus strain fits this cell (0..1)
    if (!(V.door >= 0)) { var rc = recOf(P); return rc ? recMatch(rc, V.rec) : 0; }   // strains from before v2.1: the main pump
    var d = recsOf(P)[V.door]; return d ? recMatch(d.rec, V.rec) * d.amt : 0;
  }
  function recMatch(a, b) { if (!a || !b) return 0; var sc = 0; for (var j = 0; j < 3; j++) sc += a[j] === b[j] ? 1 : (AA_CLASS[a[j]] === AA_CLASS[b[j]] ? 0.4 : 0); sc /= 3; return sc * sc * sc * sc; }
  function newVirus(S, rec, parent, k, amount, door, temp, cargo) {
    if (S.vir.length >= VMAX) { var lo = 0; for (var q = 1; q < S.vir.length; q++) if ((S.vir[q].n || 0) < (S.vir[lo].n || 0)) lo = q; S.vir.splice(lo, 1); S.vp.splice(lo, 1); }   // only so many strains can be followed: the rarest is dropped
    var id = S.nextVir++, arr = new Float64Array(N); arr[k] = amount;
    S.vir.push({ id: id, rec: rec, parent: parent, t: S.t, door: door === undefined ? -1 : door, temp: temp || 0, cargo: cargo || null }); S.vp.push(arr);
    if (!S.firsts.virus) { S.firsts.virus = 1; log(S, 'Viruses: a piece of a cell\'s DNA escapes in a protein shell and starts copying itself inside cells like the one it came from.', 'first'); }
    return id;
  }
  // A colony is ~10^8 cells, so a mutant with a differently shaped pump is almost always somewhere in it. Under attack that mutant
  // survives while the rest burst, and soon the colony is all mutant: resistance by changing the door (it may make the pump worse).
  var SENSE_CODONS = null;
  function tryResist(S, a, P, V0, m) {
    var vrec = V0.rec, dr = V0.door >= 0 ? recsOf(P)[V0.door] : null, at0 = V0.door >= 0 ? (dr ? dr.at : -1) : (recOf(P), P.recAt);
    if (!(at0 >= 0)) return false;
    if (!SENSE_CODONS) { SENSE_CODONS = []; for (var c in CODON) if (CODON[c] !== '*') SENSE_CODONS.push(c); SENSE_CODONS.sort(); }
    var seq = S.geno[a.g].seq, at = at0 + 3 * Math.floor(S.rand() * 3), cod = SENSE_CODONS[Math.floor(S.rand() * SENSE_CODONS.length)];
    if (at + 3 > seq.length || seq.substr(at, 3) === cod) return false;
    var ns = seq.slice(0, at) + cod + seq.slice(at + 3), NP = readGenomeCached(ns);
    if (doorMatch(NP, V0) >= 0.5 * m) return false;   // no escape: the mutant is infected just as well
    var parent = S.geno[a.g]; a.g = newGeno(S, ns, a.g, (parent.hue + 7) % 360); S.geno[a.g].n++; parent.n--; phenoCache.set(a.g, NP); a.P = null; S.stats.mutants++;
    if (!S.firsts.vresist) { S.firsts.vresist = 1; log(S, 'Virus resistance: a colony under attack is taken over by mutants whose ' + (V0.door >= 0 ? DOOR_NAMES[V0.door] : 'pump') + ' has a new shape the virus cannot grab.', 'first'); }
    return true;
  }
  function mutRec(S, rec) { var AAs = 'ACDEFGHIKLMNPQRSTVWY', j = Math.floor(S.rand() * 3); return rec.substr(0, j) + AAs[Math.floor(S.rand() * 20)] + rec.substr(j + 1); }
  // A piece of host DNA (one gene with its switch) that a virus shell can carry to another cell
  function geneChunk(S, a, r) {
    var seq = S.geno[a.g].seq, G = readGenomeCached(seq).genes; if (!G.length) return null;
    var g = G[Math.floor(r() * G.length)], pr = seq.lastIndexOf('TATAAT', g.at), end = Math.min(seq.length, g.at + 3 * (g.len + 1));
    return pr >= 0 && g.at - pr <= 36 && end - pr < 700 ? seq.slice(pr, end) : null;
  }
  function transduce(S, a, chunk) {   // the carried gene lands in the new host's DNA
    var seq = S.geno[a.g].seq; if (seq.length + chunk.length > 6000) return;
    var at = Math.floor(S.rand() * seq.length), ns = seq.slice(0, at) + chunk + seq.slice(at), parent = S.geno[a.g];
    a.g = newGeno(S, ns, a.g, (parent.hue + 11) % 360); S.geno[a.g].n++; parent.n--; a.P = null; S.stats.mutants++; S.stats.transduced = (S.stats.transduced || 0) + 1;
    if (!S.firsts.transduce) { S.firsts.transduce = 1; log(S, 'Viruses move genes: a virus delivers a gene it picked up from one host into another, unrelated cell.', 'first'); }
  }
  // A sleeping virus wakes now and then (much more often in a starving or sun-burnt host): part of the colony bursts and releases it
  function induce(S, a, P, k) {
    var stress = (a.E < 0.1 * EBUF * a.B ? 1 : 0) + (1 - ozoneOf(S)) * Math.min(1, S.light[k] / 300) * 0.3;
    if (S.rand() >= 5 * DT * (2e-6 + 4e-5 * stress)) return;
    var pr = a.pro, V = S.vir, vi = -1;
    for (var q = 0; q < V.length; q++) if (V[q].id === pr[0]) { vi = q; break; }
    var f = 0.3, dB = a.B * f, made = BURST * (dB / CELL_MMOL);
    S.A[IDX.POM * N + k] += dB; S.A[IDX.DOM * N + k] += a.D * f; srcOf(S)[5] += a.D * f; S.T[k] += a.E * f / CAP;
    a.B -= dB; a.D -= a.D * f; a.E -= a.E * f; S.stats.lysed = (S.stats.lysed || 0) + dB;
    if (vi >= 0) S.vp[vi][k] += made; else { var nid = newVirus(S, pr[2], pr[0], k, made, pr[1], pr[3], null); a.pro = [nid, pr[1], pr[2], pr[3]]; }
    if (!S.firsts.induce) { S.firsts.induce = 1; log(S, 'A sleeping virus wakes: under stress, part of a colony bursts and releases a virus it had carried quietly for generations.', 'first'); }
    if (a.B < 2e-4) kill(S, a, k, 'virus');
  }
  function virusStep(S) {
    var r = S.rand, ag = S.agents, n0 = ag.length, V = S.vir, i, v, k;
    // now and then a stretch of some cell's DNA escapes and becomes a virus of that cell's kind (viruses arose many times on Earth)
    if (n0 > 300 && r() < DT / (20 * DAY)) {
      var h = ag[Math.floor(r() * n0)];
      if (h && !h.dead) { var hd = recsOf(phx(S, h)), dd = Math.floor(r() * hd.length);
        if (hd[dd] && hd[dd].amt > 0.2) newVirus(S, hd[dd].rec, -1, patchOf(h.x, h.y), 1e6, dd, r() * 0.6, null); }
    }
    var anyPro = false;
    var hasCr = FI.CRISPR, VEV = 5;   // infections are worked out every 5th step, over 5 steps' time (each step's chance is small)
    for (i = 0; S.step % VEV === 0 && i < n0; i++) {
      var a = ag[i]; if (a.dead) continue;
      var P = phx(S, a); S._cur = a;
      k = patchOf(a.x, a.y);
      if (a.pro) induce(S, a, P, k);
      if (a.dead || !V.length) continue;
      var shield = -1;
      for (v = 0; v < V.length; v++) {
        var vp = S.vp[v], Vk = vp[k]; if (Vk < 1) continue;
        var vc = P.vmc || (P.vmc = {}), m = vc[V[v].id]; if (m === undefined) m = vc[V[v].id] = doorMatch(P, V[v]); if (m < 0.01) continue;   // cached per strain and virus
        if (shield < 0) { var BP = P.body || bodyOf(P); shield = (1 - 0.5 * Math.min(1, P.F[FI.MEMB])) * (1 - 0.6 * Math.min(1, P.F[FI.WALL])) * BP.sf; }
        var p = 1 - DM.exp(-ADS * Vk / PATCH_ML * (VEV * DT / 60) * m * shield), cells = a.B / CELL_MMOL, hit = cells * p;
        if ((a.sp && a.sp.indexOf(V[v].id) >= 0) || (a.pro && a.pro[0] === V[v].id)) { vp[k] = Math.max(0, Vk - hit); continue; }      // remembered (CRISPR), or already carrying this virus asleep: the injected DNA is shut down
        // a temperate virus may go to sleep in the host's DNA instead of bursting it — more often when hosts are starving
        if (!a.pro && V[v].temp > 0 && r() < V[v].temp * (a.E < 0.2 * EBUF * a.B ? 1 : 0.5) * Math.min(1, 10 * p)) {   // the sleepers take over the colony only when infection is heavy (they are immune to their own virus)
          a.pro = [V[v].id, V[v].door, V[v].rec, V[v].temp]; vp[k] = Math.max(0, Vk - hit);
          if (!S.firsts.lysogen) { S.firsts.lysogen = 1; log(S, 'Sleeping viruses: a virus tucks its DNA into a cell\'s genome instead of bursting it, and is copied along with every division.', 'first'); }
          if (V[v].cargo && r() < 0.01) transduce(S, a, V[v].cargo);   // gene delivery is rare
          continue;
        }
        if (P.F[hasCr] > 0.3 && r() < 0.1 * Math.min(1, P.F[hasCr])) {                             // a few survivors file a snippet of it away
          (a.sp || (a.sp = [])).push(V[v].id); if (a.sp.length > 8) a.sp.shift();
          if (!S.firsts.crispr) { S.firsts.crispr = 1; log(S, 'Immune memory: cells keep a snippet of a virus\'s DNA and use it to cut up that virus when it comes back (CRISPR).', 'first'); }
        }
        var f = Math.min(0.5, p), dB = a.B * f, made = BURST * hit * Math.min(1, 0.2 + a.E / (EBUF * a.B + 1e-30));
        if (r() < 0.02) V[v].cargo = geneChunk(S, a, r);   // now and then a shell packs a piece of the host's DNA by mistake
        S.A[IDX.POM * N + k] += dB; S.A[IDX.DOM * N + k] += a.D * f; srcOf(S)[5] += a.D * f; S.T[k] += a.E * f / CAP;
        a.B -= dB; a.D -= a.D * f; a.E -= a.E * f; S.stats.lysed = (S.stats.lysed || 0) + dB;
        vp[k] = Math.max(0, Vk - hit) + made;
        var mu = made * V_MUT;                                    // fibre mutants: a new strain now and then
        if (S.t - (S.vmutT || -1e9) > 3 * 3600 && r() < Math.min(0.003, mu)) { S.vmutT = S.t;
          var nd = V[v].door, nr = mutRec(S, V[v].rec);
          if (r() < 0.05) { nd = Math.floor(r() * 6); nr = mutRec(S, mutRec(S, nr)); }   // rarely, new fibres that grab a different surface protein
          newVirus(S, nr, V[v].id, k, 1000, nd, Math.max(0, Math.min(1, V[v].temp + gauss(S) * 0.1)), V[v].cargo); }   // most fibre mutants are lost at once: follow only the rare ones that get going
        if (a.B < 2e-4) { kill(S, a, k, 'virus'); break; }
        if (S.rand() < 2 * f && tryResist(S, a, P, V[v], m)) break;
      }
    }
    S._cur = null;
    // particles break down (faster in sunlight without an ozone layer), and drift to neighboring water
    if (S.step % VEV !== 0 || !V.length) return;   // decay and drift are also worked out every 5th step
    var uv = 1 - ozoneOf(S), spread = S.step % 10 === 0, tmp = spread ? new Float64Array(N) : null;
    for (v = V.length - 1; v >= 0; v--) {
      var vp2 = S.vp[v], tot = 0;
      for (k = 0; k < N; k++) { if (!vp2[k]) continue; var keep = 1 - VEV * DT * (1e-5 + 3e-5 * uv * Math.min(1, S.light[k] / 300)); vp2[k] *= keep; if (vp2[k] < 0.01) vp2[k] = 0; tot += vp2[k]; }
      if (spread && tot > 0) {
        tmp.fill(0);
        for (k = 0; k < N; k++) { var c0 = vp2[k]; if (!c0) continue; var ii = k % NX, jj = (k - ii) / NX, mv = 0.05 * c0;
          var kR = jj * NX + (ii + 1) % NX, kL = jj * NX + (ii + NX - 1) % NX, oU = jj > 0 && (!TERR || WET[k - NX]), oD = jj < NY - 1 && (!TERR || WET[k + NX]), oL = !TERR || WET[kL], oR = !TERR || WET[kR];
          tmp[k] += c0 - (oU ? mv : 0) - (oD ? mv : 0) - (oL && oR ? 2 * mv : oL || oR ? mv : 0);
          if (oR) tmp[kR] += mv; if (oL) tmp[kL] += mv; if (oU) tmp[k - NX] += mv; if (oD) tmp[k + NX] += mv; }
        vp2.set(tmp);
      }
      V[v].n = tot;
      if (tot < 100) { V.splice(v, 1); S.vp.splice(v, 1); }
    }
  }
  var DC_BINS = 16;
  var CAUSE = { virus: 'viruses', starved: 'starvation', eaten: 'being eaten', oxygen: 'oxygen poisoning', uv: 'ultraviolet light', died: 'everyday hazards' };
  var ENVN = { H2: 'hydrogen', PO4: 'phosphate', NH3: 'ammonia', O2: 'oxygen', DOM: 'dissolved food' };
  // ---- Why it happened: the day before an event, from the hourly snapshots (what ran out or built up, which forms rose or fell, why colonies died) ----
  var WHYN = { H2: 'hydrogen', CO2: 'CO₂', O2: 'oxygen', DOM: 'dissolved organics', NH3: 'ammonia', PO4: 'phosphate', CH4: 'methane', H2S: 'hydrogen sulfide', Fe: 'dissolved iron', NO3: 'nitrate', SO4: 'sulfate' };
  var WHY_MIN = { H2: 1e-6, CO2: 1e-5, O2: 1e-7, DOM: 1e-6, NH3: 1e-6, PO4: 1e-7, CH4: 1e-6, H2S: 1e-6, Fe: 1e-7, NO3: 1e-7, SO4: 1e-6 };
  function formPlural(nm) { var l = nm.charAt(0).toLowerCase() + nm.slice(1); return /→|[^a-z]$|s$| from /.test(l) ? 'colonies of “' + l + '”' : l + 's'; }
  function formLabel(S, sg) { var f = S.forms[sg]; return f ? (f.sp || formPlural(f.name)) : 'other forms'; }
  function whyText(S) {
    var D = S.dcs; if (!D || D.length < 2) return null;
    var now = D[D.length - 1], old = D[0];
    for (var i = D.length - 1; i >= 0; i--) if (now[0] - D[i][0] >= DAY - 1) { old = D[i]; break; }
    var span = now[0] - old[0]; if (span < 3 * 3600) return null;
    var hrs = Math.round(span / 3600), over = hrs >= 22 ? 'the past day' : 'the past ' + hrs + ' hours', out = [];
    var e0 = old[2] || {}, e1 = now[2] || {};
    if (e0.n !== undefined && e1.n !== undefined && (e0.n || e1.n)) out.push('Over ' + over + ' the population went from ' + e0.n.toLocaleString() + ' to ' + e1.n.toLocaleString() + ' colonies.');
    var f0 = old[3], f1 = now[3];
    if (f0 && f1) { var ch = [], k;
      for (k in f1) ch.push([k, (f0[k] || 0), f1[k]]); for (k in f0) if (!(k in f1)) ch.push([k, f0[k], 0]);
      var up = ch.filter(function (c) { return c[2] - c[1] >= Math.max(5, 0.5 * c[1]); }).sort(function (a, b) { return (b[2] - b[1]) - (a[2] - a[1]); }).slice(0, 2);
      var dn = ch.filter(function (c) { return c[1] - c[2] >= Math.max(5, 0.4 * c[1]); }).sort(function (a, b) { return (b[1] - b[2]) - (a[1] - a[2]); }).slice(0, 2);
      var fp = up.map(function (c) { return formLabel(S, c[0]) + ' grew from ' + c[1] + ' to ' + c[2]; }).concat(dn.map(function (c) { return formLabel(S, c[0]) + ' fell from ' + c[1] + ' to ' + c[2]; }));
      if (fp.length) out.push(fp.join('; ').replace(/^./, function (x) { return x.toUpperCase(); }) + '.'); }
    // what changed in the water, and why: who used it up or made it, what the vents added, and what else (mud, air, chemistry) did
    var res = [], i0 = D.indexOf(old), win = D.slice(i0 + 1), fallers = {};
    if (f0 && f1) for (var fk2 in f0) if ((f1[fk2] || 0) < f0[fk2] * 0.6) fallers[fk2] = 1;
    function shares(L, tot) { return L.filter(function (x) { return x[1] >= 0.08 * tot; }).slice(0, 3).map(function (x) { return formLabel(S, x[0]) + ' (' + Math.round(100 * x[1] / tot) + '%)'; }).join(', '); }
    function amt(x, base) { var r = x / base; return r >= 1.95 ? r.toFixed(r >= 10 ? 0 : 1) + ' times what the water held' : Math.round(100 * r) + '% of what the water held'; }
    for (var c in WHYN) { var a0 = e0[c], a1 = e1[c]; if (a0 === undefined || a1 === undefined) continue; var m = WHY_MIN[c], fell = a0 > m && a1 < a0 * 0.5, rose = a1 > m && a1 > Math.max(a0, m) * 2;
      if (!fell && !rose) continue;
      var U = 0, Mk = 0, V = 0, Um = {}, Mm = {}, have = false;
      win.forEach(function (h) { var w = h[4] && h[4][c]; if (!w) return; have = true; U += w.u; Mk += w.m; V += w.v; w.U.forEach(function (x) { Um[x[0]] = (Um[x[0]] || 0) + x[1]; }); w.M.forEach(function (x) { Mm[x[0]] = (Mm[x[0]] || 0) + x[1]; }); });
      var pool0 = a0 * N * VOL_L, pool1 = a1 * N * VOL_L, base = Math.max(pool0, pool1, 1e-12), other = (pool1 - pool0) + U - Mk - V;
      var Ul = Object.keys(Um).map(function (k) { return [k, Um[k]]; }).sort(function (a, b) { return b[1] - a[1]; }), Ml = Object.keys(Mm).map(function (k) { return [k, Mm[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
      var t = WHYN[c].replace(/^./, function (x) { return x.toUpperCase(); }) + (fell ? ' in the water fell ' + Math.round(100 * (1 - a1 / a0)) + '%' : ' rose ' + (a1 / Math.max(a0, m) >= 10 ? 'more than 10' : (a1 / Math.max(a0, m)).toFixed(1)) + '-fold');
      if (have) {
        var why = [];
        if (fell) {
          if (V > 0.05 * pool0 && U > 0.15 * pool0) why.push('colonies used it about as fast as it came in — they took up ' + Math.round(100 * U / V) + '% as much as the vents added' + (Ul.length ? ', mostly ' + shares(Ul, U) : ''));
          else if (U > 0.15 * pool0) why.push('colonies took up ' + amt(U, pool0) + ' at the start' + (Ul.length ? ', mostly ' + shares(Ul, U) : '') + ', and the vents added almost none back');
          else if (V <= 0.05 * pool0) why.push('little was being added by the vents');
          if (other < -0.15 * Math.max(pool0, V)) why.push('a large share also went into the mud, the air or chemical reactions');
          if (Mk > 0.1 * Math.max(pool0, U)) why.push('some was made by ' + shares(Ml, Mk));
          var hit = Ul.filter(function (x) { return fallers[x[0]] && x[1] >= 0.1 * U; }).map(function (x) { return x[0]; });
          if (hit.length) { var pk = hit.map(function (h) { var p = 0; win.forEach(function (hh) { if (hh[3] && hh[3][h] > p) p = hh[3][h]; }); return formLabel(S, h) + ' (peak ' + Math.max(p, f0[h] || 0) + ', now ' + ((f1 && f1[h]) || 0) + ')'; });
            why.push('the forms that relied on it then crashed: ' + pk.join(', ')); }
        } else {
          if (V > 0.15 * base && V > Mk) why.push(U > 0.85 * V ? 'colonies used nearly all the vents released (' + Math.round(100 * U / V) + '%' + (Ul.length ? ', mostly ' + shares(Ul, U) : '') + '), so the small surplus built up' + (dn && dn.length ? ' as their numbers fell' : '')
            : U < 0.1 * V ? 'the vents released far more than colonies used' : 'the vents released it faster than colonies used it (they took up ' + Math.round(100 * U / V) + '% of it' + (Ul.length ? ', mostly ' + shares(Ul, U) : '') + ')');
          else if (Mk > 0.15 * base) why.push('made by ' + (Ml.length ? shares(Ml, Mk) : 'colonies') + (U > 0.15 * Mk ? ', faster than ' + shares(Ul, U) + ' used it' : ''));
          if (other > 0.15 * Math.max(base, V, Mk)) why.push('some came out of the mud or the air, or from chemical reactions');
        }
        if (why.length) t += ': ' + why.join('; ');
      }
      res.push([fell ? 1 - a1 / a0 : Math.min(5, a1 / Math.max(a0, m)) / 5, t + '.']); }
    res.sort(function (a, b) { return b[0] - a[0]; });
    if (res.length) out.push(res.slice(0, 4).map(function (r) { return r[1]; }).join(' '));
    if (e0.vent !== undefined && e1.vent !== undefined && e0.vent > 0) { var vr = e1.vent / e0.vent; if (vr < 0.7) out.push('Vent output dropped ' + Math.round(100 * (1 - vr)) + '%.'); else if (vr > 1.5) out.push('Vent output rose ' + vr.toFixed(1) + '-fold.'); }
    // forms that crashed: what they lived on, and whether its supply kept up with demand
    var saidSupply = {};
    if (crash0()) for (var ev2 = S.events.length - 1; ev2 >= 0 && S.t - S.events[ev2].t < 2 * DAY; ev2--) if (/^Vent surge ends/.test(S.events[ev2].msg)) {
      out.push('A vent surge had ended ' + Math.round((S.t - S.events[ev2].t) / 3600) + ' hours earlier: the extra hydrogen and minerals that let numbers boom stopped, and the vents went back to their usual output.'); break; }
    function crash0() { for (var kq in fallers) if (f0[kq] >= 20) return true; return false; }
    var crash = Object.keys(fallers).filter(function (k) { return f0[k] >= 20; }).sort(function (a, b) { return (f0[b] - ((f1 && f1[b]) || 0)) - (f0[a] - ((f1 && f1[a]) || 0)); }).slice(0, 2);
    crash.forEach(function (k) { var need = {}; win.forEach(function (h) { if (!h[4]) return; for (var c2 in h[4]) h[4][c2].U.forEach(function (x) { if (x[0] === k) need[c2] = (need[c2] || 0) + x[1]; }); });
      var main = Object.keys(need).filter(function (c2) { return c2 !== 'NH3' && c2 !== 'PO4' && c2 !== 'H2S'; }).sort(function (a, b) { return need[b] - need[a]; })[0] || Object.keys(need).sort(function (a, b) { return need[b] - need[a]; })[0];
      if (!main) return; var Ut = 0, Vt = 0, pk = 0; win.forEach(function (h) { var w = h[4] && h[4][main]; if (w) { Ut += w.u; Vt += w.v; } if (h[3] && h[3][k] > pk) pk = h[3][k]; });
      var line = formLabel(S, k).replace(/^./, function (x) { return x.toUpperCase(); }) + ' live mainly on ' + WHYN[main] + '; they went from ' + Math.max(pk, f0[k]) + ' at their peak to ' + ((f1 && f1[k]) || 0) + '.';
      var hv = win.map(function (h) { return h[4] && h[4][main] ? h[4][main].v : 0; }), hn = Math.floor(hv.length / 2), va = 0, vb = 0; for (var q = 0; q < hv.length; q++) { if (q < hn) va += hv[q]; else vb += hv[q]; }
      va /= Math.max(1, hn); vb /= Math.max(1, hv.length - hn);
      if (!saidSupply[main]) { saidSupply[main] = 1;
        if (va > 0 && vb < 0.7 * va) line += ' The vents’ ' + WHYN[main] + ' supply fell ' + Math.round(100 * (1 - vb / va)) + '% during the day, so there was less to share.';
        if (Vt > 0 && Ut > 0.7 * Vt) line += ' All colonies together were using ' + Math.round(100 * Ut / Vt) + '% of what the vents supplied — almost nothing to spare, so colonies away from the vents' + (pk > f0[k] * 1.2 ? ', or that arrived as numbers grew,' : '') + ' went hungry.'; }
      out.push(line); });
    var d0 = old[1] || {}, d1 = now[1] || {}, dp = [], tot = 0;
    for (c in CAUSE) { var dv = (d1[c] || 0) - (d0[c] || 0); if (dv > 0) { dp.push([c, dv]); tot += dv; } }
    if (tot >= 5) { dp.sort(function (a, b) { return b[1] - a[1]; }); out.push(tot.toLocaleString() + ' colonies died, mostly from ' + dp.slice(0, 2).map(function (p) { return CAUSE[p[0]] + ' (' + Math.round(100 * p[1] / tot) + '%)'; }).join(' and ') + '.'); }
    if (e0.T !== undefined && Math.abs(e1.T - e0.T) > 2) out.push('The water got ' + Math.abs(e1.T - e0.T).toFixed(0) + ' °C ' + (e1.T > e0.T ? 'warmer' : 'colder') + '.');
    if (e0.vir > 0 && e1.vir > e0.vir * 3) out.push('Virus numbers rose ' + Math.round(e1.vir / e0.vir) + '-fold.'); else if (!(e0.vir > 0) && e1.vir > 1e8) out.push('A virus outbreak began.');
    return out.length ? out.join(' ') : null;
  }
  function sigDiff(a, b) {   // what one form has that another lacks, in words
    var A = {}, B = {}; (a || '').split('+').forEach(function (x) { A[x] = 1; }); (b || '').split('+').forEach(function (x) { B[x] = 1; });
    function nm(t) { if (/^R\d+$/.test(t)) { var R = RXP[+t.slice(1)]; return R.name || rxNoun(+t.slice(1)).replace(/^cell /, '') + ' (' + R.text + ')'; } if (t === 'SYM') return 'a partner kept inside'; if (t === 'SYMLIGHT') return 'a light-catching partner'; return FI[t] !== undefined ? FUNCS[FI[t]].name.toLowerCase() : null; }
    var gain = Object.keys(B).filter(function (t) { return !A[t] && t !== 'NONE'; }).map(nm).filter(Boolean), lose = Object.keys(A).filter(function (t) { return !B[t] && t !== 'NONE'; }).map(nm).filter(Boolean);
    return (gain.length ? 'gained ' + gain.join(', ') : '') + (gain.length && lose.length ? '; ' : '') + (lose.length ? 'lost ' + lose.join(', ') : '');
  }
  function dieOffNews(S, n, n0) {
    var cur = S.dc || {}, old = null, oldE = null, last = S.dcs && S.dcs.length ? S.dcs[S.dcs.length - 1] : null;
    for (var i = (S.dcs || []).length - 1; i >= 0; i--) if (S.t - S.dcs[i][0] >= DAY - 1) { old = S.dcs[i][1]; oldE = S.dcs[i][2]; break; }
    old = old || {};
    var parts = [], tot = 0, c;
    for (c in CAUSE) { var dv = (cur[c] || 0) - (old[c] || 0); if (dv > 0) { parts.push([c, dv]); tot += dv; } }
    parts.sort(function (a, b) { return b[1] - a[1]; });
    var why = parts.filter(function (p) { return p[1] / tot >= 0.15; }).slice(0, 2).map(function (p) { return CAUSE[p[0]] + ' (' + Math.round(100 * p[1] / tot) + '%)'; });
    var env = [];
    if (oldE && last) { var nowE = last[2];
      for (c in ENVN) { var a0 = oldE[c], a1 = nowE[c]; if (a0 > 1e-9 && a1 < a0 * 0.5) env.push(ENVN[c] + ' fell ' + Math.round(100 * (1 - a1 / a0)) + '%'); }
      if (oldE.vir > 0 && nowE.vir > oldE.vir * 3) env.push('virus numbers rose ' + Math.round(nowE.vir / oldE.vir) + '-fold');
      else if (!(oldE.vir > 0) && nowE.vir > 1e8) env.push('a virus outbreak began');
      if (Math.abs(nowE.T - oldE.T) > 3) env.push('the water got ' + Math.abs(nowE.T - oldE.T).toFixed(0) + ' °C ' + (nowE.T > oldE.T ? 'warmer' : 'colder')); }
    var bx = cur.bx || [], obx = old.bx || [], best = -1, bv = 0;
    for (i = 0; i < DC_BINS; i++) { var d = (bx[i] || 0) - (obx[i] || 0); if (d > bv) { bv = d; best = i; } }
    var x, y; if (best >= 0) { x = (best + 0.5) * L / DC_BINS; y = ((cur.by[best] || 0) - ((old.by || [])[best] || 0)) / bv; }
    log(S, 'Mass die-off: the population fell ' + Math.round((1 - n / n0) * 100) + '% in a day' + (why.length ? ' — deaths from ' + why.join(' and ') : '') + '.' + (env.length ? ' Over that day ' + env.join(', ') + '.' : '') + (best >= 0 ? ' Hardest hit: the marked area.' : ''), 'event', x, y);
  }
  function noteDeath(S, why, x, y) {   // running tallies of why and where colonies die (for explaining die-offs)
    var dc = S.dc || (S.dc = { bx: new Array(DC_BINS).fill(0), by: new Array(DC_BINS).fill(0) });
    dc[why] = (dc[why] || 0) + 1; var b = Math.min(DC_BINS - 1, Math.max(0, Math.floor(x / L * DC_BINS))); dc.bx[b]++; dc.by[b] += y;
  }
  // ---- Life stories: what happened to each species, kept as the pond runs so its history can be told later. It only watches:
  // it uses no random numbers and changes nothing. Every 12 days it writes one line per leading species: average colonies, births,
  // arrivals (mutants of another species), deaths by cause, depth, share dormant, and what it was measured living on.
  // When the lead changes hands it also keeps a "chapter": how the new leader and its rivals compared, with one genome of each.
  var ST_CAUSE = ['virus', 'starved', 'eaten', 'oxygen', 'uv', 'died'], ST_DAYS = 12;
  function storyOf(S) { return S.life || (S.life = { v: 1, w: [], cur: {}, h: 0, t0: S.t, roles: [], ch: [], lead: 0, next: 0 }); }
  function storySig(S, a) { if (a.sym >= 0) return signature(phx(S, a)); var M = S._stSig || (S._stSig = new Map()), s = M.get(a.g); if (s === undefined) { if (M.size > 60000) M.clear(); s = signature(pheno(S, a.g)); M.set(a.g, s); } return s; }
  function storyRow(S, sig) { var c = storyOf(S).cur; return c[sig] || (c[sig] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]); }   // colony-hours, births, arrivals, six causes of death, depth sum, dormant colony-hours
  function storyTally(S, ag, n, births) {
    for (var i = 0; i < n; i++) { var a = ag[i]; if (a.dead && a.why) { var c = ST_CAUSE.indexOf(a.why); if (c >= 0) storyRow(S, storySig(S, a))[3 + c]++; } }
    for (i = 0; i < births.length; i++) { var d = births[i], s = storySig(S, d), p = S.geno[d.g].parent, q = s; if (d.sym < 0 && p >= 0 && S.geno[p] && S.geno[d.g].t === S.t) q = signature(pheno(S, p)); storyRow(S, s)[q === s ? 1 : 2]++; }
  }
  function storyHour(S) {
    var L = storyOf(S), i, a, k; if (!S.agents.length && !L.w.length && !L.h) return; L.h++;
    for (i = 0; i < S.agents.length; i++) { a = S.agents[i]; var r = storyRow(S, storySig(S, a)); r[0]++; r[9] += a.y; if (a.rest) r[10]++; }
    if (L.h < ST_DAYS * 24) return;
    var rows = []; for (var s in L.cur) { var f = S.forms[s], c = L.cur[s]; if (!f || f.k === undefined || c[0] / L.h < 1) continue;
      var ri = -1; if (f.role) { ri = L.roles.indexOf(f.role); if (ri < 0) ri = L.roles.push(f.role) - 1; }
      rows.push([f.k, +(c[0] / L.h).toFixed(1), c[1], c[2], c[3], c[4], c[5], c[6], c[7], c[8], Math.round(c[9] / Math.max(1, c[0]) * 100), Math.round(c[10] / Math.max(1, c[0]) * 100), ri]); }
    rows.sort(function (x, y) { return y[1] - x[1] || x[0] - y[0]; }); rows = rows.slice(0, 16);
    L.w.push([S.t, L.h, rows]); L.cur = {}; L.h = 0;
    if (L.w.length > 4000) L.w = L.w.filter(function (x, i) { return i >= 2000 || i % 2 === 0; });
    // a new leader has to stay ahead for two lines in a row
    var top = rows.length ? rows[0][0] : 0; if (top && top !== L.lead) { if (L.next === top) { storyChapter(S, L, rows, top); L.lead = top; L.next = 0; } else L.next = top; } else L.next = 0;
  }
  function storyChapter(S, L, rows, top) {
    var byK = {}, want = {}, k; for (k in S.forms) byK[S.forms[k].k] = k; rows.slice(0, 5).concat(rows.filter(function (r) { return r[0] === L.lead; })).forEach(function (r) { want[byK[r[0]]] = r[0]; });
    var G = {}; S.agents.forEach(function (a) { var s = storySig(S, a); if (want[s] === undefined) return; var g = G[s] || (G[s] = { n: 0, F: new Array(FUNCS.length).fill(0), len: 0, cost: 0, m: 0, st: {} }); g.n++; g.st[a.g] = (g.st[a.g] || 0) + 1; if (g.m >= 80) return; var P = phx(S, a); g.m++; for (var i = 0; i < FUNCS.length; i++) g.F[i] += P.F[i]; g.len += P.glen || 0; g.cost += P.cost || 0; });
    L.ch.push({ t: S.t, k: top, from: L.lead || null, who: Object.keys(G).map(function (s) { var g = G[s], b = Object.keys(g.st).reduce(function (x, y) { return g.st[y] > g.st[x] ? y : x; }); return { k: want[s], n: g.n, F: g.F.map(function (x) { return +(x / g.m).toFixed(2); }), len: Math.round(g.len / g.m), cost: Math.round(g.cost / g.m), seq: S.geno[b].seq }; }) });
    if (L.ch.length > 80) L.ch.splice(1, 1);
  }
  function kill(S, a, k, why) {
    noteDeath(S, why, a.x, a.y); a.why = why;
    var A = S.A; A[IDX.POM * N + k] += a.B; A[IDX.DOM * N + k] += a.D; srcOf(S)[5] += a.D; S.T[k] += a.E / CAP;
    a.dead = why === 'eaten' ? 2 : why === 'starved' ? 3 : why === 'oxygen' ? 4 : 1;
    if (why !== 'eaten') releaseDNA(S, a, k);
  }
  // ---- loose DNA: dead cells burst and leave fragments of their genome in the water (they break down within days) ----
  var EDNA_MAX = 800, EDNA_LIFE = 2 * DAY;
  function releaseDNA(S, a, k) {
    var g = S.geno[a.g]; if (!g) return;
    var seq = g.seq, len = Math.min(seq.length, 200 + Math.floor(S.rand() * 600)), at = Math.floor(S.rand() * (seq.length - len + 1));
    var pool = S.edna || (S.edna = []); pool.push({ k: k, t: S.t, seq: seq.substr(at, len) });
    if (pool.length > EDNA_MAX) pool.splice(0, pool.length - EDNA_MAX);
  }
  function takeUpDNA(S, seq0, k, r) { // natural transformation: returns the new genome, or null if nothing usable was found
    var pool = S.edna; if (!pool || !pool.length) return null;
    var pick = -1, cnt = 0;
    for (var q = 0; q < pool.length; q++) if (pool[q].k === k) { cnt++; if (r() * cnt < 1) pick = q; }
    if (pick < 0) return null;
    var fr = pool[pick].seq; pool.splice(pick, 1);
    var anchor = fr.substr(0, 12), at = seq0.indexOf(anchor), out;
    if (at >= 0) { // the fragment's start matches our own DNA: it lines up and replaces our matching stretch (homologous recombination)
      out = seq0.slice(0, at) + fr + seq0.slice(Math.min(seq0.length, at + fr.length)); S.stats.dnaSwaps = (S.stats.dnaSwaps || 0) + 1;
    } else if (r() < 0.15) { // rarely, it is stitched in somewhere at random: new genes for the cell
      at = Math.floor(r() * (seq0.length + 1)); out = seq0.slice(0, at) + fr + seq0.slice(at); S.stats.dnaGains = (S.stats.dnaGains || 0) + 1;
    } else return seq0; // eaten for parts
    if (out.length > 20000) out = out.slice(0, 20000);
    return out;
  }

  var heads = null, nexts = null, COND = { light: 0, food: 0, o2: 0, hunger: 0, signal: 0, edge: 0, front: 0, back: 0, nerve: 0 };
  var VMAX_ENZ = 2e-4, HCO3_DH = SPECIES[IDX.HCO3].Hf - SPECIES[IDX.CO2].Hf - WATER.Hf;
  function enzDG(R, A, k, Tk) { // free energy of reaction R in this patch right now (kJ/mol)
    var q = 0, j, e;
    for (j = 0; j < R.si.length; j++) { e = R.si[j]; q -= e[1] * (e[0] < 0 ? LN_DOMIN : e[2] ? 0 : DM.log(act(A[e[0] * N + k]))); }
    for (j = 0; j < R.pi.length; j++) { e = R.pi[j]; q += e[1] * (e[0] < 0 ? LN_DOMIN : e[2] ? 0 : DM.log(act(A[e[0] * N + k]))); }
    if (R.h) q += R.h * DM.log(act(A[IDX.Hp * N + k]));
    return dGT(R.dH, R.dG0, Tk) + RGAS * Tk * q;
  }
  // Where energy and food come from: an hourly tally for the Summary tab. It only adds up what has already happened; nothing in the world reads it.
  // [0 energy from light, 1 energy from reactions, 2 hydrogen made by cells, 3 hydrogen from vents, 4 hydrogen from air and sea,
  //  5 dissolved food let out by colonies, 6 dissolved food from the sea]
  function srcOf(S) { return S._src || (S._src = new Float64Array(7)); }
  // display only, not saved, changes nothing: [energy from light, energy from reactions, dead cells eaten, living cells eaten, nitrogen gas fixed, water made (less water used)]
  function didOf(a) { return a.did || (a.did = new Float64Array(6)); }
  function runEnzymes(S, a, k, EZ, Tk, B, anaer, Pabs, lightUsed) {
    var A = S.A, T = S.T, iHp = IDX.Hp * N, iCO2 = IDX.CO2 * N, iHCO3 = IDX.HCO3 * N;
    for (var z = 0; z < EZ.length; z++) {
      var R = RXP[EZ[z][0]], lev = Math.min(1.5, EZ[z][1]); if (lev <= 0.02) continue;
      var dG = enzDG(R, A, k, Tk), light = false, x, j, e, c, mon = 1, cap = Infinity, usesO2 = false, usesH2 = false, usesDOM = false;
      if (dG >= -DGMIN) { // uphill: only possible when pigment feeds it light ... or, for a v3 enzyme, run backwards if that way is downhill
        if (Pabs > 0) light = true;
        else if (PHYS && R.rev >= 0 && dG > DGMIN) { R = RXP[R.rev]; dG = -dG; }
        else continue;
      }
      for (j = 0; j < R.si.length; j++) {
        e = R.si[j];
        if (e[0] < 0) { usesDOM = true; cap = Math.min(cap, a.D * 0.5 / e[1]); continue; }
        if (e[0] === IDX.O2) usesO2 = true; if (e[0] === IDX.H2) usesH2 = true;
        var have = A[e[0] * N + k]; c = have / VOL_L; mon = Math.min(mon, c / (KM * 0.5 + c)); cap = Math.min(cap, have * 0.4 / e[1]);
      }
      if (R.h < 0) cap = Math.min(cap, (A[iHp + k] + A[iCO2 + k] * 0.4) / -R.h);
      x = VMAX_ENZ * lev * B * DT * mon * (usesH2 && !usesO2 ? anaer : 1);
      if (!light) {
        x *= Math.min(1, (-dG - DGMIN) / 20);
        if (usesDOM) { var need = EBUF * B - a.E; if (need <= 0) continue; x = Math.min(x, need / (ETA_G * -dG)); }
      } else {
        var budget = 0.3 * Pabs - lightUsed, per = Math.max(dG + DGMIN, R.dH, 1);
        if (budget <= 0) continue; x = Math.min(x, budget / per);
      }
      x = Math.min(x, cap); if (!(x > 0)) continue;
      // move the atoms
      for (j = 0; j < R.si.length; j++) { e = R.si[j]; if (e[0] < 0) a.D -= e[1] * x; else A[e[0] * N + k] -= e[1] * x; }
      for (j = 0; j < R.pi.length; j++) { e = R.pi[j]; if (e[0] < 0) a.D += e[1] * x; else A[e[0] * N + k] += e[1] * x; }
      // measured, not assumed: what this colony actually took in and gave off (for its name and the inspector; not saved)
      var io = a.io || (a.io = new Float64Array(NS + 1));
      for (j = 0; j < R.si.length; j++) io[R.si[j][0] < 0 ? NS : R.si[j][0]] -= R.si[j][1] * x;
      for (j = 0; j < R.pi.length; j++) { io[R.pi[j][0] < 0 ? NS : R.pi[j][0]] += R.pi[j][1] * x; if (R.pi[j][0] === IDX.H2) srcOf(S)[2] += R.pi[j][1] * x; }
      S.water += R.w * x; didOf(a)[5] += R.w * x;
      var hq = 0;
      if (R.h > 0) A[iHp + k] += R.h * x;
      else if (R.h < 0) { // acid used: from free H+, the rest by turning CO2 + water into bicarbonate
        var hneed = -R.h * x, hfree = Math.min(hneed, A[iHp + k] * 0.9); A[iHp + k] -= hfree; hneed -= hfree;
        if (hneed > 0) { A[iCO2 + k] -= hneed; S.water -= hneed; A[iHCO3 + k] += hneed; hq = HCO3_DH * hneed; }
      }
      if (!light) { var gm = ETA_G * -dG * x; a.E += gm; srcOf(S)[1] += gm; didOf(a)[1] += gm; T[k] += (-R.dH * x - gm - hq) / CAP; }
      else { T[k] += (-R.dH * x - hq) / CAP; lightUsed += Math.max(0, R.dH * x); didOf(a)[0] += Math.max(0, R.dH * x); }
    }
    return lightUsed;
  }
  var SV = new Float64Array(NSENS), AV = new Float64Array(NACT), HV = new Float64Array(16);
  var HN = new Float64Array(64);
  // REAL LIFE: here one protein is one neuron, and its amino acids directly set what it connects to. Real neurons are whole cells made from
  // thousands of proteins, and their wiring grows as the body develops. It is a shortcut that lets nerves evolve in small genomes.
  // v3.1 learning: a neuron that carries a receptor for the transmitter (a site that holds it) changes its own connection
  // strengths during the colony's life — three-factor plasticity, as dopamine does in real brains: a connection grows stronger
  // when the neurons on both sides were active just before the colony's energy rose (reward), weaker before it fell, and slowly
  // drifts back to what the genes set. Learned changes belong to the colony, are saved with it, and are not inherited.
  var LEARN_RATE = 0.05, LEARN_DECAY = 0.0005, LEARN_MAX = 2;
  function think(NEU, sv, av, a, reward) {
    var nN = Math.min(NEU.length, 64), mem = a.nm, q, n, j;
    if (!mem || mem.length !== nN) { mem = a.nm = []; for (q = 0; q < nN; q++) mem.push(0); }
    var lw = a.lw && a.lw.length === nN ? a.lw : null;
    for (q = 0; q < NACT; q++) av[q] = 0;
    for (n = 0; n < nN; n++) {
      var nn = NEU[n][0], lev = Math.min(1.5, NEU[n][1]), h = 0, L = lw ? lw[n] : null, ni = nn.ins.length;
      for (j = 0; j < ni; j++) h += (nn.ins[j][1] + (L ? L[j] : 0)) * sv[nn.ins[j][0]];
      if (nn.links) for (j = 0; j < nn.links.length; j++) { var src = nn.links[j][0]; if (src < nN) h += (nn.links[j][1] + (L ? L[ni + j] : 0)) * mem[src]; }
      HN[n] = DM.tanh(h) * lev;
      for (j = 0; j < nn.outs.length; j++) av[nn.outs[j][0]] += nn.outs[j][1] * HN[n];
    }
    if (V31 && reward) {   // learning, from what each neuron and its inputs did this minute
      for (n = 0; n < nN; n++) { var nn2 = NEU[n][0]; if (!(nn2.plast > 0)) continue;
        if (!lw) { lw = a.lw = []; for (q = 0; q < nN; q++) lw.push(null); }
        var nl = nn2.ins.length + (nn2.links ? nn2.links.length : 0), W = lw[n] || (lw[n] = []); while (W.length < nl) W.push(0);
        var eta = LEARN_RATE * nn2.plast * reward * HN[n];
        for (j = 0; j < nn2.ins.length; j++) W[j] = Math.max(-LEARN_MAX, Math.min(LEARN_MAX, W[j] * (1 - LEARN_DECAY) + eta * sv[nn2.ins[j][0]]));
        if (nn2.links) for (j = 0; j < nn2.links.length; j++) { var s2 = nn2.links[j][0], pre = s2 < nN ? mem[s2] : 0, k2 = nn2.ins.length + j; W[k2] = Math.max(-LEARN_MAX, Math.min(LEARN_MAX, W[k2] * (1 - LEARN_DECAY) + eta * pre)); }
      }
    }
    for (n = 0; n < nN; n++) mem[n] = HN[n];   // what each neuron felt this minute is remembered for the next
    for (q = 0; q < NACT; q++) av[q] = DM.tanh(av[q]);
  }
  function seeLight(S, kk) { return Math.min(1, DM.log10(1 + (S.light[kk] + S.glow[kk]) / 1e-3) / 6); }   // eyes work on a log scale: starlight to noon sun
  function foodAt(A, kk) { return Math.min(1, Math.max(A[IDX.H2 * N + kk] / VOL_L / 0.002, A[IDX.DOM * N + kk] / VOL_L / 0.05)); }
  // ---- Bodies: what a genome builds. A colony is a population of identical units — single cells, or bodies of 2^D cells ----
  // REAL LIFE: bodies do not grow up here. A genome gives a body size, shape and four regions (front, middle, back, core), and the body exists
  // at once at full size. The size rules (surface shrinking against volume, slower living in larger bodies) follow real patterns.
  function bodyOf(P) {
    var F = P.F, D = F[FI.GLUE] > 0.3 ? Math.min(22, Math.round(1 + 2 * Math.min(1.5, F[FI.GLUE]) + 14 * Math.min(1.5, F[FI.BODY]))) : 0;
    var cells = Math.pow(2, D), elong = Math.min(1, F[FI.ELONG]), wall = Math.min(1, F[FI.WALL]), multi = D >= 3;
    var sf = multi ? Math.min(1, 4.8 * Math.pow(cells, -1 / 3) * (1 + 1.5 * elong) * (wall > 0.3 && elong > 0.3 ? 1.5 : 1)) : 1;   // share of cells on the surface
    var len = 1e-5 * Math.pow(cells, 1 / 3) * (1 + 3 * elong) * (wall > 0.3 && elong > 0.3 ? 3 : 1);                           // body length, m (cells ~10 µm)
    return P.body = { D: D, cells: cells, multi: multi, sf: sf, len: len, kS: multi ? Math.pow(cells, -0.2) : 1, vF: multi ? Math.min(40, Math.pow(cells, 1 / 3)) : 1,
      life: 2 * DAY * Math.pow(cells, 0.25), upright: multi && wall > 0.3 && elong > 0.3 };
  }
  var RF = [new Float64Array(64), new Float64Array(64), new Float64Array(64), new Float64Array(64)], BFV = new Float64Array(64), BEXP = { F: BFV, enz: [], neu: [], cost: 0 };
  var REG = [[1, 1, 0], [1, 0, 0], [1, 0, 1], [0, 0, 0]];   // edge, front, back for: front surface, middle surface, back surface, core
  var EFF_THRUST = [0.6, 0.6, 1.5, 0.1], EFF_FRONT = [1, 0.3, 0.1, 0.05], EFF_CORE = [0.3, 0.3, 0.3, 1];
  function bodyExpress(P, cond, BP) { // each part of the body runs its own switched genes; the body's abilities are where they sit
    if (!P.dynamic || !(P.plan || exprPlan(P)).regional) return expressed(P, cond); // no gene reads where it sits: every part of the body is alike
    var sf = BP.sf, w = [0.15 * sf, 0.7 * sf, 0.15 * sf, 1 - sf], r0, f, cost = 0, order = [0, 2, 3, 1];
    for (var oi = 0; oi < 4; oi++) { r0 = order[oi]; cond.edge = REG[r0][0]; cond.front = REG[r0][1]; cond.back = REG[r0][2];
      var e = expressed(P, cond); RF[r0].set(e.F); cost += w[r0] * e.cost; if (r0 === 1) { BEXP.enz = e.enz.map(function (x) { return [x[0], x[1]]; }); BEXP.neu = e.neu.map(function (x) { return [x[0], x[1]]; }); } }
    for (f = 0; f < NF; f++) BFV[f] = w[0] * RF[0][f] + w[1] * RF[1][f] + w[2] * RF[2][f] + w[3] * RF[3][f];
    function mix(fi, eff) { var num = 0, den = 0; for (var q = 0; q < 4; q++) { num += w[q] * eff[q] * RF[q][fi]; den += w[q] * eff[q]; } BFV[fi] = num / den; }
    BFV[FI.PIG] = (w[0] * RF[0][FI.PIG] + w[1] * RF[1][FI.PIG] + w[2] * RF[2][FI.PIG]) / sf;        // only surface cells see the light
    BFV[FI.E_PHOTO] = (w[0] * RF[0][FI.E_PHOTO] + w[1] * RF[1][FI.E_PHOTO] + w[2] * RF[2][FI.E_PHOTO]) / sf;
    mix(FI.FLAG, EFF_THRUST); mix(FI.SENSE, EFF_FRONT); mix(FI.PRED, EFF_FRONT); mix(FI.DIGEST, EFF_CORE);
    cond.edge = 1; cond.front = 0; cond.back = 0; BEXP.cost = cost; return BEXP;
  }
  // ---- Temperature: every protein has a temperature it works best at ----
  // Proteins richer in the amino acids I, V, Y, W, R, E and L hold their shape at higher temperatures; across real microbes the share of
  // these seven predicts the best growth temperature (Zeldovich et al. 2007). Our genomes are tiny samples of a proteome, so the slope is
  // gentler than the real one (937 °C per unit share) to keep one mutation from moving it by tens of degrees.
  function toptOf(P) {
    if (P.topt !== undefined) return P.topt;
    var n = 0, c = 0, gi, j, pr;
    for (gi = 0; gi < P.genes.length; gi++) { pr = P.genes[gi].prot; for (j = 0; j < pr.length; j++) { n++; var ch = pr.charCodeAt(j); if (ch === 73 || ch === 86 || ch === 89 || ch === 87 || ch === 82 || ch === 69 || ch === 76) c++; } }
    var tC = n ? 25 + 300 * (c / n - 0.39) : 25;
    return P.topt = 273.15 + Math.max(-5, Math.min(105, tC));
  }
  // How fast the cell's chemistry runs at temperature T (1 at its best): about halving for every 10 °C colder (Q10 ≈ 2),
  // and falling off steeply when hotter, as proteins start to unfold.
  // REAL LIFE: the "halves for every 10 C colder" rule is a good average, though each enzyme differs. The whole cell shares one best temperature.
  function tempRate(Tk, topt) { var d = Tk - topt; return d <= 0 ? DM.exp(0.0693 * Math.max(d, -60)) : DM.exp(-(d / 6) * (d / 6)); }
  function isKin(S, g1, g2) { if (g1 === g2) return true; var a = S.geno[g1], b = S.geno[g2]; return !!(a && b && (a.parent === g2 || b.parent === g1 || (a.parent >= 0 && a.parent === b.parent))); }
  var CGX = null, CGY, CGR, CGD, CGN, CGH = null, CGS, CGF, UV_K = 1e-5, GLOWN = null;
  var DH_GLOW = SPECIES[IDX.CO2].Hf + WATER.Hf - SPECIES[IDX.DOM].Hf - SPECIES[IDX.O2].Hf;   // kJ/mol, about −425
  // Add v to a big running total without losing the small change to rounding (Neumaier summation); the lost part is kept in c.
  function acct(arr, c, i, v) { var a0 = arr[i], t = a0 + v; if (Math.abs(a0) >= Math.abs(v)) c[i] += (a0 - t) + v; else c[i] += (v - t) + a0; arr[i] = t; }
  // A full pond: the computer can only follow MAXPOP colonies, but a real pond holds billions of cells. So when it is nearly full,
  // colonies keep growing past the usual size (each one then stands for more cells), and twin colonies — same strain, same spot —
  // are merged now and then into one bigger colony. That frees room for newcomers without making anyone die to make space.
  function mergeColonies(S) {
    var ag = S.agents, n = ag.length, need = n - Math.floor(0.85 * MAXPOP), keep = new Map(), merged = 0;
    for (var i = 0; i < n && merged < need; i++) {
      var a = ag[i]; if (a.dead) continue;
      var P = phx(S, a), BP = P.body || bodyOf(P); if (BP.multi) continue;   // separate many-celled organisms stay separate
      var key = patchOf(a.x, a.y) * 7 + a.att + '|' + a.g + '|' + a.sym, j = keep.get(key);
      if (j === undefined || ag[j].B + a.B > BIG) { keep.set(key, i); continue; }
      var b = ag[j];
      b.B += a.B; b.D += a.D; b.E += a.E;
      if (a.sp) { b.sp = b.sp || []; for (var q = 0; q < a.sp.length; q++) if (b.sp.indexOf(a.sp[q]) < 0) b.sp.push(a.sp[q]); if (b.sp.length > 8) b.sp.splice(0, b.sp.length - 8); }
      a.B = 0; a.D = 0; a.E = 0; a.dead = 1; S.stats.deaths--; merged++;
    }
    S.stats.merged = (S.stats.merged || 0) + merged;
  }
  // Colonies living in the mud (att === 2) run against the top mud layer: while one is being worked out, the top layer and the
  // bottom water cell of its column trade places (both hold 0.125 L), and the light there is dark. Pure exchanges: nothing is lost.
  var MUDL = new Float64Array(NX);
  function mudSwap(S, i) { var kb = FB[i] * NX + i, A = S.A, M = S.mud, t;
    for (var s = 0; s < NS; s++) { t = A[s * N + kb]; A[s * N + kb] = M[s * NX + i]; M[s * NX + i] = t; }
    t = S.light[kb]; S.light[kb] = MUDL[i]; MUDL[i] = t; }
  function lifeStep(S) {
    if (S.step % 60 === 0 && S.agents.length > 0.92 * MAXPOP) mergeColonies(S);
    var bmax = S.agents.length >= 0.95 * MAXPOP ? BIG : BMAX;   // (mutants in a big colony start as a small share of it: always about 0.4 of a normal colony's cells)
    if (!S.lifeSeeded) { if (S.t >= DAY) seedLife(S); else return; }
    var A = S.A, T = S.T, r = S.rand, ag = S.agents, n = ag.length, i, a, k;
    if (!n) return;
    var iCO2 = IDX.CO2 * N, iH2 = IDX.H2 * N, iO2 = IDX.O2 * N, iDOM = IDX.DOM * N, iNH3 = IDX.NH3 * N, iPO4 = IDX.PO4 * N, iH2S = IDX.H2S * N, iCH4 = IDX.CH4 * N, iPOM = IDX.POM * N;
    var iSIG = IDX.SIG * N, iSIG2 = IDX.SIG2 * N, iSIG3 = IDX.SIG3 * N, iN2 = IDX.N2 * N, iVIV = IDX.VIV * N, iFe = IDX.Fe * N, iHp = IDX.Hp * N;
    var anyPred = !!S.hasPred, anyConj = !!S.hasConj, anyComp = !!S.hasComp, CLN = new Map(), CLB = new Map(), CLMOVE = new Map();
    var anyBrain = !!S.hasBrain, nCl = 0, uvOn = 1 - ozoneOf(S), CLTN = new Map(); if (!S.clT) S.clT = new Map();
    if (!GLOWN || GLOWN.length !== N) GLOWN = new Float64Array(N); GLOWN.fill(0);
    if (anyPred || anyConj || anyBrain) { // bucket cells by patch so hunters and gene-swappers can find neighbors
      if (!heads) { heads = new Int32Array(N); } heads.fill(-1); nexts = new Int32Array(n);
      for (i = n - 1; i >= 0; i--) { k = patchOf(ag[i].x, ag[i].y); nexts[i] = heads[k]; heads[k] = i; }
    }
    virusStep(S);
    var births = [];
    var swapCol = -1;
    for (i = 0; i < n; i++) {
      if (swapCol >= 0) { mudSwap(S, swapCol); swapCol = -1; }
      a = ag[i]; S._cur = a; if (a.dead) continue;
      var P = phx(S, a); k = patchOf(a.x, a.y);
      if (a.att === 2) { swapCol = k % NX; mudSwap(S, swapCol); }
      if (a.rest) {   // v3.3: a resting cell — shut down, waiting for what it lacked to come back
        var Fr = P.F, fPw = A[iPO4 + k] / VOL_L, fNw = A[iNH3 + k] / VOL_L;
        var okR = fPw / (0.0002 + fPw) * (0.02 + 0.98 * Math.min(1, Fr[FI.T_PO4])) > 0.12 && (fNw / (0.002 + fNw) * Math.min(1, Fr[FI.T_NH3]) > 0.12 || fNw > 0.01)
          && ((A[iH2 + k] / VOL_L > 0.0005 && (Fr[FI.E_CHEMO] > 0.3 || Fr[FI.E_METH] > 0.3)) || A[iDOM + k] / VOL_L > 0.01 || (Fr[FI.PIG] > 0.3 && S.light[k] > 30));
        if (okR && r() < DT / (0.75 * DAY)) { a.rest = 0;   // better conditions have to last: waking takes most of a day on average
          a.idle = 0; S.stats.woke = (S.stats.woke || 0) + 1; }
        else { var ru = Math.min(a.E, M0 * 0.01 * a.B * DT); a.E -= ru; T[k] += ru / CAP;   // about 1% of normal upkeep
          // dormancy does not last: damage builds up with nothing to repair it. Most resting cells are lost within about a pond year and none outlasts
          // four; a cell wall (as in bacterial spores) stretches that to about four years on average and twelve at most.
          var wl = Math.min(1, Fr[FI.WALL]);
          if (a.rest < 2) a.rest = S.t; if (S.t - a.rest > (4 + 8 * wl) * YEAR || r() < DT / ((1 + 3 * wl) * YEAR)) { S.stats.restLost = (S.stats.restLost || 0) + 1; kill(S, a, k, 'died'); continue; }
          continue; }
      }
      // Each colony is a population of identical units: single cells, or many-celled bodies built by the same genes.
      var BP = P.body || bodyOf(P), B = a.B * BP.kS, c, x, rel, need;   // bigger bodies run slower per gram (Kleiber's law)
      var o2 = A[iO2 + k] / VOL_L, anaer = 1 / (1 + o2 / 0.003);
      var acc = BP.sf, edge = true;   // food, gases and light reach a body only through its surface
      var hasBrain = anyBrain && P.neu && P.neu.length > 0;
      if (P.dynamic || hasBrain) { // gene switches and neurons read the surroundings
        COND.light = Math.min(1, S.light[k] / 300); COND.o2 = Math.min(1, o2 / 0.002);
        COND.food = Math.min(1, Math.max(A[iH2 + k] / VOL_L / 0.002, A[iDOM + k] / VOL_L / 0.05));
        COND.hunger = Math.max(0, Math.min(1, 1 - a.E / (EBUF * B))); COND.signal = Math.min(1, A[iSIG + k] / VOL_L / 0.005);
        COND.edge = 1; COND.front = 0; COND.back = 0;
        COND.nerve = 0; if (PHYS && a.nm && P.neu && P.neu.length) { var nv = 0; for (var nq2 = 0; nq2 < P.neu.length && nq2 < a.nm.length; nq2++) { var ou = P.neu[nq2][0].outs; for (var oq = 0; oq < ou.length; oq++) if (ou[oq][0] === 13) nv += ou[oq][1] * a.nm[nq2]; } COND.nerve = Math.max(0, DM.tanh(nv)); }
      }
      var EP = BP.multi ? bodyExpress(P, COND, BP) : expressed(P, COND), F = EP.F, brain = hasBrain && EP.neu && EP.neu.length ? EP.neu : null, BA = null;
      if (brain) { // senses -> neurons -> actions
        var myC = BP.cells, nPrey = 0, nThreat = 0, nKin = 0, nTouch = 0;
        for (var q5 = heads[k]; q5 >= 0; q5 = nexts[q5]) { var o5 = ag[q5]; if (q5 === i || o5.dead) continue; nTouch++;
          var P5 = phx(S, o5), oc = (P5.body || bodyOf(P5)).cells;
          if (isKin(S, a.g, o5.g)) nKin++; else if (oc <= Math.max(1, myC / 2)) nPrey++; else if (oc >= myC && P5.F[FI.PRED] > 0.15) nThreat++; }
        SV[0] = 1; SV[1] = seeLight(S, k); SV[2] = COND.food; SV[3] = COND.o2; SV[4] = COND.hunger; SV[5] = COND.signal;
        SV[6] = Math.min(1, nPrey / 3); SV[7] = Math.min(1, nThreat); SV[8] = Math.min(1, nKin / 3); SV[9] = a.y / H; SV[10] = BP.sf;
        // senses that tell direction need a sensing protein: compare the patch in front of the cell with the one behind it
        if (F[FI.SENSE] > 0.1) {
          var cx0 = DM.cos(a.dir) * DX, cy0 = DM.sin(a.dir) * DX, kf = patchOf(a.x + cx0, a.y + cy0), kb = patchOf(a.x - cx0, a.y - cy0), sens = Math.min(1, F[FI.SENSE]);
          SV[11] = sens * DM.tanh((foodAt(A, kf) - foodAt(A, kb)) * 3);
          SV[12] = F[FI.PIG] > 0.1 ? sens * DM.tanh(DM.log((1e-3 + S.light[kf] + S.glow[kf]) / (1e-3 + S.light[kb] + S.glow[kb])) / 2.3) : 0;     // an eyespot: pigment that shades a sensor
          SV[16] = sens * DM.tanh((A[iSIG + kf] - A[iSIG + kb]) / VOL_L / 0.001);
          SV[18] = sens * DM.tanh((A[iO2 + kf] - A[iO2 + kb]) / VOL_L / 0.0005);
        } else { SV[11] = 0; SV[12] = 0; SV[16] = 0; SV[18] = 0; }
        SV[13] = Math.min(1, nTouch / 6); SV[14] = Math.min(1, A[iSIG2 + k] / VOL_L / 0.005); SV[15] = Math.min(1, A[iSIG3 + k] / VOL_L / 0.005);
        SV[17] = BP.D / 22; SV[19] = r() < 0.5 ? 0 : 1;
        if (PHYS) { var sg = F[FI.SENSE] > 0.1, kf2 = sg ? patchOf(a.x + DM.cos(a.dir) * DX, a.y + DM.sin(a.dir) * DX) : k, kb2 = sg ? patchOf(a.x - DM.cos(a.dir) * DX, a.y - DM.sin(a.dir) * DX) : k;
          for (var sm = 0; sm < SMELL.length; sm++) { var ix = IDX[SMELL[sm][0]] * N, here = A[ix + k] / VOL_L;   // mM
            SV[SMELL[sm][1]] = sg ? Math.min(1, F[FI.SENSE]) * DM.tanh((A[ix + kf2] - A[ix + kb2]) / VOL_L / (0.05 * here + 1e-4)) : here / (here + 0.05); } }
        if (V31) {   // directional light: brightness in four directions relative to heading; what a pigment patch on that side would see
          var pigW = [0, 0, 0, 0];
          if (BP.multi) { var useR = EP === BEXP; for (var dq = 0; dq < 4; dq++) { var Rr = useR ? RF[dq === 0 ? 0 : dq === 3 ? 2 : 1] : F; pigW[dq] = Math.min(1, 1.5 * Rr[FI.PIG]); } }
          else if (F[FI.SENSE] > 0.1 && F[FI.PIG] > 0.1) pigW[0] = Math.min(1, F[FI.PIG]) * Math.min(1, F[FI.SENSE]);   // a single cell's eyespot looks one way
          if (pigW[0] + pigW[1] + pigW[2] + pigW[3] > 0) {
            var br = [0, 0, 0, 0], mean = 0;
            for (var dq2 = 0; dq2 < 4; dq2++) { var ang = a.dir + [0, -Math.PI / 2, Math.PI / 2, Math.PI][dq2], ca = DM.cos(ang) * DX, sa = DM.sin(ang) * DX, bsum = 0;
              for (var ds = 1; ds <= 3; ds++) { var kd = patchOf(a.x + ca * ds, Math.max(0, Math.min(H - 1e-6, a.y + sa * ds))), shade = 0;
                for (var q8 = heads[kd]; q8 >= 0; q8 = nexts[q8]) { if (q8 !== i) shade += ag[q8].B; }
                bsum += (1e-3 + S.light[kd] + 3 * S.glow[kd]) / (1 + shade / (5 * B0)) / ds; }
              br[dq2] = bsum; mean += bsum / 4; }
            for (dq2 = 0; dq2 < 4; dq2++) SV[29 + dq2] = pigW[dq2] * DM.tanh(DM.log(br[dq2] / mean) / 0.7);
          } else { SV[29] = 0; SV[30] = 0; SV[31] = 0; SV[32] = 0; }
        }
        var rwd = 0; if (V31) { if (a.pe !== undefined) rwd = DM.tanh((a.E - a.pe) / (EBUF * B * 0.02 + 1e-12)); a.pe = a.E; }   // reward: did its energy reserve rise since last minute?
        think(brain, SV, AV, a, rwd); BA = AV;
      }
      // --- bioluminescence: organics + O2 -> CO2 + H2O, with part of the energy leaving as light ---
      a.gl = 0;
      if (F[FI.LUX] > 0 && a.D > 0) {
        var want3 = BA ? Math.max(0, BA[12]) : 1;   // without neurons a light-maker just glows; with them it can flash
        x = Math.min(5e-5 * F[FI.LUX] * want3 * B * DT, a.D * 0.2, A[iO2 + k] * 0.3);
        if (x > 0) {
          a.D -= x; A[iO2 + k] -= x; A[iCO2 + k] += x; S.water += x;
          var eL = -DH_GLOW * x, lightJ = 0.35 * eL;            // about a third of the energy comes out as light (real luciferases: 0.1–0.4)
          T[k] += eL / CAP;                                      // the light is soon absorbed by the water: it all ends as heat here
          GLOWN[k] += lightJ / DT / (DX * DX); a.gl = lightJ / DT / (DX * DX);
          if (!S.firsts.glow && F[FI.LUX] >= 0.3) { S.firsts.glow = 1; log(S, 'Bioluminescence: a cell burns food with oxygen to make its own light for the first time.', 'first'); }
        }
      }
      // --- energy & carbon gathering ---
      var Tk = T[k], lnCO2 = DM.log(act(A[iCO2 + k])), lnH2 = DM.log(act(A[iH2 + k])), dG, gm, topt = toptOf(P), tf = tempRate(Tk, topt), Bt = B * tf;
      if (!PHYS && F[FI.E_CHEMO] > 0) { // CO2 + 2H2 -> organics (acetogen-like): runs only while it releases free energy
        dG = dGT(DH_CHEMO, DG_CHEMO, Tk) + RGAS * Tk * (LN_DOMIN - lnCO2 - 2 * lnH2);
        if (dG < -DGMIN) {
          c = A[iH2 + k] / VOL_L;
          x = 2e-4 * F[FI.E_CHEMO] * acc * Bt * DT * c / (KM * 0.5 + c) * anaer * Math.min(1, (-dG - DGMIN) / 20);
          x = Math.min(x, A[iH2 + k] * 0.4 / 2, A[iCO2 + k] * 0.4);
          if (x > 0) { A[iH2 + k] -= 2 * x; A[iCO2 + k] -= x; a.D += x; S.water += x; gm = ETA_G * -dG * x; a.E += gm; T[k] += (-DH_CHEMO * x - gm) / CAP; }
        }
      }
      if (!PHYS && F[FI.E_METH] > 0) { // CO2 + 4H2 -> CH4 + 2H2O
        dG = dGT(DH_METH, DG_METH, Tk) + RGAS * Tk * (DM.log(act(A[iCH4 + k])) - lnCO2 - 4 * lnH2);
        if (dG < -DGMIN) {
          c = A[iH2 + k] / VOL_L;
          x = 2e-4 * F[FI.E_METH] * acc * Bt * DT * c / (KM * 0.5 + c) * anaer * Math.min(1, (-dG - DGMIN) / 20);
          x = Math.min(x, A[iH2 + k] * 0.4 / 4, A[iCO2 + k] * 0.4);
          if (x > 0) { A[iH2 + k] -= 4 * x; A[iCO2 + k] -= x; A[iCH4 + k] += x; S.water += 2 * x; gm = ETA_G * -dG * x; a.E += gm; T[k] += (-DH_METH * x - gm) / CAP; }
        }
      }
      var Pabs = 0, lightUsed = 0;
      var kL = a.att === 1 && BP.upright ? patchOf(a.x, a.y - BP.len) : k;   // an upright frond holds its leaves up in brighter water
      if (F[FI.PIG] > 0 && S.light[kL] > 0) { // light: water-splitting photosynthesis, or just a light pump
        Pabs = S.light[kL] * ASPEC * Math.min(1, F[FI.PIG]) * acc * B * DT;
        var ph = PHYS ? 0 : Math.min(F[FI.E_PHOTO], F[FI.PIG]);
        var dGp = dGT(DH_PHOTO, DG_PHOTO, Tk) + RGAS * Tk * (LN_DOMIN + DM.log(act(A[iO2 + k])) - lnCO2);
        x = ph > 0 ? Math.min(0.3 * Pabs / Math.max(100, dGp) * Math.min(1, ph) * tf, A[iCO2 + k] * 0.4) : 0;
        var gain = (ph > 0 ? 0.2 : 0.05) * Pabs;
        T[k] -= Pabs / CAP;                                  // light that would have warmed the water
        if (x > 0) { A[iCO2 + k] -= x; S.water -= x; a.D += x; A[iO2 + k] += x; }
        a.E += gain; srcOf(S)[0] += gain; didOf(a)[0] += gain; T[k] += (Pabs - gain - DH_PHOTO * x) / CAP; lightUsed = gain + Math.max(0, DH_PHOTO * x);
      }
      // --- enzymes: each runs one reaction from the library, chosen by its binding pockets ---
      var EZ = EP.enz; if (EZ && EZ.length) lightUsed = runEnzymes(S, a, k, EZ, Tk, Bt * acc, anaer, Pabs, lightUsed);
      if (F[FI.T_DOM] > 0) { c = A[iDOM + k] / VOL_L; x = Math.min(1e-4 * F[FI.T_DOM] * acc * Bt * DT * c / (KM + c), A[iDOM + k] * 0.4); if (x > 0) { A[iDOM + k] -= x; a.D += x; if (PHYS) { var ioT = a.io || (a.io = new Float64Array(NS + 1)); ioT[IDX.DOM] -= x; } } }
      // v3: leakage. Small organic molecules seep out through the membrane, as real microbes release a few % of the carbon they fix
      // (exudation) — food for organic-eaters. About 2e-6 of the store a second (~0.7% an hour); a tough membrane halves it.
      if (PHYS && a.D > 0) { x = a.D * LEAK * DT * (1 - 0.5 * Math.min(1, F[FI.MEMB])); a.D -= x; A[iDOM + k] += x; srcOf(S)[5] += x; var ioL = a.io || (a.io = new Float64Array(NS + 1)); ioL[IDX.DOM] += x; }
      if (F[FI.DIGEST] > 0) { c = A[iPOM + k] / VOL_L; x = Math.min(1e-4 * F[FI.DIGEST] * Math.max(acc, BP.multi ? 0.3 : 1) * Bt * DT * c / (KM + c), A[iPOM + k] * 0.4); if (x > 0) { A[iPOM + k] -= x; digestInto(S, a, k, x); didOf(a)[2] += x; } }
      // --- burn stored sugar for energy when the reserve is low ---
      if (a.E < EBUF * B && a.D > 0) {
        need = EBUF * B - a.E;
        if (!PHYS && F[FI.E_RESP] > 0 && o2 > 0) {
          dG = dGT(DH_RESP, DG_RESP, Tk) + RGAS * Tk * (lnCO2 - LN_DOMIN - DM.log(act(A[iO2 + k])));
          if (dG < -DGMIN) {
            x = Math.min(need / (ETA_G * -dG), a.D, A[iO2 + k] * 0.4, 3e-4 * F[FI.E_RESP] * Bt * DT);
            if (x > 0) { a.D -= x; A[iO2 + k] -= x; A[iCO2 + k] += x; S.water += x; gm = ETA_G * -dG * x; a.E += gm; T[k] += (-DH_RESP * x - gm) / CAP; need -= gm; }
          }
        }
        if (!PHYS && need > 0 && F[FI.E_FERM] > 0) { // 2 organics -> CO2 + CH4 (acetate-splitting)
          dG = dGT(DH_FERM, DG_FERM, Tk) + RGAS * Tk * (lnCO2 + DM.log(act(A[iCH4 + k])) - 2 * LN_DOMIN);
          if (dG < -DGMIN) {
            x = Math.min(need / (ETA_G * -dG), a.D / 2, 2e-4 * F[FI.E_FERM] * Bt * DT);
            if (x > 0) { a.D -= 2 * x; A[iCO2 + k] += x; A[iCH4 + k] += x; gm = ETA_G * -dG * x; a.E += gm; T[k] += (-DH_FERM * x - gm) / CAP; }
          }
        }
      }
      // REAL LIFE: the cost of each gene in use is chosen. That it costs something is real, and it is why unused abilities tend to be lost.
      // --- upkeep (protein turnover etc.): bigger, busier genomes cost more ---
      var upkeep = M0 * (1 + EP.cost / 400 + F[FI.FLAG] * 0.5 + 0.03 * (P.glen || 5000) / 5000) * B * DT * (Tk > topt ? 1 + 4 * (1 - tf) : Math.max(0.25, tf)), starving = false;   // cold slows upkeep; heat costs repairs
      // --- signaling: stored sugar turned into signal molecules and released ---
      if (F[FI.SIG_MAKE] > 0 && a.D > 0) {
        x = Math.min(2e-5 * F[FI.SIG_MAKE] * (BA ? Math.max(0, 1 + 2 * BA[5]) : 1) * B * DT, a.D * 0.2);
        if (x > 0) { a.D -= x; A[iSIG + k] += x; var sc2 = Math.min(a.E, 10 * x); a.E -= sc2; T[k] += sc2 / CAP; }
        if (BA) for (var sg2 = 0; sg2 < 2; sg2++) { var want2 = BA[10 + sg2]; if (want2 <= 0) continue;   // the other two signals are sent only when the neurons say so
          x = Math.min(4e-5 * F[FI.SIG_MAKE] * want2 * B * DT, a.D * 0.2); if (!(x > 0)) continue;
          if (!S.firsts['sig' + (sg2 + 2)]) { S.firsts['sig' + (sg2 + 2)] = 1; log(S, sg2 ? 'Scent marks: a cell lays down the long-lasting signal 3 for the first time.' : 'Alarm calls: a cell sends the short-lived signal 2 for the first time.', 'first'); }
          a.D -= x; A[(sg2 ? iSIG3 : iSIG2) + k] += x; var sc3 = Math.min(a.E, 10 * x); a.E -= sc3; T[k] += sc3 / CAP; }
      }
      if (a.E >= upkeep) { a.E -= upkeep; T[k] += upkeep / CAP; } else { T[k] += a.E / CAP; a.E = 0; starving = true; }
      // --- nitrogen fixation: N2 + 1.5 organics + 1.5 H2O -> 2 NH3 + 1.5 CO2, paid for with about 16 ATP per N2 ---
      // Nitrogenase is wrecked by oxygen; an oxygen shield protects it partly. Only worth running when ammonia is scarce.
      if (F[FI.FIX] > 0.1 && !starving && a.D > 0 && a.B < bmax) {
        var nNeed = 0.2 * 1.2e-4 * Bt * DT - A[iNH3 + k] * 0.4, oxk = anaer + (1 - anaer) * 0.5 * Math.min(1, F[FI.OXPROT]);
        if (nNeed > 0) {
          x = Math.min(nNeed / 2, 4e-5 * Math.min(1.5, F[FI.FIX]) * Bt * DT * oxk, A[iN2 + k] * 0.4, a.D / 1.5, Math.max(0, a.E - 0.3 * EBUF * B) / E_FIX);
          if (x > 0) {
            didOf(a)[4] += x; A[iN2 + k] -= x; a.D -= 1.5 * x; S.water -= 1.5 * x; A[iNH3 + k] += 2 * x; A[iCO2 + k] += 1.5 * x;
            a.E -= E_FIX * x; T[k] += (E_FIX * x - DH_FIX * x) / CAP;
            if (!S.firsts.fix) { S.firsts.fix = 1; log(S, 'Nitrogen fixation: a cell pulls nitrogen out of the air and turns it into ammonia for the first time — life is no longer limited to the ammonia the vents give.', 'first'); }
          }
        }
      }
      // --- growth: sugar + nitrogen + phosphorus + sulfur + energy -> biomass ---
      // display only: what is holding this colony's growth back (tallied each hour for the readings card; changes nothing)
      var LA = S._limAcc || (S._limAcc = { n: 0, food: 0, energy: 0, N: 0, P: 0, S: 0, none: 0 }); LA.n++;
      var idleNow = starving || a.D <= 0;   // v3.3: a colony that cannot grow for a while shuts down into a resting cell
      if (starving || a.D <= 0) { if (starving) LA.energy++; else LA.food++; }
      else if (a.B >= bmax) LA.none++;
      if (!starving && a.D > 0 && a.B < bmax) {
        var fN = A[iNH3 + k] / VOL_L, fP = A[iPO4 + k] / VOL_L;
        // v3.3: phosphate from iron-phosphate grains. When dissolved phosphate is scarce, a cell with a phosphate pump releases acid
        // onto vivianite grains it touches and takes up the phosphate they free (as many real soil and mud microbes do). It costs energy.
        if (fP < 0.0002 && F[FI.T_PO4] > 0.3 && A[iVIV + k] > 0 && A[iHp + k] > 0) {
          var xs = Math.min(0.002 * 1.2e-4 * Bt * DT, A[iVIV + k] * 0.02, A[iHp + k] / 4, Math.max(0, a.E - 0.3 * EBUF * B) / E_SOL) * Math.min(1, F[FI.T_PO4]);
          if (xs > 0) { A[iVIV + k] -= xs; A[iHp + k] -= 4 * xs; A[iFe + k] += 3 * xs; A[iPO4 + k] += 2 * xs; S.water += 8 * xs; a.E -= E_SOL * xs; T[k] += (E_SOL - H_SOL) * xs / CAP; fP = A[iPO4 + k] / VOL_L;
            if (!S.firsts.solP) { S.firsts.solP = 1; log(S, 'Phosphate from rock: a cell dissolves iron-phosphate grains with acid to get at the phosphate locked inside.', 'first'); } }
        }
        // Without a pump: only uncharged NH3 slips through the membrane, and at pond pH almost all ammonia is charged NH4+ (pKa 9.25),
        // so the leak is large only in alkaline water or when ammonia is plentiful. Phosphate is always charged: barely any gets in unaided.
        var hM = Math.max(1e-12, A[IDX.Hp * N + k] / VOL_L * 1e-3), nh3 = fN / (1 + hM / 5.62e-10);
        var nut = Math.min(Math.min(1, fN / (0.002 + fN) * Math.min(1, F[FI.T_NH3]) + Math.min(1, nh3 / 0.01)), fP / (0.0002 + fP) * (0.02 + 0.98 * Math.min(1, F[FI.T_PO4])));
        var g = 1.2e-4 * Bt * DT * nut;
        { var g0 = 1.2e-4 * Bt * DT, tN = Math.min(1, fN / (0.002 + fN) * Math.min(1, F[FI.T_NH3]) + Math.min(1, nh3 / 0.01)), tP = fP / (0.0002 + fP) * (0.02 + 0.98 * Math.min(1, F[FI.T_PO4])),
            lim = [['N', tN], ['P', tP], ['S', g0 > 0 ? A[iH2S + k] * 0.4 / 0.01 / g0 : 1], ['food', g0 > 0 ? a.D / g0 : 1], ['energy', g0 > 0 ? Math.max(0, (a.E - 0.3 * EBUF * B) / EC) / g0 : 1]].sort(function (x, y) { return x[1] - y[1]; })[0];
          if (lim[1] < 0.8) LA[lim[0]]++; else LA.none++; }
        if (F[FI.REST] > 0) g *= 1 - 0.05 * Math.min(1, F[FI.REST]);   // the price: a few ribosomes are always clamped shut
        g = Math.min(g, a.D, Math.max(0, (a.E - 0.3 * EBUF * B) / EC), A[iNH3 + k] * 0.4 / 0.2, A[iPO4 + k] * 0.4 / 0.02, A[iH2S + k] * 0.4 / 0.01, bmax - a.B);
        if (g < REST_SLOW * 1.2e-4 * Bt * DT) idleNow = true;   // v3.3: hardly growing, for whatever reason (food, energy, phosphate, nitrogen)
        if (g > 0) {
          a.D -= g; A[iNH3 + k] -= 0.2 * g; A[iPO4 + k] -= 0.02 * g; A[iH2S + k] -= 0.01 * g; S.water += 0.5 * g; a.B += g;
          if (PHYS) { var nuT = a.nu || (a.nu = new Float64Array(3)); nuT[0] += 0.2 * g; nuT[1] += 0.02 * g; nuT[2] += 0.01 * g; }   // building materials taken in (display only, not saved)
          a.E -= EC * g; T[k] += (EC * g - DH_BIO * g) / CAP;
        }
      }
      // REAL LIFE: hunters and prey meet if they are in the same 5 cm square; there is no chase inside it.
      // --- feeding on others: a hunter bites off part of a smaller population (whole colonies are not swallowed at once) ---
      if (anyPred && F[FI.PRED] > 0.15 && (!BA || BA[4] > -0.3) && r() < 0.3 * Math.min(1, F[FI.PRED]) * (BA ? 1 + Math.max(0, BA[4]) : 1)) {
        var cnt = 0, pick = -1, pack = 1;
        if (BA && BA[4] > 0.3) { // hunting together: related hunters here let a pack take bigger prey
          for (var q6 = heads[k]; q6 >= 0; q6 = nexts[q6]) { var h6 = ag[q6]; if (q6 !== i && !h6.dead && isKin(S, a.g, h6.g) && phx(S, h6).F[FI.PRED] > 0.15 && phx(S, h6).neu.length) pack++; }
        }
        var maxPrey = Math.max(1, BP.cells / 2) * pack;
        for (var q = heads[k]; q >= 0; q = nexts[q]) { var pr = ag[q]; if (q === i || pr.dead || pr.g === a.g) continue; var Pq = phx(S, pr); if ((Pq.body || bodyOf(Pq)).cells <= maxPrey) { cnt++; if (r() * cnt < 1) pick = q; } }
        if (pick >= 0) {
          var prey = ag[pick], Pp = phx(S, prey), pf = Pp.F, preyC = (Pp.body || bodyOf(Pp)).cells;
          if (r() < 0.8 * (1 - 0.7 * Math.min(1, pf[FI.MEMB])) * (pf[FI.PRED] > F[FI.PRED] ? 0.3 : 1) * (1 - 0.6 * Math.min(1, pf[FI.WALL]))) {
            var bite = Math.min(prey.B * 0.5, 4e-4 * Math.min(1.5, F[FI.PRED]) * B * DT * pack);
            if (pack > 1 && preyC > Math.max(1, BP.cells / 2)) { S.stats.packKills = (S.stats.packKills || 0) + 1; if (!S.firsts.pack) { S.firsts.pack = 1; log(S, 'Pack hunting: ' + pack + ' related hunters bring down prey bigger than any of them could alone.', 'first'); } }
            if (prey.B - bite < B0 * 0.02) bite = prey.B;   // the last of them
            var fr = bite / prey.B, dD = prey.D * fr, dE = prey.E * fr;
            if (!BP.multi && preyC === 1 && F[FI.HOST] > 0.2 && a.sym < 0 && prey.sym < 0 && r() < 0.15 * Math.min(1, F[FI.HOST]) && a.B + bite < bmax) {
              // endosymbiosis: the swallowed cells are not digested — they live on inside as partners
              a.sym = prey.g; a.B += bite; a.D += dD; a.E += dE; a.P = null; S.stats.captures = (S.stats.captures || 0) + 1;
              if (!S.firsts.endo) { S.firsts.endo = 1; log(S, 'Endosymbiosis: a cell swallows another and keeps it alive inside as a partner — the kind of merger that gave Earth its complex cells.', 'first'); }
            } else { didOf(a)[3] += bite; digestInto(S, a, k, bite); a.D += dD; a.E += dE * 0.5; T[k] += dE * 0.5 / CAP; }
            prey.B -= bite; prey.D -= dD; prey.E -= dE;
            if (prey.B <= 0) { prey.B = 0; prey.D = 0; prey.E = 0; prey.dead = 2; S.stats.eaten++; prey.why = 'eaten'; noteDeath(S, 'eaten', prey.x, prey.y); }
          }
        }
      }
      // --- ageing: in a many-celled population, old bodies die all the time and fall as dead matter ---
      if (BP.multi) { var lost = a.B * DT / BP.life; a.B -= lost; A[iPOM + k] += lost; var lD = a.D * DT / BP.life; a.D -= lD; A[iDOM + k] += lD; srcOf(S)[5] += lD; }
      // REAL LIFE: these chances of dying are chosen, not measured. The harm from ultraviolet rises with the cube of the light only so that it is
      // strong at noon near the surface and fades quickly with depth, as ultraviolet does.
      // --- dangers ---
      var hazard = 1.5e-6, hzO = Math.min(5e-4, (o2 / 0.002) * 6e-5) * (1 - Math.min(1, F[FI.OXPROT])), hzU = 0;   // background (viruses, grazing); oxygen poisoning
      if (starving) hazard += 1e-4;
      // v3.3: resting has to evolve. In a colony that carries a hibernation factor, time without useful growth builds up (six times faster once its
      // energy is gone). When it runs out, now and then a small share of the cells shuts down in time; the rest of the colony dies.
      if (idleNow && F[FI.REST] > 0.3 && !BP.multi && a.B < bmax) { a.idle = (a.idle || 0) + (starving ? 6 : 1) * DT;
        if (a.idle > REST_AFTER) { a.idle = 0;
          if (r() < REST_ODDS * Math.min(1, F[FI.REST])) { var lose = 1 - REST_KEEP * Math.min(1, F[FI.REST]), dBr = a.B * lose;
            A[iPOM + k] += dBr; A[iDOM + k] += a.D * lose; T[k] += a.E * lose / CAP; a.B -= dBr; a.D -= a.D * lose; a.E -= a.E * lose;
            a.rest = S.t; S.stats.rested = (S.stats.rested || 0) + 1; continue; } } }
      else if (a.idle) a.idle = Math.max(0, a.idle - DT);
      hazard += hzO;
      if (uvOn) { var lf0 = S.light[k] / 1000; hzU = BP.sf * UV_K * uvOn * lf0 * lf0 * lf0 * (1 - 0.7 * Math.min(1, F[FI.MEMB])) * (1 - 0.5 * Math.min(1, F[FI.PIG])); hazard += hzU; } // ultraviolet near the surface
      if (r() < hazard * DT) { var hzS = starving ? 1e-4 : 0; kill(S, a, k, hzS >= hzO && hzS >= hzU && hzS > 0 ? 'starved' : hzO >= hzU && hzO > 1.5e-6 ? 'oxygen' : hzU > 1.5e-6 ? 'uv' : 'died'); continue; }
      // --- movement: currents, eddies, sinking, swimming, convection, sticking ---
      if (BA && BA[6] < -0.5 && a.att) a.att = 0;   // let go of the floor
      if (!a.att) {
        var ii = k % NX, jj = (k / NX) | 0;
        var u = 0.5 * (UF[k] + UF[jj * NX + (ii + 1) % NX]), v = 0.5 * (VF[jj * NX + ii] + VF[(jj + 1) * NX + ii]);
        var senseF = F[FI.SENSE], pigF = F[FI.PIG];
        // swimming speed grows with body length (a cell swims ~10 lengths a second; bodies of many cells far faster), walls slow it
        var sw = 5e-5 * Math.min(1.5, F[FI.FLAG]) * BP.vF * (1 - 0.5 * Math.min(1, F[FI.WALL])) * (BA ? Math.max(0, 1 + BA[0] + Math.max(0, BA[3]) * SV[7]) : 1), dx = u * DT + gauss(S) * EDDY / Math.sqrt(BP.vF), dy = v * DT + gauss(S) * EDDY / Math.sqrt(BP.vF) + 2e-6 * DT * BP.vF;
        if (sw > 0) {
          // REAL LIFE: a bacterium is too small to compare places 5 cm apart. It swims, notices whether things are improving, and turns if they
          // are not. Steering toward the better neighboring square gives the same result over a whole colony.
          if (senseF > 0.1) { // steer up a gradient: by instinct (light if it has pigment, else food) or as its neurons decide
            var up = jj > 0 ? k - NX : k, dn = jj < NY - 1 ? k + NX : k, lf = jj * NX + (ii + NX - 1) % NX, rt = jj * NX + (ii + 1) % NX;
            var fbase = F[FI.E_RESP] > 0.2 ? iO2 : (F[FI.E_CHEMO] + F[FI.E_METH] > 0.2 || (EP.enz && EP.enz.length) ? iH2 : iDOM);
            var wF = BA ? BA[1] : (pigF > 0.2 ? 0 : 1), wL = BA ? BA[2] : (pigF > 0.2 ? 1 : 0);
            var gx = 0, gy = 0;
            if (wF) { var fs = function (kk) { return A[fbase + kk]; }, gfx = fs(rt) - fs(lf), gfy = fs(dn) - fs(up), gfn = DM.hypot(gfx, gfy) || 1; gx += wF * gfx / gfn; gy += wF * gfy / gfn; }
            if (wL) { var glx = S.light[rt] - S.light[lf], gly = S.light[dn] - S.light[up], gln = DM.hypot(glx, gly) || 1; gx += wL * glx / gln; gy += wL * gly / gln; }
            if (gx !== 0 || gy !== 0) { var want = DM.atan2(gy, gx); a.dir += DM.sin(want - a.dir) * Math.min(1, senseF) * 0.8; }
          }
          if (BA && BA[3] > 0.3 && SV[7] > 0) a.dir += Math.PI * 0.5 + r() * Math.PI;   // flee: dart off in a new direction
          if (BA) a.dir += 0.8 * (Math.max(0, BA[9]) - Math.max(0, BA[8]));                // steer: turn left or right
          a.dir += gauss(S) * 0.6; dx += DM.cos(a.dir) * sw * DT; dy += DM.sin(a.dir) * sw * DT;
        }
        if (jj > 0) { var dT = T[k] - T[k - NX]; if (dT > 0.01 && r() < Math.min(0.3, dT)) dy -= DX; }
        var ox = a.x; a.x += dx; a.y += dy;
        if (a.x < 0) a.x += L; if (a.x >= L) a.x -= L;
        if (a.y < 0.002) a.y = 0.004 - a.y;
        var fy = H; if (TERR) { fy = floorY(a.x); if (a.y > fy - 0.002 && floorY(ox) > fy) { a.x = ox; fy = floorY(ox); } }   // a wall of rock: bump off it
        if (a.y > fy - 0.002) { a.y = fy - 0.002; if (F[FI.ADH] > 0.25 && r() < F[FI.ADH] * (BA && BA[6] > 0.3 ? 2 : 1)) a.att = 1;
          else if (F[FI.FLAG] < 0.3 && r() < 0.004) { a.att = 2; a.y = fy + 0.004 + r() * (LTH[0] - 0.008);   // settled cells get buried in the soft top mud
            if (!S.firsts.mudLife) { S.firsts.mudLife = 1; log(S, 'Life in the mud: settled colonies are buried and start living on the mud\'s own chemistry, in the dark.', 'first', a.x, fy); } } }
      } else if (a.att === 2) {   // in the mud: storms stir colonies back out; swimmers can work their way up
        if ((S.storming && r() < 1.2e-5 * DT) || (F[FI.FLAG] > 0.3 && r() < 1e-3 * Math.min(1.5, F[FI.FLAG]))) { a.att = 0; a.y = floorY(a.x) - 0.004; }
      } else if (r() < 2e-5) { var fyb = floorY(a.x); a.att = 2; a.y = fyb + 0.004 + r() * (LTH[0] - 0.008);   // a mat is slowly buried by settling silt and lives on below (a few % a day)
        if (!S.firsts.mudLife) { S.firsts.mudLife = 1; log(S, 'Life in the mud: settled colonies are buried and start living on the mud\'s own chemistry, in the dark.', 'first', a.x, fyb); }
      } else if (r() < 2e-4 * DT * (1 - Math.min(1, F[FI.ADH]))) a.att = 0;
      // --- division ---
      if (a.B >= 2 * B0 && n + births.length < MAXPOP) {
        var parentG = S.geno[a.g], seq0 = parentG.seq, swapped = false;
        if (anyConj && F[FI.CONJ] > 0.2 && r() < 0.5 * Math.min(1, F[FI.CONJ])) { // gene swapping: copy a stretch of a neighbor's DNA
          var cnt2 = 0, mate = -1;
          for (var q3 = heads[k]; q3 >= 0; q3 = nexts[q3]) { if (q3 !== i && !ag[q3].dead && ag[q3].g !== a.g) { cnt2++; if (r() * cnt2 < 1) mate = q3; } }
          if (mate >= 0) {
            var ms = S.geno[ag[mate].g].seq, len3 = Math.min(100 + Math.floor(r() * 500), ms.length - 1, seq0.length - 1);
            var from3 = Math.floor(r() * (ms.length - len3)), to3 = Math.floor(r() * (seq0.length - len3));
            seq0 = seq0.slice(0, to3) + ms.substr(from3, len3) + seq0.slice(to3 + len3); swapped = true; S.stats.swaps = (S.stats.swaps || 0) + 1;
          }
        }
        if (BA && BA[7] > 0.3 && !swapped) { // mating: find a willing relative here and mix genomes (recombination)
          var best = -1, bestShow = -1, nCand = 0;
          for (var q7 = heads[k]; q7 >= 0; q7 = nexts[q7]) { var m7 = ag[q7]; if (q7 === i || m7.dead || m7.g === a.g || !isKin(S, a.g, m7.g)) continue;
            var P7 = phx(S, m7); if (!P7.canMate) continue; nCand++;
            var show = P7.F[FI.SIG_MAKE] + 0.3 * (m7.E / (EBUF * m7.B + 1e-12)) + r() * 0.05;   // the showiest, best-fed partner wins
            if (show > bestShow) { bestShow = show; best = q7; } }
          if (best >= 0) {
            var ps = S.geno[ag[best].g].seq, cut = Math.floor(seq0.length * (0.2 + 0.6 * r())), anc = seq0.substr(cut, 12), at7 = ps.indexOf(anc);
            if (at7 >= 0) {
              seq0 = seq0.slice(0, cut) + ps.slice(at7); swapped = true; S.stats.matings = (S.stats.matings || 0) + 1;
              var mc = Math.min(a.E, 0.05 * EBUF * a.B); a.E -= mc; T[k] += mc / CAP;
              if (!S.firsts.mate) { S.firsts.mate = 1; log(S, 'Mating: two related cells mix their DNA to make offspring for the first time.', 'first'); }
              if (nCand >= 2 && !S.firsts.mateChoice) { S.firsts.mateChoice = 1; log(S, 'Mate choice: with several willing partners around, cells pick the showiest, best-fed one — the start of courtship.', 'first'); }
            }
          }
        }
        if (anyComp && F[FI.COMP] > 0.2 && r() < 0.5 * Math.min(1, F[FI.COMP])) {
          var tk = takeUpDNA(S, seq0, k, r); if (tk !== null && tk !== seq0) { seq0 = tk; swapped = true; if (!S.firsts.dnaPick) { S.firsts.dnaPick = 1; log(S, 'A cell splices in DNA from a dead cell for the first time — genes can now pass from the dead to the living.', 'first'); } }
        }
        // A colony stands for hundreds of millions of cells or more. Mutants appear in it all the time, but only now and then does one take
        // over the whole colony — and one that has broken something the colony depends on almost never does.
        var m = { seq: seq0, n: swapped ? 1 : 0 };
        // More cells means more mutants: the chance a new mutant lineage worth following arises grows with the colony's size
        // (≈60% for an ordinary colony at division, near-certain for the huge merged ones). Repair enzymes lower it.
        if (r() < (1 - DM.exp(-0.458 * P_SWEEP / 0.6 * a.B / B0)) * (1 - 0.6 * Math.min(1, F[FI.REPAIR]))) {
          var cand = mutate2(S, seq0);
          if (cand.n > 0 && sweepOK(P, readGenomeCached(cand.seq), r)) { m = cand; if (swapped) m.n++; }
        }
        // A mutant starts as a small minority, not as half the colony: here it is followed as its own lineage holding 20% of the
        // cells, and it must out-grow its relatives to spread. Luck still matters while a lineage is small, as it does in nature.
        var shr = m.n > 0 ? Math.min(MUT_SHARE, MUT_SHARE * 2 * B0 / a.B) : 0.5, half = a.B * shr, dX = (a.x + gauss(S) * 0.002 + L) % L, dY = Math.min(H - 0.002, Math.max(0.002, a.y + gauss(S) * 0.002)), d = (TERR && dY > floorY(dX) - 0.002 && (floorY(dX) < floorY(a.x) && (dX = a.x), dY = floorY(dX) - 0.002)), d = mkAgent(S.nextAgent++, dX, dY, half, a.D * shr, a.E * shr, a.g, a.gen + 1, S.t, a.att, r() * 6.283, 0);
        a.B -= half; a.D -= a.D * shr; a.E -= a.E * shr; a.gen++; if (a.nm) d.nm = a.nm.slice(); if (a.sp) d.sp = a.sp.slice(); if (a.pro) d.pro = a.pro; if (a.sym >= 0 && r() > 0.01) { d.sym = a.sym; d.P = null; }
        if (m.n > 0) { d.g = newGeno(S, m.seq, a.g, (parentG.hue + gauss(S) * 9 + 360) % 360); S.stats.mutants++; var pk = RG_TMP.get(m.seq); if (pk) phenoCache.set(d.g, pk); }
        if (a.att === 2) { d.att = 2; d.x = a.x; d.y = a.y; }   // born in the mud, stays in the mud
        S.geno[d.g].n++; births.push(d); S.stats.births++;
      }
    }
    if (swapCol >= 0) mudSwap(S, swapCol);
    // remove the dead (in order), add the newborn
    var out = [];
    S._cur = null;
    for (i = 0; i < n; i++) { a = ag[i]; if (a.dead) { S.geno[a.g].n--; S.stats.deaths++; } else out.push(a); }
    storyTally(S, ag, n, births);
    S.agents = out.concat(births);
    S.glow.set(GLOWN);   // what glowed this minute is what others will see next minute
    if (S.step % 60 === 0) { lifeCensus(S); storyHour(S); }
    if (S.step % 60 === 0) ledgerWatch(S);
  }

  var TAKE_NAME = { E_METH: 'Methane makers', E_FERM: 'Fermenters', T_DOM: 'Organic eaters', DIGEST: 'Scavengers', PRED: 'Predators', PIG: 'Light-catching cells',
    E_PHOTO: 'Photosynthesizers', E_RESP: 'Oxygen breathers', OXPROT: 'Oxygen-proof cells', FLAG: 'Swimmers', ADH: 'Mat-forming cells', SENSE: 'Sensing swimmers',
    SW_LIGHT: 'Cells with light switches', SW_FOOD: 'Cells with food switches', SW_O2: 'Cells with oxygen switches', SW_HUNGER: 'Cells with hunger switches',
    SW_SIGNAL: 'Signal-listening cells', SW_NERVE: 'Cells whose neurons switch genes', SIG_MAKE: 'Signal makers', CONJ: 'Gene swappers', GLUE: 'Clustering cells', COMP: 'DNA scavengers', SW_EDGE: 'Cells with inner and outer jobs', NEUR: 'Cells with neurons', LUX: 'Glowing cells', HOST: 'Partner keepers', SW_FRONT: 'Bodies with heads', SW_BACK: 'Bodies with tails', ELONG: 'Long-bodied life', REST: 'Cells that can rest', WALL: 'Walled cells', FIX: 'Nitrogen fixers', CRISPR: 'Cells with virus memory', BODY: 'Big-bodied life' };
  var FIRST_TEXT = {
    E_METH: 'Methane makers evolve — a new way to live off vent hydrogen, releasing methane into the water and air.',
    E_FERM: 'Fermenters evolve — cells that live by splitting sugar without any oxygen.',
    T_DOM: 'Organic eaters evolve — cells that feed on dissolved organic matter instead of making their own food.',
    DIGEST: 'Scavengers evolve — cells that feed on dead organisms.',
    PRED: 'The first predator — a cell that swallows other cells.',
    PIG: 'Light-catching pigment evolves — the first cells to harvest sunlight.',
    E_PHOTO: 'Water-splitting photosynthesis evolves — sunlight now turns CO₂ and water into food, releasing oxygen.',
    E_RESP: 'Oxygen breathing evolves — cells that burn food with oxygen for far more energy.',
    OXPROT: 'An oxygen shield evolves — cells that can survive in oxygenated water.',
    FLAG: 'Swimming evolves — cells with a working tail.',
    ADH: 'Sticky cells evolve — they glue themselves to the floor and build mats.',
    SENSE: 'Sensing evolves — swimming cells steer toward what they need.',
    SW_LIGHT: 'Gene switches evolve — cells that turn genes on and off with daylight.',
    SW_FOOD: 'Food switches evolve — cells that switch genes on when food is near.',
    SW_O2: 'Oxygen switches evolve — cells that change what they do when oxygen appears.',
    SW_HUNGER: 'Hunger switches evolve — cells that change what they do when running low on energy.',
    SW_SIGNAL: 'Cells start listening to each other’s chemical signals.',
    SW_NERVE: 'Nerve switches: neurons now switch genes on and off — the nervous system can control any protein the cell makes.',
    SIG_MAKE: 'Signal makers evolve — cells release the first chemical messages.',
    CONJ: 'Gene swapping evolves — cells now trade pieces of DNA with their neighbors.',
    GLUE: 'Cell glue evolves — daughter cells stay stuck together.',
    COMP: 'DNA uptake evolves — cells pick up loose DNA left by the dead and splice it into their own.',
    SW_EDGE: 'Bodies with jobs: cells now switch genes on or off depending on whether they sit on the outside or inside of their body.',
    NEUR: 'The first neuron — a protein that links what a cell senses to what it does.',
    LUX: 'Bioluminescence evolves — cells now carry an enzyme that turns food and oxygen into light.',
    HOST: 'Partner keepers evolve — some hunters can now spare a swallowed cell and keep it alive inside.',
    SW_FRONT: 'Heads: bodies now switch genes on in the cells at their front end.',
    SW_BACK: 'Tails: bodies now switch genes on in the cells at their back end.',
    ELONG: 'Long bodies: daughter cells are added in a line, so bodies grow long and thin.',
    WALL: 'Cell walls evolve — stiff, hard to eat, and able to stand upright.', FIX: 'Nitrogen fixation spreads — life taps the air for nitrogen.', CRISPR: 'Virus memory spreads — cells defend themselves with CRISPR.',
    REST: 'Resting cells evolve — when a colony starves, a few of its cells can now shut down and wait for better times.',
    BODY: 'Body growth: cells keep dividing inside the body before it reproduces — bodies get bigger.'
  };
  // REAL LIFE: a "species" here means every colony with the same set of abilities. Microbes have no agreed definition of species; scientists mostly
  // compare DNA. So two distant relatives can share a name here, and a "species" that vanished can appear again from a new parent.
  // ---- Life forms: colonies grouped by which abilities they have (strong = above 0.3) ----
  var FORM_FUNCS = ['E_CHEMO', 'E_METH', 'E_FERM', 'E_RESP', 'E_PHOTO', 'PIG', 'T_DOM', 'DIGEST', 'PRED', 'FLAG', 'SENSE', 'ADH', 'OXPROT', 'GLUE', 'CONJ', 'COMP', 'SIG_MAKE', 'SW_EDGE', 'NEUR', 'LUX', 'SW_FRONT', 'SW_BACK', 'ELONG', 'WALL', 'FIX', 'CRISPR', 'REST'];
  function signature(P) { var F = P.F, sig = [], rx = {}; FORM_FUNCS.forEach(function (id) { if (F[FI[id]] > 0.3) sig.push(id); });
    if (P.enz) P.enz.forEach(function (e) { if (e[1] > 0.3 && !rx[e[0]]) { rx[e[0]] = 1; } });
    Object.keys(rx).map(Number).sort(function (p, q) { return p - q; }).forEach(function (r) { sig.push('R' + r); });
    if (P.symbiont !== undefined) { sig.push('SYM'); if (SYMLIGHT(P)) sig.push('SYMLIGHT'); }
    return sig.join('+') || 'NONE'; }
  function SYMLIGHT(P) { var Y = phenoCache.get(P.symbiont); return !!(Y && (Y.F[FI.PIG] > 0.3 || Y.F[FI.E_PHOTO] > 0.3)); }
  var RX_WORD = { 'H₂': 'hydrogen', 'CO₂': 'CO₂', 'CH₄': 'methane', 'O₂': 'oxygen', 'H₂S': 'hydrogen sulfide', 'NH₃': 'ammonia', 'N₂': 'nitrogen', 'organics': 'organics', 'S': 'sulfur', 'Fe²⁺': 'iron', 'FeS': 'iron sulfide', 'Fe₂O₃': 'rust', 'NO₃⁻': 'nitrate', 'SO₄²⁻': 'sulfate', 'light': 'light', 'NO₂⁻': 'nitrite' };
  function rxNoun(r) { var R = RXP[r]; if (R.noun) return R.noun;   // an unnamed reaction: say what it makes from what
    var sd = R.text.split('→'); if (sd.length !== 2) return 'cell running ' + R.text;
    function W(x) { return x.split('+').map(function (t) { return t.trim().replace(/^[0-9.½]+\s*/, ''); }).filter(function (t) { return t && t !== 'H₂O' && t !== 'H⁺' && t !== 'e⁻'; }).map(function (t) { return RX_WORD[t] || t; }); }
    var ins = W(sd[0]), outs = W(sd[1]), main = outs.filter(function (t) { return t !== 'CO₂'; }); if (!main.length) main = outs;
    if (!main.length) return 'cell running ' + R.text;
    return 'cell making ' + main.join(' and ') + (ins.length ? ' from ' + ins.join(' and ') : ''); }
  // A colony's measured role: what its enzymes actually took in and gave off, largest first
  var ROLE_WORD = { CO2: 'CO₂', O2: 'oxygen', H2: 'hydrogen', CH4: 'methane', H2S: 'hydrogen sulfide', NH3: 'ammonia', PO4: 'phosphate', Fe: 'dissolved iron',
    SO4: 'sulfate', DOM: 'organics', FeS: 'iron sulfide', Fe2O3: 'rust', POM: 'dead matter', N2: 'nitrogen gas', NO3: 'nitrate', VIV: 'vivianite' };
  function roleOf(io) {
    if (!io) return null; var ins = [], outs = [], tot = 0, i;
    for (i = 0; i <= NS; i++) { var id = i === NS ? 'DOM' : SPECIES[i].id, w = i === NS ? 'organics made' : ROLE_WORD[id]; if (!w || !io[i]) continue; tot += Math.abs(io[i]); (io[i] < 0 ? ins : outs).push([w, Math.abs(io[i])]); }
    if (!(tot > 0)) return null;
    function top(L) { var m = {}; L.forEach(function (x) { m[x[0]] = (m[x[0]] || 0) + x[1]; }); return Object.keys(m).map(function (k) { return [k, m[k]]; }).sort(function (a, b) { return b[1] - a[1]; }).filter(function (x) { return x[1] > 0.1 * tot; }).slice(0, 3).map(function (x) { return x[0]; }); }
    return { takes: top(ins), gives: top(outs) };
  }
  function roleText(r) { if (!r || (!r.takes.length && !r.gives.length)) return null;   // organics a cell makes stay inside as its food store
    var gives = r.gives.filter(function (x) { return x !== 'organics made'; }), makes = r.gives.length !== gives.length, takes = r.takes.filter(function (x) { return x !== 'organics made'; }), parts = [];
    r = { takes: takes, gives: gives };
    var leaks = makes && gives.indexOf('organics') >= 0, other = gives.filter(function (x) { return !(leaks && x === 'organics'); });
    if (r.takes.length) parts.push('takes in ' + r.takes.join(' + ')); if (makes) parts.push(leaks ? 'makes organics (leaks a little)' : 'makes organics'); if (other.length) parts.push('gives off ' + other.join(' + '));
    return parts.join(', '); }
  function formName(sig) {
    var h = {}; sig.split('+').forEach(function (x) { h[x] = 1; });
    var core = h.E_PHOTO && h.PIG ? 'photosynthesizer' : h.PRED ? 'predator' : h.E_RESP ? 'oxygen breather' : h.E_METH && h.E_CHEMO ? 'methane-making hydrogen eater' : h.E_METH ? 'methane maker' : h.E_CHEMO ? 'hydrogen eater' : h.DIGEST ? 'scavenger' : h.T_DOM ? 'organic eater' : h.E_FERM ? 'fermenter' : h.PIG ? 'light-pump drifter' : 'drifter';
    var rxs = Object.keys(h).filter(function (t) { if (!/^R\d+$/.test(t)) return false; var R = RXP[+t.slice(1)], lab = RX_LABEL[R.name] || (R.rev >= 0 ? RX_LABEL[RXP[R.rev].name] : null); return !(lab && h[lab]); })   // already named by its way of life
      .map(function (t) { return rxNoun(+t.slice(1)); });
    var core0 = core;
    if (rxs.length && (core === 'drifter' || core === 'light-pump drifter' || core === 'fermenter' || core === 'organic eater')) core = rxs.shift();
    if (rxs.length) core += ' and ' + rxs.filter(function (v, i2) { return rxs.indexOf(v) === i2; }).join(' and ');
    var adj = [];
    if (h.PIG && !h.E_PHOTO && core.indexOf('light-pump drifter') !== 0) adj.push('light-catching');
    if (h.E_FERM && core.indexOf('fermenter') !== 0) adj.push('fermenting');
    if (h.T_DOM && core.indexOf('organic eater') !== 0) adj.push('organic-eating');
    if (h.DIGEST && core.indexOf('scavenger') !== 0) adj.push('scavenging');
    if (h.FLAG) adj.push('swimming'); if (h.SENSE) adj.push('sensing'); if (h.ADH) adj.push('mat-forming'); if (h.OXPROT) adj.push('oxygen-proof');
    if (h.GLUE) adj.push('clustering'); if (h.CONJ) adj.push('gene-swapping'); if (h.COMP) adj.push('DNA-scavenging'); if (h.SW_EDGE) adj.push('body-building'); if (h.NEUR) adj.push('nerve-wired'); if (h.LUX) adj.push('glowing'); if (h.FIX) adj.push('nitrogen-fixing'); if (h.CRISPR) adj.push('virus-proof'); if (h.SYMLIGHT) adj.push('algae-like'); else if (h.SYM) adj.push('partnered'); if (h.SW_FRONT || h.SW_BACK) adj.push('head-and-tail'); if (h.ELONG) adj.push('long-bodied'); if (h.WALL) adj.push('walled'); if (h.SIG_MAKE) adj.push('signaling');
    var n = (adj.length ? adj.join(', ') + ' ' : '') + core; return n.charAt(0).toUpperCase() + n.slice(1);
  }
  function formsCensus(S, ag) {
    var cur = {}, i;
    for (i = 0; i < ag.length; i++) {
      var sg = signature(phx(S, ag[i])), c = cur[sg] || (cur[sg] = { n: 0, rest: 0, strains: {}, B: 0, ex: ag[i].g, io: new Float64Array(NS + 1), dl: null });
      var ai = ag[i];
      if (S._flowReady) {   // what this colony took in and gave off since the last hourly census (+ made, - used)
        if (ai.io) { var dl = c.dl || (c.dl = new Float64Array(NS)); for (var qd = 0; qd < NS; qd++) dl[qd] += ai.io[qd] - (ai._io0 ? ai._io0[qd] : 0); }
        if (ai.nu) { var dl2 = c.dl || (c.dl = new Float64Array(NS)), n0 = ai._nu0 || [0, 0, 0]; dl2[IDX.NH3] -= ai.nu[0] - n0[0]; dl2[IDX.PO4] -= ai.nu[1] - n0[1]; dl2[IDX.H2S] -= ai.nu[2] - n0[2]; }
      }
      if (ai.io) ai._io0 = Float64Array.from(ai.io); if (ai.nu) ai._nu0 = [ai.nu[0], ai.nu[1], ai.nu[2]];
      c.n++; if (ai.rest) c.rest++; c.strains[ag[i].g] = 1; c.B += ag[i].B;
      if (ag[i].io) for (var q9 = 0; q9 <= NS; q9++) { c.io[q9] += ag[i].io[q9]; }
    }
    if (S._flowReady) { var LF = {}; for (var sgf in cur) if (cur[sgf].dl) LF[sgf] = cur[sgf].dl; S._lifeFlow = LF; } else S._lifeFlow = null;
    S._flowReady = true;   // after a resume the first hour only sets the starting point
    var reg = S.forms, bootstrap = Object.keys(reg).length === 0, tok = {}, nRare = 0;
    if (!S._spNamed) { nameAllSpecies(S); S._spNamed = true; }
    for (var rk0 in reg) { reg[rk0].sig.split('+').forEach(function (x) { tok[x] = 1; }); if (reg[rk0].rare) nRare++; }
    function depth(g) { var d = 0; while (g >= 0 && S.geno[g] && d < 100000) { g = S.geno[g].parent; d++; } return d; }
    for (var sg2 in cur) {
      var c2 = cur[sg2], f = reg[sg2];
      var odd = !f && c2.n < 5 && !bootstrap && nRare < 300 && sg2.split('+').some(function (x) { return !tok[x]; });   // a few colonies with an ability no recorded form has: keep it, even if it never spreads
      if ((!f && (c2.n >= 5 || odd)) || (f && f.rare && c2.n >= 5)) { // a new form: find what its earliest living member's ancestors were
        // trace the member closest to the first ancestor back until the abilities differ
        var from = null, hops = 0, gs = Object.keys(c2.strains).map(Number), g = gs[0], bd = 1e9;
        gs.forEach(function (x) { var d = depth(x); if (d < bd) { bd = d; g = x; } });
        while (g >= 0 && S.geno[g] && hops++ < 100000) { var ps = signature(pheno(S, g)); if (ps !== sg2) { from = ps; break; } g = S.geno[g].parent; }
        var wasRare = f && f.rare;
        if (!f) { f = reg[sg2] = { sig: sg2, name: formName(sg2), first: S.t, from: from, peak: 0, last: S.t, n: 0, extinct: false }; var rt0 = roleText(roleOf(c2.io)); if (rt0) f.role = rt0; nameAllSpecies(S); }
        if (c2.n < 5) { f.rare = 1; nRare++; sg2.split('+').forEach(function (x) { tok[x] = 1; }); }
        else { if (wasRare) delete f.rare;
          if (S.lifeSeeded && f.from && !bootstrap) { log(S, 'A new species: ' + (f.sp ? f.sp + ' — ' + f.spd : f.name.toLowerCase()) + ', evolved from ' + (reg[f.from] ? (reg[f.from].sp || reg[f.from].name.toLowerCase()) : 'an earlier form') + '.', 'form');
            var dif = sigDiff(f.from, sg2), ev = S.events[S.events.length - 1]; if (dif && ev) ev.why = 'Compared with ' + (reg[f.from] ? formPlural(reg[f.from].name) : 'its parent form') + ', it ' + dif + '.' + (ev.why ? ' ' + ev.why : ''); } }
      }
      if (f) { var rt = roleText(roleOf(c2.io)); if (rt) f.role = rt; f.n = c2.n; f.rest = c2.rest; f.strains = Object.keys(c2.strains).length; f.B = c2.B; f.last = S.t; f.ex = c2.ex; if (c2.n > f.peak) f.peak = c2.n; if (f.extinct) { f.extinct = false; } if (f.said && f.n >= 20) f.said = false; }   // a real comeback: its next end is news again
    }
    for (var k in reg) if (!cur[k] || cur[k].n === 0) { if (!reg[k].extinct && reg[k].n > 0) { reg[k].extinct = true; reg[k].n = 0; reg[k].strains = 0; reg[k].died = whyText(S) || null; if (reg[k].peak >= 20 && !reg[k].said) { reg[k].said = true; log(S, (reg[k].sp ? reg[k].sp + ' (' + reg[k].spd + ') has died out' : formPlural(reg[k].name).replace(/^./, function (x) { return x.toUpperCase(); }) + ' have died out') + '.', 'event'); } } }   // once — not each time a few stragglers blink in and out
  }

  // ---------- Species names: a permanent scientific-style name for every life form, given once ----------
  // Genus = its way of life; species word = its most distinctive trait (the rarest among recorded forms when it is named).
  // Display only: names never feed back into the world.
  var SP_GENUS = [['PRED', 'Phagovorax', 'predator'], ['PHOTO', 'Photocystis', 'photosynthesizer'],
    [['R50', 'R48', 'R51', 'R47', 'R49'], 'Oxygenia', 'oxygen maker'], [['R36', 'R34', 'R24', 'R26', 'R20'], 'Methanovora', 'methane eater'],
    [['R23', 'R19', 'E_METH'], 'Methanogena', 'methane maker'], [['R16', 'R21', 'R18'], 'Ferrovora', 'iron user'],
    [['R22', 'R7'], 'Sulfovora', 'sulfur user'], [['R1'], 'Nitrovora', 'nitrate breather'], [['R5', 'R12', 'R8', 'R11'], 'Aerovora', 'oxygen breather']];
  var SP_EP = { FLAG: ['natans', 'swimming'], GLUE: ['colonialis', 'clustering'], NEUR: ['nervosa', 'nerve-wired'], ELONG: ['longa', 'long-bodied'],
    SYM: ['symbiotica', 'partnered'], SYMLIGHT: ['viridis', 'algae-carrying'], CONJ: ['conjugans', 'gene-swapping'], COMP: ['avida', 'DNA-scavenging'],
    SIG_MAKE: ['loquax', 'signaling'], SW_BACK: ['caudata', 'head-and-tail'], SW_EDGE: ['corporata', 'body-building'], PRED: ['vorax', 'hunting'],
    E_PHOTO: ['lucifera', 'sunlight-using'], PIG: ['rubra', 'light-catching'], ADH: ['stratosa', 'mat-forming'], CRISPR: ['immunis', 'virus-proof'], REST: ['dormiens', 'resting'],
    SENSE: ['sentiens', 'sensing'], T_DOM: ['saprophila', 'organic-eating'], DIGEST: ['necrophaga', 'scavenging'], E_FERM: ['fermentans', 'fermenting'],
    E_METH: ['methanica', 'methane-making'], OXPROT: ['aerotolerans', 'oxygen-proof'], FIX: ['azotica', 'nitrogen-fixing'], LUX: ['lucens', 'glowing'], WALL: ['murata', 'walled'],
    R16: ['ferruginea', 'iron-using'], R21: ['ferruginea', 'iron-using'], R18: ['ferruginea', 'iron-using'], R20: ['ferruginea', 'iron-using'],
    R22: ['sulfurea', 'sulfur-using'], R24: ['sulfurea', 'sulfur-using'], R26: ['sulfurea', 'sulfur-using'], R7: ['sulfurea', 'sulfur-using'], R1: ['nitrica', 'nitrate-breathing'],
    R19: ['methanogenes', 'methane-making'], R23: ['methanogenes', 'methane-making'], R34: ['methanophaga', 'methane-using'], R36: ['methanophaga', 'methane-using'],
    R50: ['oxygenifera', 'oxygen-making'], R48: ['oxygenifera', 'oxygen-making'], R51: ['oxygenifera', 'oxygen-making'], R47: ['oxygenifera', 'oxygen-making'], R49: ['oxygenifera', 'oxygen-making'],
    R5: ['aerobia', 'oxygen-breathing'], R12: ['aerobia', 'oxygen-breathing'], R8: ['aerobia', 'oxygen-breathing'], R11: ['aerobia', 'oxygen-breathing'] };
  var SP_ROMAN = ['II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  // Names follow what a species was measured living on, when there is a measurement (Dec 23 2026); abilities it only could use go in the second word.
  function measuredWay(f, has) {
    if (has.PRED) return null; var r = f.role || ''; if (!r) return null;
    var T = (/takes in ([^,]+)/.exec(r) || [0, ''])[1].split(' + ').filter(function (x) { return x && !/^(CO₂|ammonia|phosphate|oxygen|nitrate|sulfate|rust)$/.test(x); }), G = r.replace(/takes in [^,]+,?/, '');
    if (/gives off [^,]*oxygen/.test(G)) return has.PHOTO ? ['Photocystis', 'photosynthesizer'] : ['Oxygenia', 'oxygen maker'];
    if (!T.length) return null;
    if (T[0] === 'methane') return ['Methanovora', 'methane eater'];
    if (T[0] === 'hydrogen') return /gives off [^,]*methane/.test(G) ? ['Methanogena', 'methane maker'] : ['Hydrogenovora', 'hydrogen eater'];
    if (T[0] === 'organics') return ['Saprovora', 'organic eater'];
    if (T[0] === 'hydrogen sulfide') return ['Sulfovora', 'sulfide eater'];
    if (T[0] === 'dissolved iron') return ['Ferrovora', 'iron eater'];
    return null; }
  function nameSpecies(S, f, cnt, used) {
    var t = f.sig.split('+'), has = {}; t.forEach(function (x) { has[x] = 1; }); if (has.E_PHOTO && has.PIG) has.PHOTO = 1;
    var g = 'Hydrogenovora', core = 'hydrogen eater', gtok = {};
    for (var i = 0; i < SP_GENUS.length; i++) { var k = SP_GENUS[i][0], ks = typeof k === 'string' ? [k] : k;
      if (ks.some(function (x) { return has[x]; })) { g = SP_GENUS[i][1]; core = SP_GENUS[i][2]; ks.forEach(function (x) { gtok[x] = 1; }); break; } }
    var MW = measuredWay(f, has); if (MW) { g = MW[0]; core = MW[1]; gtok = {}; if (g === 'Photocystis') gtok.E_PHOTO = 1; if (g === 'Saprovora') gtok.T_DOM = 1; if (g === 'Methanogena') { gtok.R19 = 1; gtok.R23 = 1; } }
    var tr = Object.keys(has).filter(function (x) { return SP_EP[x] && !gtok[x] && SP_EP[x][1] !== core && !(g === 'Methanogena' && x === 'E_METH'); })
      .sort(function (a, b) { return (cnt[a] || 0) - (cnt[b] || 0) || (a < b ? -1 : a > b ? 1 : 0); });
    var eps = [], seen = {}; tr.forEach(function (x) { if (!seen[SP_EP[x][0]]) { seen[SP_EP[x][0]] = 1; eps.push(x); } });
    var nm = null, lead = eps.slice(0, 2);
    for (var a = 0; a < eps.length && !nm; a++) { var c = g + ' ' + SP_EP[eps[a]][0]; if (!used[c]) { nm = c; lead = [eps[a]].concat(eps.filter(function (x) { return x !== eps[a]; }).slice(0, 1)); } }
    for (var a2 = 0; a2 < eps.length && !nm; a2++) for (var b2 = a2 + 1; b2 < eps.length && !nm; b2++) { var c3 = g + ' ' + SP_EP[eps[a2]][0] + ' ' + SP_EP[eps[b2]][0]; if (!used[c3]) { nm = c3; lead = [eps[a2], eps[b2]]; } }
    if (!nm) { var base = g + ' ' + (eps.length ? SP_EP[eps[0]][0] : Object.keys(used).length ? 'simplex' : 'primigenia'); nm = base; for (var r = 0; used[nm] && r < SP_ROMAN.length; r++) nm = base + ' ' + SP_ROMAN[r]; if (used[nm]) nm = base + ' ' + f.first; }
    used[nm] = 1;
    var adj = []; lead.forEach(function (x) { if (adj.indexOf(SP_EP[x][1]) < 0) adj.push(SP_EP[x][1]); });
    var d = adj.length ? 'a ' + adj.join(', ') + ' ' + core : 'a plain ' + core; d = d.replace(/^a ([aeiou])/, 'an $1');
    f.sp = nm; f.spd = d;
  }
  function nameAllSpecies(S) {
    var reg = S.forms, cnt = {}, used = {}, todo = [];
    for (var k in reg) { var f = reg[k]; f.sig.split('+').forEach(function (x) { cnt[x] = (cnt[x] || 0) + 1; }); if (f.sp) used[f.sp] = 1; else todo.push(f); }
    todo.sort(function (a, b) { return a.first - b.first || (a.sig < b.sig ? -1 : 1); }).forEach(function (f) { nameSpecies(S, f, cnt, used); });
  }
  // Every hour, check that no matter or energy has appeared or vanished since the last hour. If any has, record it as a
  // 'ledger' event: the viewer keeps a replayable clip from before it, so the exact step can be found and fixed.
  function ledgerWatch(S) {
    var c = check(S), last = S.ldrift || (S.ldrift = {}), bad = [];
    ELEMENTS.forEach(function (e) { var d = c.elements[e]; if (last[e] !== undefined && d - last[e] > 5e-7) bad.push(e + ' +' + (d - last[e]).toExponential(1)); last[e] = d; });
    var ed = Math.abs(c.energyDrift); if (last.E !== undefined && ed - last.E > 5e-7) bad.push('energy +' + (ed - last.E).toExponential(1)); last.E = ed;
    if (bad.length) log(S, 'Ledger alarm at step ' + S.step + ': ' + bad.join(', ') + ' (relative) appeared in the last hour. A replay clip from before it is kept for diagnosis.', 'ledger');
  }
  function lifeCensus(S) { // runs once a simulated hour
    var ag = S.agents, n = ag.length, counts = new Float64Array(NF), alive = {}, biomass = 0, i, f;
    for (i = 0; i < n; i++) { var F = phx(S, ag[i]).F; for (f = 0; f < NF; f++) if (F[f] > 0.3) counts[f]++; alive[ag[i].g] = 1; biomass += ag[i].B; }
    var ng = Object.keys(alive).length;
    S.census = { pop: n, genotypes: ng, biomass: biomass, funcs: Array.from(counts), lim: S._limAcc && S._limAcc.n ? S._limAcc : null }; S._limAcc = null;
    S.hasPred = false; S.hasConj = false; S.hasComp = false; S.hasBrain = false; var nBrain3 = 0;
    for (i = 0; i < n; i++) { var Fq = phx(S, ag[i]).F; if (Fq[FI.PRED] > 0.15) S.hasPred = true; if (Fq[FI.CONJ] > 0.2) S.hasConj = true; if (Fq[FI.COMP] > 0.2) S.hasComp = true; var nq = phx(S, ag[i]).neu.length; if (nq) S.hasBrain = true; if (nq >= 3) nBrain3++; }
    if (!S.firsts.eyes || !S.firsts.nose) { var nEye = 0, nNose = 0;
      for (i = 0; i < n; i++) { var Pe = phx(S, ag[i]); if (!Pe.neu.length || Pe.F[FI.SENSE] <= 0.1) continue;
        var ue = false, un = false; Pe.neu.forEach(function (e) { e[0].ins.forEach(function (x) { if (x[0] === 12 && Pe.F[FI.PIG] > 0.1) ue = true; if (x[0] === 11 || x[0] === 16 || x[0] === 18) un = true; }); });
        if (ue) nEye++; if (un) nNose++; }
      if (nEye >= 5 && !S.firsts.eyes) { S.firsts.eyes = 1; log(S, 'Eyespots: cells wire a light sensor to their neurons and can tell which way the light is.', 'first'); }
      if (nNose >= 5 && !S.firsts.nose) { S.firsts.nose = 1; log(S, 'Direction-smelling: cells can now tell whether food, oxygen or signals lie ahead or behind.', 'first'); } }
    if (!S.firsts.algae) { var nAlg = 0; for (i = 0; i < n; i++) { var Pa = phx(S, ag[i]); if (Pa.symbiont !== undefined && SYMLIGHT(Pa)) nAlg++; }
      if (nAlg >= 5) { S.firsts.algae = 1; log(S, 'The first algae-like cells: hosts carrying a captured light-catching partner, passed from mother to daughter — the road to plants.', 'first'); } }
    var nMulti = 0, nBig = 0, nFrond = 0, maxCells = 1;
    for (i = 0; i < n; i++) { var Pb = phx(S, ag[i]), bb = Pb.body || bodyOf(Pb); if (bb.multi) nMulti++; if (bb.cells >= 1e5) nBig++; if (bb.upright && ag[i].att) nFrond++; if (bb.cells > maxCells) maxCells = bb.cells; }
    S.census.multi = nMulti; S.census.maxCells = maxCells; S.census.vir = S.vir.length; S.census.virN = S.vir.reduce(function (t, v) { return t + (v.n || 0); }, 0);
    if (nMulti >= 5 && !S.firsts.multi) { S.firsts.multi = 1; log(S, 'Many-celled life: bodies of ' + maxCells + ' cells, built by their genes and passed on whole.', 'first'); }
    if (nBig >= 5 && !S.firsts.big) { S.firsts.big = 1; log(S, 'Big bodies: organisms of over 100,000 cells — big enough to see with the naked eye.', 'first'); }
    if (nFrond >= 5 && !S.firsts.frond) { S.firsts.frond = 1; log(S, 'Fronds: anchored, walled bodies stand upright on the floor and hold themselves up toward the light — the first plant-like life.', 'first'); }
    var nLoop = 0; if (!S.firsts.memory) for (i = 0; i < n; i++) { if (phx(S, ag[i]).neu.some(function (e) { return e[1] >= 0.3 && e[0].links && e[0].links.length; })) nLoop++; }
    if (nLoop >= 5 && !S.firsts.memory) { S.firsts.memory = 1; log(S, 'Memory: neurons now feed into each other, so what a cell sensed a moment ago can shape what it does next.', 'first'); }
    if (nBrain3 >= 5 && !S.firsts.brain3) { S.firsts.brain3 = 1; log(S, 'Simple brains: colonies now carry 3 or more working neurons wired between their senses and their actions.', 'first'); }
    if (S.edna && S.edna.length) { var keepFrom = 0; while (keepFrom < S.edna.length && S.t - S.edna[keepFrom].t > EDNA_LIFE) keepFrom++; if (keepFrom) S.edna.splice(0, keepFrom); }
    S.census.edna = S.edna ? S.edna.length : 0;
    formsCensus(S, ag);
    S.hist.push([S.t, n, ng, biomass]); if (S.hist.length > 2000) S.hist.splice(0, S.hist.length - 2000);
    // an hourly snapshot of death tallies and the water, to explain die-offs
    var envM = {}, ENV = ['H2', 'PO4', 'NH3', 'O2', 'DOM', 'CO2', 'CH4', 'H2S', 'Fe', 'NO3', 'SO4'];
    for (var ei = 0; ei < ENV.length; ei++) { var es = IDX[ENV[ei]] * N, et = 0; for (var kk = 0; kk < N; kk++) et += S.A[es + kk]; envM[ENV[ei]] = et / N / VOL_L; }
    var tt = 0; for (var kk2 = 0; kk2 < N; kk2++) tt += S.T[kk2]; envM.T = tt / N - 273.15;
    envM.vir = S.vir.reduce(function (t, v) { return t + (v.n || 0); }, 0);
    var VNw = ventsNow(S.seed, S.t, S.firsts.ventRand), vsum = 0; for (var vw = 0; vw < VNw.length; vw++) vsum += Math.max(0, VNw[vw].s) * (VNw[vw].x1 - VNw[vw].x0); envM.vent = vsum * (S.surge || 1);
    envM.n = n; var fcM = {}; for (var fk in S.forms) if (S.forms[fk].n >= 3) fcM[fk] = S.forms[fk].n;
    var flw = null;
    if (S._lifeFlow) { flw = {}; for (var wc in WHYN) { var si = IDX[wc], use = 0, make = 0, U = [], M = [];
        for (var fs in S._lifeFlow) { var v = S._lifeFlow[fs][si]; if (v < 0) { use -= v; U.push([fs, -v]); } else if (v > 0) { make += v; M.push([fs, v]); } }
        U.sort(function (a, b) { return b[1] - a[1]; }); M.sort(function (a, b) { return b[1] - a[1]; });
        var va = S._vadd ? S._vadd[si] : 0;
        if (use || make || va) flw[wc] = { u: use, m: make, v: va, U: U.slice(0, 3), M: M.slice(0, 3) }; } }
    if (S._vadd) S._vadd.fill(0);
    S.dcs = S.dcs || []; S.dcs.push([S.t, JSON.parse(JSON.stringify(S.dc || {})), envM, fcM, flw, Array.from(srcOf(S), function (x) { return +x.toPrecision(4); })]); S._src.fill(0); if (S.dcs.length > 30) S.dcs.shift();
    // a permanent once-a-day summary for whole-history charts: [t, colonies, strains, living carbon, H2, O2, CH4, organics, CO2, temp, vent, [[form id, colonies]…]]
    // Display only — it changes nothing in the world. Older rows are thinned (every other one dropped) so the record stays small however long the pond runs.
    var dayNo = Math.floor(S.t / DAY);
    if (S._dayRec !== dayNo) { S._dayRec = dayNo; S.daily = S.daily || []; S.formK = S.formK || 0;
      var tops = []; for (var fk2 in S.forms) { var fo = S.forms[fk2]; if (fo.n >= 3) { if (fo.k === undefined) fo.k = ++S.formK; tops.push([fo.k, fo.n]); } }
      tops.sort(function (a, b) { return b[1] - a[1]; });
      var r3 = function (v) { return +(+v || 0).toPrecision(3); };
      S.daily.push([S.t, n, ng, r3(biomass), r3(envM.H2), r3(envM.O2), r3(envM.CH4), r3(envM.DOM), r3(envM.CO2), r3(envM.T), r3(envM.vent), tops.slice(0, 12), [r3(envM.Fe), r3(envM.PO4), r3(envM.H2S), r3(envM.NH3)]]);   // v3.2: + iron, phosphate, sulfide, ammonia (mM), for postmortems
      if (S.daily.length > 6000) { var keep = S.daily.slice(3000), old = S.daily.slice(0, 3000).filter(function (x, i) { return i % 2 === 0; }); S.daily = old.concat(keep); }
      // v3.2: a slow crash (more than half the colonies gone within a pond year) is a moment too; a sudden one is already a mass die-off.
      var pk = 0, pkT = S.t; for (var di = S.daily.length - 1; di >= 0 && S.daily[di][0] > S.t - YEAR; di--) if (S.daily[di][1] >= pk) { pk = S.daily[di][1]; pkT = S.daily[di][0]; }
      if (pk >= 200 && n < 0.5 * pk && !S.firsts.crash) { S.firsts.crash = 1;
        log(S, 'Population crash: colonies fell from ' + pk.toLocaleString() + ' to ' + n.toLocaleString() + ' over the past ' + Math.max(1, Math.round((S.t - pkT) / DAY)) + ' pond days. In the water now: iron ' + (envM.Fe * 1000).toPrecision(2) + ' µM, phosphate ' + (envM.PO4 * 1000).toPrecision(2) + ' µM, sulfide ' + (envM.H2S * 1000).toPrecision(2) + ' µM.', 'event'); }
      else if (S.firsts.crash && n > 0.8 * pk) S.firsts.crash = 0; }
    for (f = 0; f < NF; f++) {
      var id = FUNCS[f].id;
      if (counts[f] >= 5 && FIRST_TEXT[id] && !S.firsts['fn_' + id]) { S.firsts['fn_' + id] = 1; log(S, FIRST_TEXT[id], 'first'); }
    }
    // takeovers: an ability the ancestor lacked now carried by most of the population
    if (n >= 50) for (f = 0; f < NF; f++) {
      var tid = FUNCS[f].id;
      if (counts[f] > n * 0.5 && FIRST_TEXT[tid] && S.firsts['fn_' + tid] && !S.firsts['take_' + tid]) {
        S.firsts['take_' + tid] = 1;
        log(S, (TAKE_NAME[tid] || 'Cells with ' + FUNCS[f].name.toLowerCase()) + ' take over — ' + Math.round(counts[f] / n * 100) + '% of all colonies now carry this ability.', 'first');
      }
    }
    // losses: an ability most colonies once had (the ancestor's, or one that took over) fading to almost nobody — and comebacks
    if (n >= 50) {
      if (!S.firsts.commonInit) { S.firsts.commonInit = 1; var P0 = readGenome(seedGenome(S.seed, ancKind(S))); for (f = 0; f < NF; f++) if (P0.F[f] >= 0.3) S.firsts['common_' + FUNCS[f].id] = 1; }
      for (f = 0; f < NF; f++) {
        var lid = FUNCS[f].id, share = counts[f] / n;
        if (share > 0.5 && !S.firsts['common_' + lid]) {
          S.firsts['common_' + lid] = 1;
          if (S.firsts['lost_' + lid]) { S.firsts['lost_' + lid] = 0; if (S.t - (S.firsts['fx_' + lid] || -1e12) > 2 * YEAR) { S.firsts['fx_' + lid] = S.t; log(S, 'Comeback: ' + FUNCS[f].name.toLowerCase() + ' is back in ' + Math.round(share * 100) + '% of colonies after nearly vanishing.', 'event'); } }
        } else if (share < 0.1 && S.firsts['common_' + lid]) {
          S.firsts['common_' + lid] = 0; S.firsts['lost_' + lid] = 1;
          if (S.t - (S.firsts['fx_' + lid] || -1e12) > 2 * YEAR && (S.firsts['fx_' + lid] = S.t)) log(S, 'Fading out: ' + FUNCS[f].name.toLowerCase() + ' — once in most colonies, now in only ' + Math.round(share * 100) + '%.' + (lid === 'T_NH3' || lid === 'T_PO4' || lid === 'T_DOM' ? ' Viruses use this pump as their way in, and nutrients are plentiful, so cells are better off without it.' : ''), 'event');
        }
      }
    }
    var rxc = {};
    for (i = 0; i < n; i++) { var Pz = phx(S, ag[i]), seen = {}; if (Pz.enz) Pz.enz.forEach(function (e) { if (e[1] > 0.3 && !seen[e[0]]) { seen[e[0]] = 1; rxc[e[0]] = (rxc[e[0]] || 0) + 1; } }); }
    S.census.rx = rxc;
    for (var rk in rxc) {
      var Rr = RXP[rk];
      if (rxc[rk] >= 5 && !S.firsts['rx_' + rk]) { S.firsts['rx_' + rk] = 1; log(S, 'A new metabolism evolves: ' + (Rr.name ? Rr.name + (Rr.textbook ? ' (' + Rr.textbook + ')' : '') : 'a reaction never seen before') + ' — ' + Rr.text + '.', 'first'); }
      if (n >= 50 && rxc[rk] > n * 0.5 && S.firsts['rx_' + rk] && !S.firsts['rxtake_' + rk]) { S.firsts['rxtake_' + rk] = 1; log(S, 'Cells running ' + (Rr.name || Rr.text) + ' take over — ' + Math.round(rxc[rk] / n * 100) + '% of all colonies.', 'first'); }
    }
    var csz = {}, big = 0; for (i = 0; i < n; i++) if (ag[i].cl) { csz[ag[i].cl] = (csz[ag[i].cl] || 0) + 1; if (csz[ag[i].cl] > big) big = csz[ag[i].cl]; }
    S.census.biggestCluster = big;
    [4, 8, 16, 32].forEach(function (m) { if (big >= m && !S.firsts['cl' + m]) { S.firsts['cl' + m] = 1; log(S, m === 4 ? 'The first many-celled clusters: groups of ' + big + ' cells living stuck together.' : 'Clusters reach ' + m + ' cells.', 'first'); } });
    [100, 500, 1000, 2000, 3500].forEach(function (m) { if (n >= m && !S.firsts['pop' + m]) { S.firsts['pop' + m] = 1; log(S, 'Population passes ' + m.toLocaleString() + ' colonies.', 'event'); } });
    if (S.lifeSeeded && n === 0 && !S.firsts.extinct) { S.firsts.extinct = 1; log(S, 'Life has gone extinct.', 'event'); }
    // a die-off: population down 40% from its level a day ago
    var dayAgo = null; for (i = S.hist.length - 1; i >= 0; i--) if (S.t - S.hist[i][0] >= DAY) { dayAgo = S.hist[i]; break; }
    if (dayAgo && dayAgo[1] > 200 && n < dayAgo[1] * 0.4 && S.t - (S.lastDieOff || -1e12) > 3 * DAY) { S.lastDieOff = S.t; dieOffNews(S, n, dayAgo[1]); }
    // a typical day in the new era (news only): its moment clip lets anyone watch ordinary life in this era later
    if (S.eraDayAt && S.t >= S.eraDayAt) { var who = S.eraDayMsg || 'a new way of life'; S.eraDayAt = 0;
      log(S, 'A typical day in a new era, five pond days after ' + who.charAt(0).toLowerCase() + who.slice(1) + ' took over.', 'event'); }
    // a population boom: the whole pond at least doubles in a day (news only — it changes nothing)
    if (dayAgo && dayAgo[1] >= 100 && n >= dayAgo[1] * 2 && S.t - (S.lastBoom || -1e12) > 3 * DAY) { S.lastBoom = S.t;
      log(S, 'Population boom: colonies more than doubled in a day, from ' + dayAgo[1].toLocaleString() + ' to ' + n.toLocaleString() + '.', 'event'); var eb = S.events[S.events.length - 1]; if (eb) eb.why = whyText(S) || null; }
    // a species boom: one species at least doubles in a day and gains 100+ colonies (one a day at most, each species once in 10 days)
    if (S.dcs && S.t - (S.lastSpBoom || -1e12) > DAY) { var fcOld = null; for (i = S.dcs.length - 1; i >= 0; i--) if (S.t - S.dcs[i][0] >= DAY - 1) { fcOld = S.dcs[i][3]; break; }
      if (fcOld) { var bestB = null, bestG = 0; for (var fkb in S.forms) { var fb = S.forms[fkb], o0 = fcOld[fkb] || 0;
          if (!fb.extinct && o0 >= 10 && fb.n >= 2 * o0 && fb.n - o0 >= 100 && fb.n - o0 > bestG && S.t - (fb.boomT || -1e12) > 10 * DAY) { bestG = fb.n - o0; bestB = [fb, o0]; } }
        if (bestB) { S.lastSpBoom = S.t; bestB[0].boomT = S.t;
          log(S, 'Species boom: ' + (bestB[0].sp || formPlural(bestB[0].name)) + ' spread from ' + bestB[1] + ' to ' + bestB[0].n + ' colonies in a day.', 'event'); var es = S.events[S.events.length - 1]; if (es) es.why = whyText(S) || null; } } }
    if (S.atm[IDX.O2] / AIR_MMOL > 1e-5 && !S.firsts.o2air) { S.firsts.o2air = 1; log(S, 'Oxygen is building up in the air for the first time.', 'first'); }
    // forget lineage records that no living cell descends from (keeps saves small)
    if (S.step % 1440 === 0) pruneGeno(S);
  }
  function pruneGeno(S) {
    var keep = {}, ag = S.agents;
    var roots = []; for (var fk in S.forms) if (S.forms[fk].ex !== undefined && S.forms[fk].ex >= 0) roots.push(S.forms[fk].ex);   // fossils: every recorded form keeps a genome
    roots.forEach(function (g0) { var hp = 0; while (g0 >= 0 && !keep[g0] && hp++ < 100000) { keep[g0] = 1; g0 = S.geno[g0] ? S.geno[g0].parent : -1; } });
    for (var i = 0; i < ag.length; i++) { if (ag[i].sym >= 0) keep[ag[i].sym] = 1; var g = ag[i].g, hops = 0; while (g >= 0 && !keep[g] && hops < 100000) { keep[g] = 1; g = S.geno[g] ? S.geno[g].parent : -1; hops++; } }
    for (var id in S.geno) if (!keep[id] && S.geno[id].n <= 0) { delete S.geno[id]; phenoCache.delete(+id); }
  }
  function lifeTotals(S, el) { // matter and energy held inside cells
    var chem = 0, ag = S.agents;
    for (var i = 0; i < ag.length; i++) {
      var a = ag[i];
      for (var e in BIO_EL) el[e] += a.B * BIO_EL[e];
      el.C += a.D; el.H += 2 * a.D; el.O += a.D;
      chem += a.B * HF_BIO + a.D * HF_DOM + a.E;
    }
    return chem;
  }
  // The living family tree: strains with enough living descendants to matter, linked to their nearest shown ancestor.
  function familyTree(S, maxNodes) {
    var ag = S.agents, desc = {}, own = {}, i, g, x;
    for (i = 0; i < ag.length; i++) { own[ag[i].g] = (own[ag[i].g] || 0) + 1; g = ag[i].g; var hops = 0; while (g >= 0 && S.geno[g] && hops++ < 100000) { desc[g] = (desc[g] || 0) + 1; g = S.geno[g].parent; } }
    var ids = Object.keys(desc).map(Number).sort(function (a, b) { return desc[b] - desc[a] || a - b; });
    var minD = Math.max(3, Math.ceil(ag.length * 0.0025)), keep = {};
    ids.forEach(function (y) { if (desc[y] >= minD) keep[y] = 1; });
    var par = {}, gains = {}, kids = {}, child1 = {};
    function up(y) { var p = S.geno[y].parent; while (p >= 0 && S.geno[p] && !keep[p]) p = S.geno[p].parent; return p >= 0 && keep[p] ? p : -1; }
    for (x in keep) { x = +x; par[x] = up(x); kids[x] = 0; }
    for (x in keep) { x = +x; if (par[x] >= 0) { kids[par[x]]++; child1[par[x]] = x; } }
    function gainsOf(y, p) { var F = pheno(S, y).F, out = [], f;
      if (p >= 0) { var PF = pheno(S, p).F; for (f = 0; f < NF; f++) if (F[f] >= 0.3 && PF[f] < 0.3) out.push(f); }
      else for (f = 0; f < NF; f++) if (F[f] > 0.3) out.push(f);
      return out; }
    // fold away links in a chain that gained nothing new and did not branch: the tree keeps its shape but loses the clutter
    var order = Object.keys(keep).map(Number).sort(function (a, b) { return S.geno[a].t - S.geno[b].t || a - b; });
    order.forEach(function (y) {
      if (par[y] < 0 || kids[y] !== 1) return;   // a link with one child: fold it (any ability it gained shows on the next kept strain)
      var child = child1[y], p = par[y];
      par[child] = p; child1[p] = (child1[p] === y ? child : child1[p]); delete par[y]; delete keep[y];
    });
    var left = Object.keys(par).map(Number);
    while (left.length > maxNodes) { // drop the smallest leaves first
      var cnt = {}; left.forEach(function (y) { if (par[y] >= 0) cnt[par[y]] = (cnt[par[y]] || 0) + 1; });
      var leaves = left.filter(function (y) { return !cnt[y]; }).sort(function (a, b) { return desc[a] - desc[b]; });
      var cut = leaves.slice(0, Math.max(1, left.length - maxNodes)); var gone = {}; cut.forEach(function (y) { gone[y] = 1; });
      left = left.filter(function (y) { return !gone[y]; });
    }
    // fold again: dropping small leaves can leave new single-child links
    var keepL = {}, k2 = {}, c2 = {}; left.forEach(function (y) { keepL[y] = 1; k2[y] = 0; });
    left.forEach(function (y) { var p = par[y]; while (p >= 0 && !keepL[p]) p = par[p] !== undefined ? par[p] : -1; par[y] = p; if (p >= 0) { k2[p]++; c2[p] = y; } });
    left.sort(function (a, b) { return S.geno[a].t - S.geno[b].t || a - b; }).forEach(function (y) {
      if (par[y] < 0 || k2[y] !== 1) return; var ch = c2[y], p = par[y]; par[ch] = p; if (c2[p] === y) c2[p] = ch; delete keepL[y]; });
    left = left.filter(function (y) { return keepL[y]; });
    return left.map(function (y) {
      var G = S.geno[y];
      return { id: y, parent: par[y], t: G.t, desc: desc[y], own: own[y] || 0, hue: G.hue, gains: gainsOf(y, par[y]), F: Array.from(pheno(S, y).F) };
    });
  }
  // Where a protein's working parts are, for the cell viewer: membrane helices, binding sites (and what they hold), catalytic
  // residues beside them, the DNA-gripping helix, the coiled-coil rod and a channel filter. Positions are amino-acid indices.
  var PSUM = new Map();
  function physSummary(p) {
    var hit = PSUM.get(p); if (hit) return hit;
    var o = { tm: [], sites: [], cat: [], dna: null, filter: -1 }, W = 15, i = 0, j, B = physBind(p);
    while (i + W <= p.length) { var m = 0; for (j = 0; j < W; j++) m += KD[p[i + j]] || 0; if (m / W >= 1.6) { var e = i + W; while (e < p.length && (KD[p[e]] || 0) > 0) e++; o.tm.push([i, e]); i = e + 3; } else i++; }
    for (var b = 0; b < BIND_IDS.length; b++) { var D = B.act[b], best = 0, at = -1; for (j = 0; j < D.length; j++) if (D[j] > best) { best = D[j]; at = j; }
      if (best > 0.15) { o.sites.push({ id: BIND_IDS[b], at: at, act: +best.toFixed(2) });
        if (at > 0 && isCat(p[at - 1])) o.cat.push(at - 1); if (at + SITE < p.length && isCat(p[at + SITE])) o.cat.push(at + SITE); } }
    var dh = dnaHelix(p); if (dh[0] > 0) o.dna = [dh[1] - 7, dh[1]];
    var fm = /[TS].G[YF]G/.exec(p); if (fm) o.filter = fm.index;
    if (PSUM.size > 5000) PSUM.clear(); PSUM.set(p, o); return o;
  }
  // For the body view: which genes each part of a many-celled body has switched on, in this colony's present surroundings.
  var REGION_NAMES = ['front surface', 'middle surface', 'back surface', 'core'];
  function regionsOf(S, a, P, BP) {
    if (!BP.multi) return null;
    var A = S.A, k = patchOf(a.x, a.y), o2 = A[IDX.O2 * N + k] / VOL_L, B = a.B * BP.kS, pl = P.plan || exprPlan(P), sf = BP.sf, w = [0.15 * sf, 0.7 * sf, 0.15 * sf, 1 - sf];
    var cond = { light: Math.min(1, S.light[k] / 300), o2: Math.min(1, o2 / 0.002), food: Math.min(1, Math.max(A[IDX.H2 * N + k] / VOL_L / 0.002, A[IDX.DOM * N + k] / VOL_L / 0.05)),
      hunger: Math.max(0, Math.min(1, 1 - a.E / (EBUF * B))), signal: Math.min(1, A[IDX.SIG * N + k] / VOL_L / 0.005), nerve: 0 };
    var out = [];
    for (var r0 = 0; r0 < 4; r0++) {
      cond.edge = REG[r0][0]; cond.front = REG[r0][1]; cond.back = REG[r0][2];
      var lv = P.genes.map(function (g) { return g.strength; }), F = new Float64Array(NF);
      for (var i = 0; i < pl.dyn.length; i++) { var gi = pl.dyn[i], cl = pl.ctl[i], fac = 1;
        for (var j = 0; j < cl.length; j++) { var cc = cond[cl[j][0]] || 0, kk = cl[j][1]; fac *= cl[j][2] ? 1 - kk * cc : (1 - kk) + kk * cc; }
        lv[gi] = P.genes[gi].strength * fac; }
      P.genes.forEach(function (g, gi) { for (var q = 0; q < g.af.length; q++) F[g.af[q]] += g.av[q] * lv[gi]; });
      out.push({ name: REGION_NAMES[r0], share: w[r0], lv: lv, F: Array.from(F, function (x) { return Math.min(1.5, x); }) });
    }
    return out;
  }
  // ---- Ancestry: the chain of strains from the first ancestor to this one, reduced to the steps where its abilities changed ----
  function sigWords(sig) { var toks = sig === 'NONE' ? [] : sig.split('+'); return toks.filter(function (t) { if (!/^R\d+$/.test(t)) return true; var R = RXP[+t.slice(1)], lab = RX_LABEL[R.name] || (R.rev >= 0 ? RX_LABEL[RXP[R.rev].name] : null); return !(lab && toks.indexOf(lab) >= 0); }).map(function (t) {
    if (/^R\d+$/.test(t)) { var R = RXP[+t.slice(1)]; return R.name || R.text; } if (t === 'SYM') return 'a partner kept inside'; if (t === 'SYMLIGHT') return 'a light-catching partner';
    return FI[t] !== undefined ? FUNCS[FI[t]].name : t; }); }
  function lineageOf(S, gid) {
    var chain = [], g = gid, hops = 0;
    while (g >= 0 && S.geno[g] && hops++ < 200000) { chain.push(g); g = S.geno[g].parent; }
    chain.reverse();   // oldest first
    var step = chain.length > 4000 ? Math.ceil(chain.length / 4000) : 1, out = [], prev = null;
    for (var i = 0; i < chain.length; i += step) {
      var id = chain[i], last = i + step >= chain.length; if (last) id = chain[chain.length - 1];
      var sg = signature(pheno(S, id));
      if (prev === null || sg !== prev || last) {
        var a0 = prev === null ? [] : sigWords(prev), a1 = sigWords(sg);
        out.push({ gid: id, t: S.geno[id].t, hue: S.geno[id].hue, depth: i, gained: a1.filter(function (x) { return a0.indexOf(x) < 0; }), lost: a0.filter(function (x) { return a1.indexOf(x) < 0; }) });
        prev = sg;
      }
      if (last) break;
    }
    if (out.length > 160) { var keep = [out[0]], st = (out.length - 2) / 158; for (var k = 1; k < 159; k++) keep.push(out[Math.round(k * st)]); keep.push(out[out.length - 1]); out = keep; }
    return { depth: chain.length - 1, steps: out };
  }
  // The real history of one gene: walk back from this strain to the first ancestor, comparing each strain's DNA with its parent's.
  // Each step is one copying slip (a changed letter, letters lost or added, a stretch copied twice, or DNA taken in from outside).
  // We follow the gene's place in the DNA and keep the slips that landed inside it or in the letters just before it.
  function geneHistory(S, gid, at, len, max) {
    var chain = [], g = gid, hops = 0; while (g >= 0 && S.geno[g] && hops++ < 200000) { chain.push(g); g = S.geno[g].parent; }
    var a = at, e = at + 3 * len + 3, ev = [], origin = null;
    function count(str, sub) { var n = 0, k = str.indexOf(sub); while (k >= 0) { n++; k = str.indexOf(sub, k + 1); } return n; }
    function nearest(str, sub, want) { var best = -1, bd = 1e9, k = str.indexOf(sub); while (k >= 0) { var dd = Math.abs(k - want); if (dd < bd) { bd = dd; best = k; } k = str.indexOf(sub, k + 1); } return best; }
    function tr(str) { var out = ''; for (var i = 0; i + 3 <= str.length; i += 3) { var aa = CODON[str.substr(i, 3)] || '?'; out += aa; if (aa === '*') break; } return out; }
    function upWin(c, q, a, dl) {   // for a slip in the switch letters: the 40 letters before the gene, before and after, and how strongly it was read (display only)
      var s1 = Math.max(0, a - 40), pa = a - dl, s0 = Math.max(0, pa - 40), gc = readGenomeCached(c).genes.filter(function (x) { return x.at === a; })[0], gq = readGenomeCached(q).genes.filter(function (x) { return x.at === pa; })[0];
      return { bd: q.substring(s0, pa + 3), ad: c.substring(s1, a + 3), dl: dl, sb: gq ? gq.strength : null, sa: gc ? gc.strength : null }; }
    function win(c, q, a, c0) {   // for a letter added or lost: the same stretch of the gene before and after, read in threes from a codon start (display only)
      var ws = a + Math.max(0, Math.floor((c0 - a) / 3) - 3) * 3, cd = c.substr(ws, 36), qd = q.substr(ws, 36);
      return { ci: (ws - a) / 3, at: c0 - ws, bd: qd, ad: cd, ba: tr(qd), aa: tr(cd) }; }
    function push(k, o) { o.t = S.geno[chain[k]].t; o.gid = chain[k]; o.depth = chain.length - 1 - k; ev.push(o); }
    for (var k = 0; k + 1 < chain.length && ev.length < (max || 40); k++) {
      var c = S.geno[chain[k]].seq, q = S.geno[chain[k + 1]].seq, lc = c.length, lq = q.length, p = 0, sf = 0;
      while (p < lc && p < lq && c.charCodeAt(p) === q.charCodeAt(p)) p++;
      while (sf < lc - p && sf < lq - p && c.charCodeAt(lc - 1 - sf) === q.charCodeAt(lq - 1 - sf)) sf++;
      var c0 = p, c1 = lc - sf, dl = lc - lq;
      if (c1 <= c0 && dl === 0) continue;
      if (e <= c0) continue;                                              // the slip came after the gene
      if (c1 <= a) {                                                      // before the gene: it moves; slips just before it touch its start sign
        if (c0 > a - 40) push(k, { kind: dl === 0 ? 'point' : dl > 0 ? 'insert' : 'delete', where: 'before', pos: c0 - a, up: upWin(c, q, a, dl) });
        a -= dl; e -= dl; continue; }
      var gs = c.substring(a, e), nq = count(q, gs);
      if (nq > 0 && count(c, gs) > nq && c0 <= a && c1 >= e) { origin = { t: S.geno[chain[k]].t, gid: chain[k], how: 'dup' }; break; }   // one more copy than the parent had: born by duplication
      if (nq > 0) { var w = nearest(q, gs, a - (c0 < a ? dl : 0)); e = w + (e - a); a = w; continue; }   // carried over unchanged (it only moved)
      if (dl === 0) {                                                     // same length: changed letters inside the gene
        var diffs = []; for (var x = Math.max(a, c0); x < Math.min(e, c1); x++) if (c[x] !== q[x]) diffs.push(x);
        if (diffs.length && diffs.length <= 6) { var seenC = {}; diffs.forEach(function (x) { var ci = Math.floor((x - a) / 3); if (seenC[ci]) return; seenC[ci] = 1; var cc = c.substr(a + ci * 3, 3), qc = q.substr(a + ci * 3, 3);
            push(k, { kind: 'point', where: 'gene', pos: x - a, ci: ci, codon: cc, was: qc, aa: CODON[cc] || '?', wasAa: CODON[qc] || '?', multi: diffs.length > 1 ? diffs.length : 0 }); }); continue; }
      } else if (c0 >= a && c1 <= e && Math.abs(dl) < 60) { push(k, { kind: dl > 0 ? 'insert' : 'delete', where: 'gene', pos: c0 - a, n: Math.abs(dl), win: win(c, q, a, c0) }); e -= dl; continue; }
      var hd = gs.substr(0, 24), w2 = nearest(q, hd, a);                 // look for its beginning in the parent
      if (w2 >= 0) { var sw = win(c, q, a, Math.max(a, c0)); sw.end = Math.min(36, c1 - (a + sw.ci * 3)); push(k, { kind: 'swap', where: 'gene', pos: Math.max(0, c0 - a), win: sw }); e = w2 + (e - a); a = w2; continue; }
      origin = { t: S.geno[chain[k]].t, gid: chain[k], how: 'new' }; break;
    }
    return { events: ev, origin: origin, depth: chain.length - 1 };
  }
  function describeGeno(S, gid, near) {   // an ancestor strain, shown as if it lived where the colony being viewed is now
    if (!S.geno[gid]) return null;
    var fake = { g: gid, x: near ? near.x : 0, y: near ? near.y : 0, B: B0, D: 0, E: 0, gen: 0, born: S.geno[gid].t, att: 0, id: -1 - gid, sym: -1, dir: 0 };
    var d = describeAgent(S, fake); d.ancestor = true; d.role = null; d.io = null; d.viruses = []; return d;
  }
  function describeAgent(S, a) {
    var G = S.geno[a.g], P = pheno(S, a.g), depth = 0, g = a.g;
    while (g >= 0 && S.geno[g] && depth < 100000) { g = S.geno[g].parent; depth++; }
    return {
      nutrients: (function () { if (!a.nu) return null; var hrs = Math.max(1, (S.t - a.born) / 3600); return [['ammonia', -a.nu[0] * 1000 / hrs], ['phosphate', -a.nu[1] * 1000 / hrs], ['hydrogen sulfide', -a.nu[2] * 1000 / hrs]].filter(function (x) { return x[1] < 0; }); })(),
      dormant: a.rest ? { days: (S.t - a.rest) / DAY, max: (4 + 8 * Math.min(1, P.F[FI.WALL])) * YEAR / DAY } : null,
      role: roleText(roleOf(a.io)),
      did: a.did ? Array.from(a.did) : null,
      io: (function () { if (!a.io) return null; var hrs = Math.max(1, (S.t - a.born) / 3600), o = [];   // measured average flow, µmol per hour
        for (var q = 0; q <= NS; q++) { var w = q === NS ? 'organics made' : ROLE_WORD[SPECIES[q].id]; if (w && a.io[q]) o.push([w, a.io[q] * 1000 / hrs]); } return o; })(),
      id: a.id, sp: (function () { var fo = S.forms[signature(phx(S, a))]; return fo && fo.sp ? { name: fo.sp, desc: fo.spd, full: fo.name, role: fo.role || null } : null; })(), B: a.B, D: a.D, E: a.E, gen: a.gen, born: a.born, att: a.att, gid: a.g, hue: G.hue, symbiont: a.sym >= 0 && S.geno[a.sym] ? { gid: a.sym, hue: S.geno[a.sym].hue, abilities: FUNCS.filter(function (f, fi) { return pheno(S, a.sym).F[fi] > 0.3 && SYM_SET[fi]; }).map(function (f) { return f.name; }) } : null, lineageDepth: depth - 1, genomeLength: G.seq.length,
      seq: G.seq, relatives: G.n, F: Array.from(P.F),
      topt: toptOf(phx(S, a)) - 273.15, rec: recOf(phx(S, a)), immune: a.sp ? a.sp.length : 0,
      viruses: (function () { var Pa = phx(S, a), k0 = patchOf(a.x, a.y), o = []; for (var v = 0; v < S.vir.length; v++) { var mm = doorMatch(Pa, S.vir[v]); if (mm > 0.01 && S.vp[v][k0] >= 1) o.push({ id: S.vir[v].id, fit: mm, n: S.vp[v][k0], door: S.vir[v].door >= 0 ? DOOR_NAMES[S.vir[v].door] : 'pump', remembered: !!(a.sp && a.sp.indexOf(S.vir[v].id) >= 0) }); } return o; })(), sleeping: a.pro ? (a.pro[1] >= 0 ? DOOR_NAMES[a.pro[1]] : 'pump') : null,
      body: (function () { var Pb = phx(S, a), b = Pb.body || bodyOf(Pb); return { D: b.D, cells: b.cells, multi: b.multi, len: b.len, sf: b.sf, upright: b.upright, life: b.life, elong: Pb.F[FI.ELONG], wall: Pb.F[FI.WALL] }; })(),
      regions: (function () { var Pb = phx(S, a); try { return regionsOf(S, a, Pb, Pb.body || bodyOf(Pb)); } catch (e) { return null; } })(),
      genes: P.genes.map(function (gn) { var best = null, bv = 0; for (var f in gn.acts) if (gn.acts[f] > bv) { bv = gn.acts[f]; best = +f; }
        return { at: gn.at, len: gn.len, strength: gn.strength, func: best, act: bv, prot: gn.prot, ph: PHYS ? physSummary(gn.prot) : null, acts: gn.acts,
          reg: gn.reg ? { sw: gn.reg.sw, repress: gn.reg.repress } : null, enz: gn.enz ? { name: RXP[gn.enz.r].name || null, text: RXP[gn.enz.r].text } : null, neu: gn.neu ? neuText(gn.neu, gn.neuIdx) : null, ctl: gn.ctl.map(function (c) { return { sw: c.sw, repress: c.repress }; }) }; })
    };
  }

  // ---- Ledgers ----
  // Nitrogen gas: most of the air, early Earth included. Dissolved N2 starts at equilibrium with it.
  function addNitrogenAir(S) {
    S.atm[IDX.N2] = 0.78 * AIR_MMOL; var c = SPECIES[IDX.N2].henry * 0.78 * 1000;
    for (var k = 0; k < N; k++) S.A[IDX.N2 * N + k] = c * VOL_L;
  }
  function totals(S) {
    var el = {}, e; ELEMENTS.forEach(function (x) { el[x] = 0; });
    var chem = 0, heat = 0, k, s;
    for (k = 0; k < N; k++) heat += S.T[k] * CAP;
    for (s = 0; s < NS; s++) {
      var sp = SPECIES[s], amt = (S.atm[s] + S.atmC[s]) + (S.crust[s] + S.crustC[s]) + (S.ocean[s] + S.oceanC[s]);
      for (k = 0; k < N; k++) amt += S.A[s * N + k];
      for (var l0 = 0; l0 < NL; l0++) for (k = 0; k < NX; k++) amt += S.mud[(l0 * NS + s) * NX + k];
      chem += amt * sp.Hf;
      for (e in sp.el) el[e] += amt * sp.el[e];
    }
    chem += S.water * WATER.Hf; el.H += S.water * 2; el.O += S.water;
    chem += lifeTotals(S, el);
    return { el: el, energy: heat + chem, heat: heat, chem: chem };
  }
  function check(S) {
    var now = totals(S), b = S.base, out = { elements: {}, ok: true };
    ELEMENTS.forEach(function (e) {
      var rel = Math.abs(now.el[e] - b.el[e]) / Math.max(1e-12, Math.abs(b.el[e]) + 1e-9);
      out.elements[e] = rel; if (rel > 1e-6) out.ok = false;
    });
    var expected = b.energy + S.ledger.sunIn + S.ledger.ventHeat - S.ledger.surfOut + (S.ledger.boltIn || 0) + (S.ledger.solOff || 0);
    out.energyDrift = (now.energy - expected) / Math.abs(b.heat);
    if (Math.abs(out.energyDrift) > 1e-6) out.ok = false;
    return out;
  }
  function fingerprint(S) { // FNV-1a over the raw state bytes
    var h = 0x811C9DC5, arrs = [S.A, S.T, S.mud, S.atm];
    for (var a = 0; a < arrs.length; a++) {
      var u = new Uint8Array(arrs[a].buffer, arrs[a].byteOffset, arrs[a].byteLength);
      for (var i = 0; i < u.length; i += 7) { h ^= u[i]; h = Math.imul(h, 0x01000193); }
    }
    var ag = S.agents || [], fa = new Float64Array(4);
    for (var q = 0; q < ag.length; q++) {
      fa[0] = ag[q].x; fa[1] = ag[q].y; fa[2] = ag[q].B; fa[3] = ag[q].E + ag[q].g;
      var ub = new Uint8Array(fa.buffer); for (var z = 0; z < 32; z += 3) { h ^= ub[z]; h = Math.imul(h, 0x01000193); }
    }
    return ('00000000' + (h >>> 0).toString(16)).slice(-8);
  }
  function stats(S) {
    var o = {}, s, k;
    var tsum = 0, tmax = -1e9; for (k = 0; k < N; k++) { if (TERR && !WET[k]) continue; tsum += S.T[k]; if (S.T[k] > tmax) tmax = S.T[k]; }
    o.meanT = tsum / NWET - 273.15; o.maxT = tmax - 273.15;
    o.mean = {}; for (s = 0; s < NS; s++) { var a = 0; for (k = 0; k < N; k++) a += S.A[s * N + k]; o.mean[SPECIES[s].id] = a / (NWET * VOL_L); }
    var hp = o.mean.Hp; o.pH = -DM.log10(Math.max(1e-14, hp * 1e-3));
    o.atm = {}; for (s = 0; s < NS; s++) if (SPECIES[s].henry) o.atm[SPECIES[s].id] = S.atm[s] / AIR_MMOL;
    o.sed = {}; o.mudConc = []; for (s = 0; s < NS; s++) { var z = 0; for (var l1 = 0; l1 < NL; l1++) for (k = 0; k < NX; k++) z += S.mud[(l1 * NS + s) * NX + k]; o.sed[SPECIES[s].id] = z; }
    for (var l2 = 0; l2 < NL; l2++) { var mc = {}; ['PO4', 'NH3', 'H2S', 'CH4', 'Fe', 'O2', 'H2', 'Hp'].forEach(function (id) { var z2 = 0; for (k = 0; k < NX; k++) z2 += S.mud[(l2 * NS + IDX[id]) * NX + k]; mc[id] = z2 / (NX * PORE[l2]); }); o.mudConc.push(mc); }
    return o;
  }

  // ---- Save files: 'EVO1' + header length + JSON header + raw Float64 arrays ----
  var VERSION = 3;   // v3.0: living mud and physical proteins; v2 saves open in the v2.4 engine (/v2.4/)
  function packSeq(seq) { var out = '', map = { A: 0, C: 1, G: 2, T: 3 }, ch = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    for (var i = 0; i < seq.length; i += 3) { var v = 0; for (var j = 0; j < 3; j++) v = v * 4 + (i + j < seq.length ? map[seq[i + j]] : 0); out += ch[v]; }
    return seq.length + ':' + out; }
  function unpackSeq(p) { var c = p.indexOf(':'), len = +p.slice(0, c), body = p.slice(c + 1), ch = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', b = 'ACGT', s = '';
    for (var i = 0; i < body.length; i++) { var v = ch.indexOf(body[i]); s += b[(v >> 4) & 3] + b[(v >> 2) & 3] + b[v & 3]; }
    return s.slice(0, len); }
  function serialize(S) {
    var head = {
      v: VERSION, seed: S.seed, step: S.step, t: S.t, water: S.water, ledger: S.ledger, surge: S.surge,
      surgeUntil: S.surgeUntil, nextSurgeCheck: S.nextSurgeCheck, events: S.events, firsts: S.firsts,
      chemv: CHEMV, storming: S.storming || 0, stormX: S.stormX || null, boltN: S.boltN || 0, runP: S.runP || 0, runFe: S.runFe || 0, ldrift: S.ldrift || null, clT: S.clT ? Array.from(S.clT.entries()).map(function (e) { return [e[0]].concat(e[1]); }) : [], glow: (function () { var o = []; for (var q = 0; q < N; q++) if (S.glow[q]) o.push(q, S.glow[q]); return o; })(), rs: S.rs.a, gs: S.gs === undefined ? null : S.gs, base: S.base, ocean: Array.from(S.ocean), crustC: Array.from(S.crustC), atmC: Array.from(S.atmC), oceanC: Array.from(S.oceanC), flowA: S.flowA || 0, fp: fingerprint(S), saved: Date.now(),
      grid: [NX, NY, NS],
      life: {
        seeded: S.lifeSeeded, rest: S.agents.filter(function (a) { return a.rest || a.idle; }).map(function (a) { return [a.id, a.rest || 0, Math.round(a.idle || 0)]; }), createdAt: S.createdAt || null, dc: S.dc || null, dcs: S.dcs || null, daily: S.daily || null, story: S.life || null, formK: S.formK || 0, dayRec: S._dayRec === undefined ? null : S._dayRec, nextVir: S.nextVir || 0, vmutT: S.vmutT || null, vir: (S.vir || []).map(function (v) { return [v.id, v.rec, v.parent, v.t, v.n || 0, v.door, v.temp || 0, v.cargo || null]; }), vp: (S.vp || []).map(function (arr) { var o = []; for (var q = 0; q < N; q++) if (arr[q]) o.push(q, arr[q]); return o; }), hasPred: !!S.hasPred, hasConj: !!S.hasConj, hasComp: !!S.hasComp, hasBrain: !!S.hasBrain, edna: (S.edna || []).map(function (f) { return [f.k, f.t, packSeq(f.seq)]; }), nextGeno: S.nextGeno, nextAgent: S.nextAgent, nextCluster: S.nextCluster, forms: S.forms, hist: S.hist, stats: S.stats, lastDieOff: S.lastDieOff || null, eraDayAt: S.eraDayAt || 0, eraDayMsg: S.eraDayMsg || null, lastBoom: S.lastBoom || null, lastSpBoom: S.lastSpBoom || null,
        agents: S.agents.map(function (a) { var q = [a.x, a.y, a.B, a.D, a.E, a.g, a.gen, a.born, a.att, a.dir, a.id, a.cl || 0]; var x = a.sp || a.pro;
          if (a.lw || a.pe !== undefined) { q.push(a.nm || 0, a.sym, a.sp || 0, a.pro || 0, a.lw || 0, a.pe === undefined ? null : a.pe); return q; }   // v3.1: learned connections and last energy
          if (a.nm || a.sym >= 0 || x) q.push(a.nm || 0); if (a.sym >= 0 || x) q.push(a.sym); if (x) q.push(a.sp || 0); if (a.pro) q.push(a.pro); return q; }),
        geno: Object.keys(S.geno).map(function (id) { var g = S.geno[id]; return [+id, packSeq(g.seq), g.parent, g.t, g.n, g.hue]; })
      }
    };
    var js = new TextEncoder().encode(JSON.stringify(head));
    var hdr = 8 + js.length, pad = (8 - hdr % 8) % 8;
    var arrs = [S.A, S.T, S.light, S.mud, S.atm, S.crust], total = hdr + pad;
    arrs.forEach(function (a) { total += a.byteLength; });
    var buf = new ArrayBuffer(total), u8 = new Uint8Array(buf), dv = new DataView(buf);
    u8.set([69, 86, 79, 49], 0); dv.setUint32(4, js.length, true); u8.set(js, 8);
    var off = hdr + pad;
    arrs.forEach(function (a) { u8.set(new Uint8Array(a.buffer, a.byteOffset, a.byteLength), off); off += a.byteLength; });
    return buf;
  }
  function readHeader(buf) {
    var u8 = new Uint8Array(buf), dv = new DataView(buf);
    if (u8[0] !== 69 || u8[1] !== 86 || u8[2] !== 79 || u8[3] !== 49) throw new Error('Not an Evolution Sim save file');
    var len = dv.getUint32(4, true);
    return { head: JSON.parse(new TextDecoder().decode(u8.subarray(8, 8 + len))), off: 8 + len + (8 - (8 + len) % 8) % 8 };
  }
  function deserialize(buf) {
    var r = readHeader(buf), h = r.head, off = r.off;
    var oldNS = h.grid[2];
    if (h.grid[0] !== NX || h.grid[1] !== NY || oldNS > NS) throw new Error('Save is from a different world layout');
    if (h.v !== VERSION) throw new Error('This save is from engine v' + (h.v === 2 ? '2' : h.v) + '. Open it with that version of the site (for example /v2.4/).');
    var S = create(h.seed);
    // v1 saves came before dead-organic-matter existed: their arrays are one species shorter (POM was added last)
    var nsF = oldNS / NS;
    THM.fill(0);
    [S.A, S.T, S.light, S.mud, S.atm, S.crust].forEach(function (a, idx) {
      var bytes = (idx === 0 || idx === 3 || idx === 4 || idx === 5) ? Math.round(a.byteLength * nsF) : a.byteLength;
      var src = new Float64Array(buf.slice(off, off + bytes)); a.fill(0); a.set(src); off += bytes;
    });
    S.storming = h.storming || 0; S.stormX = h.stormX || null; S.boltN = h.boltN || 0; S.runP = h.runP || 0; S.runFe = h.runFe || 0; S.ldrift = h.ldrift || null; S.clT = new Map(); (h.clT || []).forEach(function (e) { S.clT.set(e[0], e.slice(1)); }); S.glow.fill(0); if (h.glow) for (var gq = 0; gq + 1 < h.glow.length; gq += 2) S.glow[h.glow[gq]] = h.glow[gq + 1];
    S.step = h.step; S.t = h.t; S.water = h.water; S.ledger = h.ledger; S.surge = h.surge; S.surgeUntil = h.surgeUntil;
    if (h.ocean) S.ocean.set(h.ocean.slice(0, NS));
    if (h.crustC) S.crustC.set(h.crustC.slice(0, NS)); if (h.atmC) S.atmC.set(h.atmC.slice(0, NS)); if (h.oceanC) S.oceanC.set(h.oceanC.slice(0, NS));
    S.nextSurgeCheck = h.nextSurgeCheck; S.events = h.events; S.firsts = h.firsts; setTerrain(!!(h.firsts && h.firsts.terrain)); S.rs.a = h.rs; S.gs = h.gs === undefined ? null : h.gs; S.base = h.base; S.flowA = h.flowA;
    // The current field is rebuilt every 10 steps; saves are only made on those boundaries, so rebuild it now.
    if (S.step % 10 === 0) { buildFlow(S); }
    if (h.life) {
      var lf = h.life; S.lifeSeeded = lf.seeded; S.createdAt = lf.createdAt || null; S.nextGeno = lf.nextGeno; S.hist = lf.hist; S.stats = lf.stats; S.lastDieOff = lf.lastDieOff || undefined; S.eraDayAt = lf.eraDayAt || 0; S.eraDayMsg = lf.eraDayMsg || null; S.lastBoom = lf.lastBoom || undefined; S.lastSpBoom = lf.lastSpBoom || undefined;
      S.geno = {}; lf.geno.forEach(function (g) { S.geno[g[0]] = { seq: unpackSeq(g[1]), parent: g[2], t: g[3], n: g[4], hue: g[5] }; });
      S.nextAgent = lf.nextAgent || 0; S.hasPred = !!lf.hasPred; S.hasConj = !!lf.hasConj; S.hasComp = !!lf.hasComp; S.hasBrain = !!lf.hasBrain; S.edna = (lf.edna || []).map(function (f) { return { k: f[0], t: f[1], seq: unpackSeq(f[2]) }; }); S.nextCluster = lf.nextCluster || 0; S.forms = lf.forms || {};
      S.agents = lf.agents.map(function (q) { var a = mkAgent(q[10] !== undefined ? q[10] : S.nextAgent++, q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7], q[8], q[9], q[11] || 0); if (q[12]) a.nm = q[12]; if (q[13] !== undefined) a.sym = q[13]; if (q[14]) a.sp = q[14]; if (q[15]) a.pro = q[15]; if (q[16]) a.lw = q[16]; if (q[17] !== undefined && q[17] !== null) a.pe = q[17]; return a; });
      S.dc = lf.dc || undefined; S.dcs = lf.dcs || undefined; S.daily = lf.daily || undefined; S.life = lf.story || undefined; S.formK = lf.formK || 0; if (lf.dayRec !== null && lf.dayRec !== undefined) S._dayRec = lf.dayRec; S.nextVir = lf.nextVir || 0; S.vmutT = lf.vmutT || undefined; S.vir = (lf.vir || []).map(function (v) { return { id: v[0], rec: v[1], parent: v[2], t: v[3], n: v[4], door: v[5] === undefined ? -1 : v[5], temp: v[6] || 0, cargo: v[7] || null }; });
      if (lf.rest && lf.rest.length) { var rm = new Map(); lf.rest.forEach(function (q) { rm.set(q[0], q); }); S.agents.forEach(function (a) { var q = rm.get(a.id); if (q) { a.rest = q[1]; a.idle = q[2]; } }); }   // v3.3 resting cells
      S.vp = (lf.vp || []).map(function (sp) { var arr = new Float64Array(N); for (var q = 0; q + 1 < sp.length; q += 2) arr[sp[q]] = sp[q + 1]; return arr; });
      phenoCache.clear();
    }
    if (h.v === 1) { S.base = totals(S); S.base.energy -= S.ledger.sunIn + S.ledger.ventHeat - S.ledger.surfOut; log(S, 'Upgraded from a v0.2 save: life will be seeded into this pond.', 'info'); }
    else if (oldNS === NS && fingerprint(S) !== h.fp) throw new Error('Save file is damaged (fingerprint mismatch)');
    if (h.v !== 1 && (h.chemv || 1) < 3 && !S.atm[IDX.N2]) { addNitrogenAir(S); log(S, 'Upgraded to v2: nitrogen gas now fills the air and dissolves in the water, nitrate exists, and life can evolve ways to fix, burn and breathe nitrogen.', 'info'); }
    if (h.v !== 1 && (h.chemv || 1) !== CHEMV) { S.base = totals(S); S.base.energy -= S.ledger.sunIn + S.ledger.ventHeat - S.ledger.surfOut; if ((h.chemv || 1) < 2) log(S, 'Upgraded to real thermodynamics: reactions now run on Gibbs free energy, which depends on temperature and concentrations.', 'info'); }
    if (!S.firsts.solHeat) { S.firsts.solHeat = 1; if (S.firsts.solP) {   // the first v3.3 build left out the heat of dissolving iron phosphate: enter what this pond missed in the books, once. Nothing in the pond changes
      var c0 = check(S), mOK = ELEMENTS.every(function (e) { return c0.elements[e] < 1e-6; });
      if (mOK && c0.energyDrift > 0 && c0.energyDrift < 1e-4) S.ledger.solOff = c0.energyDrift * Math.abs(S.base.heat); } }
    if (oldNS < IDX.SIG + 1 && h.v !== 1) log(S, 'Upgraded to v0.6: gene switches, signals, gene swapping and cell glue can now evolve.', 'info');
    if (!S.firsts.up22 && S.lifeSeeded) { S.firsts.up22 = 1; log(S, 'Upgraded to v2.2: viruses can use six different surface proteins as doors, sleep inside a host\'s DNA and carry genes between cells; iron and phosphate can now form the mineral vivianite and sink; the floor is stirred up by storms and slowly buried; cells, dead matter and minerals now shade the water below them.', 'info'); }
    if (!S.firsts.up32) { S.firsts.up32 = 1; log(S, 'Upgraded to v3.2: real weather — storm clouds and overcast days now dim the sunlight that reaches the water.', 'info'); }
    if (!S.firsts.up18) { S.firsts.up18 = 1; log(S, 'Upgraded to v1.8: weather — the currents now shift, drift, reverse and strengthen with the seasons, and storms churn the pond every year or two.', 'info'); }
    if (!S.firsts.up17) { S.firsts.up17 = 1; log(S, 'Upgraded to v1.7: body plans — bodies can grow long, have a head and a tail with different jobs, swim with all their fins, grow up to 64 cells, and walled bodies anchored to the floor can grow upright like plants.', 'info'); }
    if (!S.firsts.up16) { S.firsts.up16 = 1; log(S, 'Upgraded to v1.6: endosymbiosis — hunters can evolve a way to keep a swallowed cell alive inside as a partner, using its metabolism and passing it to their daughters.', 'info'); }
    if (!S.firsts.up15) { S.firsts.up15 = 1; log(S, 'Upgraded to v1.5: bioluminescence — cells can evolve an enzyme that burns food with oxygen to make light, and neurons can make it flash. Eyes now see on a log scale, from a faint glow to full sun.', 'info'); }
    if (!S.firsts.up14) { S.firsts.up14 = 1; log(S, 'Upgraded to v1.4: better senses — eyespots and noses that tell which way things are, touch, body size, and two new signal chemicals (a short alarm call and a long-lasting scent mark).', 'info'); }
    if (!S.firsts.up13) { S.firsts.up13 = 1; log(S, 'Upgraded to v1.3: real nervous systems — neurons can now connect to other neurons and to themselves, giving cells memory, rhythms and chains of reflexes.', 'info'); }
    if (!S.firsts.up11) { S.firsts.up11 = 1; log(S, 'Upgraded to v1.1: Earth timeline — vents now fade as the planet cools, the sun brightens, land and rivers rise, ultraviolet burns the surface until an ozone layer forms, and rare catastrophes strike.', 'info'); }
    if (!S.firsts.up10) { S.firsts.up10 = 1; log(S, 'Upgraded to v1.0: bodies and behavior — cells in a cluster can take inner and outer jobs, and neurons can wire senses to actions (hunting in packs, fleeing, mating).', 'info'); }
    if (!S.firsts.up09) { S.firsts.up09 = 1; log(S, 'Upgraded to v0.9: dead cells now leave fragments of their DNA in the water, and cells can evolve a way to pick them up.', 'info'); }
    if (!S.firsts.up08) { S.firsts.up08 = 1; log(S, 'Upgraded to v0.8: enzymes — cells can now evolve any of 52 balanced chemical reactions, each set by the binding pockets of a protein.', 'info'); }
    if (S.lifeSeeded && S.agents.length) lifeCensus(S);
    return S;
  }

  return {
    serialize: serialize, deserialize: deserialize, readHeader: readHeader, familyTree: familyTree,
    lineageOf: lineageOf, describeGeno: describeGeno, makeShared: makeShared, signatureOf: function (S, a) { return signature(phx(S, a)); }, _body: function (P) { return bodyOf(P); }, bodyInfo: function (S, a) { var P = phx(S, a); return P.body || bodyOf(P); }, phenoFull: function (S, a) { return phx(S, a).F; }, _setSweep: function (v) { P_SWEEP = v; }, _setMutShare: function (v) { MUT_SHARE = v; }, _enzTest: { dieOffNews: dieOffNews, kill: kill, newVirus: newVirus, recOf: recOf, toptOf: toptOf, makeGene: function (p, sA, r) { return makeGene(p, sA, r); }, newGeno: newGeno, RXP: RXP, POCKET: POCKET, readGenome: readGenome, enzymeReaction: enzymeReaction }, formName: formName, attachShared: attachShared, setParallel: function (ctrl, helpers) { PAR = helpers > 0 ? { ctrl: ctrl, helpers: helpers } : null; },
    _doShare: doShare, _setCur: function (A, T) { CUR_A = A; CUR_T = T; },
    // read-only: the numbers behind the Summary tab (who is dormant and what they lack, why colonies died in the past day, which abilities are common)
    pondSummary: function (S) {
      var A = S.A, R = { n: 0, ok: 0, food: 0, P: 0, N: 0, days: 0, by: {}, at: [0, 0, 0], vent: 0 }, VN = ventsNow(S.seed, S.t, S.firsts.ventRand), ag = S.agents, days = [];
      for (var i = 0; i < ag.length; i++) { var a = ag[i]; if (!a.rest || a.dead) continue; R.n++; R.at[a.att || 0]++; if (a.att && VN.some(function (v) { return a.x > v.x0 * DX - 4 * DX && a.x < v.x1 * DX + 4 * DX; })) R.vent++; days.push(Math.max(0, S.t - a.rest) / DAY);
        var Fr = phx(S, a).F, k = patchOf(a.x, a.y), p = A[IDX.PO4 * N + k] / VOL_L, nh = A[IDX.NH3 * N + k] / VOL_L;   // the same test the engine uses for waking
        var okP = p / (0.0002 + p) * (0.02 + 0.98 * Math.min(1, Fr[FI.T_PO4])) > 0.12, okN = nh / (0.002 + nh) * Math.min(1, Fr[FI.T_NH3]) > 0.12 || nh > 0.01,
          okF = (A[IDX.H2 * N + k] / VOL_L > 0.0005 && (Fr[FI.E_CHEMO] > 0.3 || Fr[FI.E_METH] > 0.3)) || A[IDX.DOM * N + k] / VOL_L > 0.01 || (Fr[FI.PIG] > 0.3 && S.light[k] > 30);
        var sg = signature(phx(S, a)), mx = (4 + 8 * Math.min(1, Fr[FI.WALL])) * YEAR / DAY; var b = R.by[sg] || (R.by[sg] = { n: 0, ok: 0, food: 0, P: 0, N: 0, days: [], life: mx, old: null }); b.n++; b.life = Math.max(b.life, mx); if (!b.old || mx - days[days.length - 1] < b.old.max - b.old.days) b.old = { id: a.id, days: days[days.length - 1], max: mx }; b.days.push(days[days.length - 1]);
        [R, b].forEach(function (z) { if (okP && okN && okF) z.ok++; if (!okF) z.food++; if (!okP) z.P++; if (!okN) z.N++; }); }
      for (var bk in R.by) { var bd = R.by[bk].days.sort(function (x, y) { return x - y; }); R.by[bk].days = bd[bd.length >> 1]; R.by[bk].max = bd[bd.length - 1]; }
      days.sort(function (x, y) { return x - y; }); R.days = days.length ? days[days.length >> 1] : 0;
      var D = S.dcs || [], dead = null; if (D.length > 1) { var now = D[D.length - 1], old = D[0]; for (var j = D.length - 1; j >= 0; j--) if (now[0] - D[j][0] >= DAY - 1) { old = D[j]; break; }
        dead = {}; for (var c in CAUSE) dead[c] = Math.max(0, ((now[1] || {})[c] || 0) - ((old[1] || {})[c] || 0)); dead.hours = Math.round((now[0] - old[0]) / 3600); }
      // what each main species took in (-) and gave off (+) over the past day, from the hourly records
      var net = {}, hrs = 0; D.forEach(function (h) { if (h[0] <= S.t - DAY - 1 || !h[4]) return; hrs++; for (var w in h[4]) { h[4][w].U.forEach(function (x) { var o = net[x[0]] || (net[x[0]] = {}); o[w] = (o[w] || 0) - x[1]; }); h[4][w].M.forEach(function (x) { var o = net[x[0]] || (net[x[0]] = {}); o[w] = (o[w] || 0) + x[1]; }); } });
      // where energy and food came from over the same day, and how many colonies carry a living partner inside
      var src = null, srcH = 0, sym = 0; D.forEach(function (h) { if (h[0] <= S.t - DAY - 1 || !h[5]) return; srcH++; src = src || [0, 0, 0, 0, 0, 0, 0]; for (var w = 0; w < 7; w++) src[w] += h[5][w]; });
      for (i = 0; i < ag.length; i++) if (ag[i].sym >= 0 && !ag[i].dead) sym++;
      var dayAgo = null; for (var j2 = D.length - 1; j2 >= 0; j2--) if (S.t - D[j2][0] >= DAY - 3600) { dayAgo = D[j2][3]; break; }
      var C = S.census, fn = {}; if (C && C.pop && C.funcs) FUNCS.forEach(function (f, q) { fn[f.id] = C.funcs[q] / C.pop; });
      return { rest: R, dead: dead, lim: C && C.lim || null, fn: fn, cap: MAXPOP, dayAgo: dayAgo, net: net, hrs: hrs, src: src, srcH: srcH, sym: sym }; },
    // read-only: each species' life story, pieced together from the daily counts of the biggest species and the family tree.
    // REAL LIFE: like a fossil record, this has gaps. Only the 12 biggest species are counted each day, so small ones can seem to vanish and
    // return, and the cut-offs (what counts as leading, or as a rival) are choices, not facts.
    tales: function (S) {
      var rows = S.daily || [], W = 12 * DAY, win = [], cur = null, byK = {}, out = {}, k;
      for (k in S.forms) if (S.forms[k].k !== undefined) byK[S.forms[k].k] = S.forms[k];
      rows.forEach(function (r) { var id = Math.floor(r[0] / W); if (!cur || cur.id !== id) win.push(cur = { id: id, t: r[0], n: 0, s: {} }); cur.n++; if (r[1] > 0) (r[11] || []).forEach(function (q) { cur.s[q[0]] = (cur.s[q[0]] || 0) + q[1] / r[1]; }); });
      win.forEach(function (w) { var b = 0; for (var q in w.s) { w.s[q] /= w.n; if (w.s[q] > b) { b = w.s[q]; w.top = +q; } } });
      // who held the lead: a species counts once it has been the biggest for a third of a year in a row (two windows would be a blip)
      var reigns = []; win.forEach(function (w, i) { if (w.top === undefined) return; var l = reigns[reigns.length - 1]; if (l && l.k === w.top) { l.b = i; return; } if (win[i + 1] && win[i + 1].top === w.top && (!l || l.k !== w.top)) reigns.push({ k: w.top, a: i, b: i }); });
      reigns = reigns.filter(function (r, i) { return !i || reigns[i - 1].k !== r.k; });
      var sigOf = {}, SG = function (g) { if (sigOf[g] === undefined) sigOf[g] = signature(pheno(S, g)); return sigOf[g]; }, seen = {}, live = {};
      S.agents.forEach(function (a) { if (a.sym >= 0) return; var s = SG(a.g), L = live[s] = live[s] || []; if (L.length < 5 && L.indexOf(a.g) < 0) L.push(a.g); });
      // the species each living one last branched off from, by its own family tree (a lost species can appear again from a new parent)
      var anc = {}; for (var s0 in live) { var vote = {}, all = {}; live[s0].forEach(function (g) { var n = 0, near = null, past = {}; while (g >= 0 && S.geno[g] && n++ < 400) { var s = SG(g); if (s !== s0 && S.forms[s] && S.forms[s].sp) { if (!near) { near = s; vote[s] = (vote[s] || 0) + 1; } past[s] = 1; } g = S.geno[g].parent; } for (var p in past) all[p] = (all[p] || 0) + 1; });
        var bs = null; for (var v in vote) if (!bs || vote[v] > vote[bs]) bs = v; anc[s0] = { near: bs, all: Object.keys(all).filter(function (p) { return all[p] === live[s0].length; }) }; }
      var kids = {}; for (k in S.forms) { var f = S.forms[k], n = 0, p = f.from, been = {}; while (p && S.forms[p] && !been[p] && n++ < 500) { been[p] = 1; (kids[p] = kids[p] || [0, 0])[0]++; if (!f.extinct) kids[p][1]++; p = S.forms[p].from; } }
      for (k in S.forms) { var fo = S.forms[k], K = fo.k, o = { kids: kids[k] || [0, 0], near: anc[k] ? anc[k].near : null }; out[k] = o;
        if (!fo.extinct) { o.heirs = 0; for (var q2 in anc) if (q2 !== k && S.forms[q2] && !S.forms[q2].extinct && anc[q2].all.indexOf(k) >= 0) o.heirs++; }
        if (K === undefined || !win.length) continue;
        var i0 = win.findIndex(function (w) { return w.s[K] > 0; }); if (i0 < 0) continue; var sh = win.map(function (w) { return w.s[K] || 0; }), end = fo.extinct ? win.reduce(function (m, w, i) { return w.s[K] ? i : m; }, i0) : win.length - 1;
        var bi = sh.indexOf(Math.max.apply(null, sh)); o.best = [win[bi].t, sh[bi]]; o.now = sh[win.length - 1];
        var B = Math.min(90, end - i0 + 1), line = []; for (var b = 0; b < B; b++) { var x0 = i0 + Math.floor(b * (end - i0 + 1) / B), x1 = i0 + Math.floor((b + 1) * (end - i0 + 1) / B), m2 = 0; for (var x = x0; x < Math.max(x1, x0 + 1); x++) m2 += sh[x]; line.push(+(m2 / Math.max(1, x1 - x0)).toFixed(3)); } o.line = line; o.span = [win[i0].t, win[end].t];
        // gone (fewer than 3 colonies) for a year or more, then back
        var gap = 0, back = 0, lb = 0; for (x = i0; x <= end; x++) { if (sh[x]) { if (gap >= 3) { back++; lb = win[x].t; } gap = 0; } else if (Object.keys(win[x].s).length < 12) gap++; } o.back = [back, lb];
        if (S.life && S.life.w.length) { var tl = [0, 0, 0, 0, 0, 0], bn = 0, ar = 0, days = 0; S.life.w.forEach(function (w) { w[2].forEach(function (r) { if (r[0] !== K) return; bn += r[2]; ar += r[3]; days += r[1] * w[1] / 24; for (var c = 0; c < 6; c++) tl[c] += r[4 + c]; }); });
          if (days > 0) o.toll = { since: S.life.t0, born: bn, came: ar, dead: tl, days: days }; }
        var mine = reigns.filter(function (r) { return r.k === K; }); if (!mine.length) continue;
        var led = 0; win.forEach(function (w) { if (w.top === K) led++; }); o.led = +(led / 3).toFixed(1);
        var main = mine.reduce(function (a, r) { return r.b - r.a > a.b - a.a ? r : a; }), fi = reigns.indexOf(mine[0]), la = reigns.indexOf(mine[mine.length - 1]), st = mine[0].a;
        o.took = [win[st].t, fi ? byK[reigns[fi - 1].k] && byK[reigns[fi - 1].k].sig : null];
        if (la < reigns.length - 1) o.lost = [win[reigns[la + 1].a].t, byK[reigns[la + 1].k] ? byK[reigns[la + 1].k].sig : null];
        o.turns = reigns.filter(function (r, i) { return i && r.a <= main.a && r.a > main.a - 60; }).length;   // changes of leader in the 20 years before its longest reign
        o.main = [win[main.a].t, win[main.b].t, (main.b - main.a + 1) / 3];
        // the rivals it faced: species with at least 8% on average in the 8 years before that reign
        var pre = win.slice(Math.max(0, main.a - 24), main.a + 1), av = {}; pre.forEach(function (w) { for (var q in w.s) if (+q !== K) av[q] = (av[q] || 0) + w.s[q] / pre.length; });
        o.rivals = Object.keys(av).filter(function (q) { return av[q] >= 0.08 && byK[q]; }).sort(function (a, b) { return av[b] - av[a]; }).slice(0, 6).map(function (q) { return byK[q].sig; });
        // with the recorder: births and deaths per colony per day in the year around the takeover, this species against those rivals together
        if (S.life && S.life.w.length) { var R0 = [0, 0, 0], R1 = [0, 0, 0]; S.life.w.forEach(function (w) { if (w[0] < win[main.a].t - YEAR / 2 || w[0] > win[main.a].t + YEAR / 2) return; w[2].forEach(function (r) { var me = r[0] === K, g = byK[r[0]] ? byK[r[0]].sig : ''; if (!me && o.rivals.indexOf(g) < 0) return; var q = me ? R0 : R1; q[0] += r[1] * w[1] / 24; q[1] += r[2]; q[2] += r[4] + r[5] + r[6] + r[7] + r[8] + r[9]; }); });
          if (R0[0] > 200 && R1[0] > 200) o.pace = [R0[1] / R0[0], R0[2] / R0[0], R1[1] / R1[0], R1[2] / R1[0]]; }
        var r50 = win.findIndex(function (w, i) { return i >= main.a && w.s[K] >= 0.8; }); if (r50 >= 0) o.r80 = win[r50].t;
        // hardest time once it had the pond well in hand
        if (main.b - main.a > 45) { var lo = null; for (x = Math.max(main.a + 15, r50 > 0 ? r50 : 0); x <= main.b; x++) if (sh[x] && (!lo || sh[x] < lo[1])) { var rv = null; for (var q3 in win[x].s) if (+q3 !== K && (!rv || win[x].s[q3] > win[x].s[rv])) rv = q3; lo = [win[x].t, sh[x], rv && byK[rv] ? byK[rv].sig : null, rv ? win[x].s[rv] : 0]; } o.low = lo; }
      }
      return out;
    },
    formsGallery: function (S) {
      var out = []; for (var k in S.forms) { var f = S.forms[k], ex = f.ex !== undefined && S.geno[f.ex] ? f.ex : null;
        out.push({ k: f.k, sig: f.sig, name: f.name, sp: f.sp || null, spd: f.spd || null, fromSp: f.from && S.forms[f.from] ? S.forms[f.from].sp || null : null, role: f.role || null, rest: f.extinct ? 0 : f.rest || 0, first: f.first, from: f.from, fromName: f.from && S.forms[f.from] ? S.forms[f.from].name : null, n: f.n, strains: f.strains || 0, peak: f.peak, last: f.last, extinct: f.extinct, rare: !!f.rare, died: f.died || null,
          F: ex !== null ? Array.from(pheno(S, ex).F) : null, hue: ex !== null ? S.geno[ex].hue : 150, ex: ex, rx: f.sig.split('+').filter(function (t) { if (!/^R\d+$/.test(t)) return false; var R = RXP[+t.slice(1)], lab = RX_LABEL[R.name] || (R.rev >= 0 ? RX_LABEL[RXP[R.rev].name] : null); return !(lab && f.sig.split('+').indexOf(lab) >= 0); }).map(function (t) { var R = RXP[+t.slice(1)]; return (R.name ? R.name.charAt(0).toUpperCase() + R.name.slice(1) + ': ' : 'Runs ') + R.text; }) }); }
      return { forms: out, pop: S.agents.length, t: S.t, daily: (S.daily || []).map(function (r) { return [r[0], r[1], r[12] || null, r[11] && r[11][0] ? r[11][0] : null]; }), hist: S.hist.filter(function (h, i) { return i % 6 === 0; }).map(function (h) { return [h[0], h[1]]; }) };
    },
    pack: function (buf) { return new Response(new Blob([buf]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer(); },
    unpack: function (buf) { var u = new Uint8Array(buf, 0, 2); if (u[0] !== 0x1f || u[1] !== 0x8b) return Promise.resolve(buf); return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); },
    FUNCS: FUNCS, describeAgent: describeAgent, phenoOf: function (S, a) { return phx(S, a).F; }, brainOf: function (S, a) { return phx(S, a).neu.length; }, SENSES: SENSES, ACTIONS: ACTIONS, FI: FI, readGenome: readGenome, CODON: CODON,
    SPECIES: SPECIES, IDX: IDX, NX: NX, NY: NY, N: N, DX: DX, DT: DT, DAY: DAY, YEAR_DAYS: YEAR_DAYS, VOL_L: VOL_L,
    VENT_X0: VENT_X0, VENT_X1: VENT_X1, PSI: PSI, H: H, L: L, MUD_LTH: LTH, NL: NL, physInfo: function (p) { return physInfo(p); }, physBind: function (p) { return physBind(p).best; }, _regions: function (S, a) { var P = phx(S, a), b = bodyOf(P); return regionsOf(S, a, P, { multi: true, sf: 0.5, kS: 1 }); }, RXP: RXP, _nursery: function (goal, len, seed) { var rc = rng(seed); return nurseryProtein(goal, len, function (n, r) { var s = ""; for (var i = 0; i < n; i++) s += r() < 0.42 ? "IVYWREL"[Math.floor(r() * 7)] : "ACDFGHKMNPQST"[Math.floor(r() * 13)]; return s; }, rc); }, RXKEY: RXKEY,
    floorRows: function () { return TERR ? Array.from(FB) : null; }, floorY: floorY, setNewTerrain: function (v) { TERR_NEW = !!v; },
    LAB: LAB, _mk: mkAgent, labPic: labPic, labWho: labWho, labAb: labAb, labStory: labStory, labFirsts: labFirsts, create: create, step: step, check: check, fingerprint: fingerprint, stats: stats, sunAt: sunAt, airTemp: airTemp, ventsNow: ventsNow, earthPlan: earthPlan, climate: climate, ozoneOf: ozoneOf, YEAR: YEAR,
    geneHistory: geneHistory, CODON: CODON, flowModes: flowModes, flowVel: flowVel, stormAt: stormAt, stormNow: stormNow, cloudAt: cloudAt, weatherSun: weatherSun, ENGINE: '3.3',
    flowAt: function (x, y) { // m/s at a point (for drawing drifting motes)
      var i = Math.max(0, Math.min(NX - 1, Math.floor(x / DX))), j = Math.max(0, Math.min(NY - 1, Math.floor(y / DX)));
      var k = j * NX + i; return [UF[k], VF[j * NX + i] + VF[Math.min(NY, j + 1) * NX + i]];
    }
  };
})();
if (typeof module !== 'undefined') module.exports = EvoSim;
