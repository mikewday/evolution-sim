// Plain words for the pond's own records. Shared by the pond page, the home page and the story pages: it changes how a record is shown,
// never the record itself, so older ponds read the same way and the engine is untouched.
const PLAIN = (function () {
  const cap = t => t ? t.charAt(0).toUpperCase() + t.slice(1) : t, low = t => t ? t.charAt(0).toLowerCase() + t.slice(1) : t;
  // cells named after a reaction the engine has a name for
  const WAY = { 'ammonia burning': 'ammonia burners', 'nitrate breathing with organics': 'nitrate breathers', 'nitrate breathing with hydrogen': 'nitrate breathers', 'nitrate to ammonia with hydrogen': 'nitrate breathers',
    'methane burning': 'methane burners', 'sulfide burning': 'sulfide burners', 'oxygen breathing': 'oxygen breathers', 'sulfate breathing with hydrogen': 'sulfate breathers', 'sulfate breathing with organics': 'sulfate breathers',
    'iron rusting for energy': 'iron rusters', 'rust breathing with organics': 'rust breathers', 'rust breathing with hydrogen': 'rust breathers', 'methane making': 'methane makers', 'methane eating without oxygen': 'methane eaters',
    'hydrogen carbon-fixing': 'hydrogen eaters', 'organics splitting': 'fermenters', 'sulfur photosynthesis': 'sulfur light-eaters', 'oxygenic photosynthesis': 'photosynthesizers' };
  const WORD = { 'H₂': 'hydrogen', 'CO₂': 'carbon dioxide', 'CH₄': 'methane', 'O₂': 'oxygen', 'H₂S': 'hydrogen sulfide', 'NH₃': 'ammonia', 'N₂': 'nitrogen gas', 'organics': 'dissolved food', 'Fe²⁺': 'iron', 'Fe²⁺S': 'iron sulfide', 'rust': 'rust', 'NO₃⁻': 'nitrate', 'SO₄': 'sulfate' };
  const side = x => x.split('+').map(t => t.trim().replace(/^[0-9.½]+\s*/, '')).filter(t => t && !/^(H₂O|H⁺|H|⁺|e⁻)$/.test(t)).map(t => WORD[t] || t);
  const and = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  function parts(r) { const s = r.split('→'); if (s.length !== 2) return null; const f = s[0].replace(/ \+ (\d* ?H⁺)/g, ''), g = s[1].replace(/ \+ (\d* ?H⁺)/g, ''); return { a: side(f), b: side(g) }; }
  function doing(r) { const p = parts(r); if (!p) return r; let out = p.b.filter(x => x !== 'carbon dioxide'); if (!out.length) out = p.b; return 'making ' + and(out) + (p.a.length ? ' from ' + and(p.a) : ''); }
  function way(r) { r = r.trim(); if (WAY[r]) return WAY[r]; const p = parts(r); if (!p) return 'cells that live by ' + r; return 'cells ' + doing(r).replace(/^making/, 'that can make'); }
  const US = [[/colour/g, 'color'], [/Colour/g, 'Color'], [/neighbour/g, 'neighbor'], [/Neighbour/g, 'Neighbor'], [/defence/g, 'defense'], [/Defence/g, 'Defense'], [/signalling/g, 'signaling'], [/metres\b/g, 'meters'], [/\bgrey\b/g, 'gray']];
  const us = s => { US.forEach(r => { s = s.replace(r[0], r[1]); }); return s; };
  const sci = s => s.replace(/(\d(?:\.\d+)?)e([+-]\d+)/g, (m, a, b) => { const v = Number(a + 'e' + b); return v >= 1 ? Math.round(v).toLocaleString('en-US') : String(+v.toPrecision(2)); });
  // one line of news
  function msg(s) {
    if (!s) return s; s = us(sci(String(s)));
    s = s.replace(/^Cells running (.+?) take over — (\d+%).*$/, (m, r, p) => cap(way(r)) + ' take over: now ' + p + ' of all colonies.')
      .replace(/^Sensing swimmers take over/, 'Sensing cells take over').replace(/ take over — (\d+%) of all colonies now carry this ability\.?$/, ' take over: now $1 of all colonies.')
      .replace(/^Sensing evolves — .*$/, 'Sensing evolves: cells can now tell what is around them. Those with a tail can steer by it.')
      .replace(/^A new metabolism evolves: a reaction never seen before — (.+?)\.?$/, (m, r) => 'A new way to live evolves: ' + doing(r) + '.')
      .replace(/^A new metabolism evolves: ([^(—]+?)(?: \([^)]*\))? — .*$/, 'A new way to live evolves: $1.')
      .replace(/^A typical day in a new era, five pond days after (.+?) took over\.?$/, (m, w) => 'A typical day, five pond days after ' + low(/^cells running /i.test(w) ? way(w.replace(/^cells running /i, '')) : w.replace(/sensing swimmers/i, 'sensing cells')) + ' took over.')
      .replace(/^First vivianite dissolving\.?$/, 'Minerals begin to dissolve, freeing phosphate that cells can use.').replace(/vivianite/g, 'phosphate rock')
      .replace(/^First ([a-z ]+?) forming\.?$/, 'The first $1 forms.');
    return s;
  }
  const formula = s => { const m = /(?:— |running )([^—]*?→[^—]*?)(?: take over|\.?$)/.exec(s || ''); return m ? m[1].trim().replace(/\.$/, '') : ''; };
  // eras: one plain name, for the biggest change of those that happened together
  const RANK = ['big-bodied life', 'bodies with heads', 'predators', 'photosynthesizers', 'oxygen-making cells', 'oxygen breathers', 'cells with neurons', 'clustering cells', 'cells with virus memory', 'nitrogen fixers', 'swimmers', 'methane eaters', 'cells living on methane', 'gene swappers', 'light-catching cells', 'methane makers', 'methane-making cells', 'organic eaters', 'scavengers', 'fermenters', 'mat-forming cells', 'cells that can rest', 'walled cells', 'sensing cells', 'a new metabolism'];
  const SHOW = { 'cells living on methane': 'cells that can use methane', 'a new metabolism': 'a new way to live', 'cells with virus memory': 'virus-proof cells', 'organic eaters': 'cells that eat dissolved food', 'big-bodied life': 'big bodies' };
  function era(name, starts) {   // starts: the takeovers that began it, which can name a vague one
    if (/^The age of a new metabolism$/.test(name || '')) { const m = /running nitrate breathing/i.test((starts || []).join(' ')) ? 'nitrate breathers' : ''; if (m) return 'The age of ' + m; }
    if (!/^The age of /.test(name || '')) return us(name || '');
    const L = name.replace(/^The age of /, '').replace(/sensing swimmers/g, 'sensing cells').replace(/inner and outer/g, 'inner & outer').split(' and ').map(x => x.replace(' & ', ' and '));
    const rk = x => { const i = RANK.indexOf(x); return i < 0 ? 15.5 : i; };
    const top = L.slice().sort((a, b) => rk(a) - rk(b))[0];
    return us('The age of ' + (SHOW[top] || top));
  }
  // a species' description follows what it was measured taking in; its name, given once, stays
  function diet(desc, role) {
    if (!desc) return desc; let d = us(desc); if (!role) return d;
    const T = (/takes in ([^,]+)/.exec(role) || [0, ''])[1], G = role.replace(/takes in [^,]+,?/, ''), m = /(hydrogen eater|methane eater|methane maker)$/.exec(d); if (!m || !T) return d;
    const ok = m[1] === 'hydrogen eater' ? /\bhydrogen(?! sulfide)/.test(T) : m[1] === 'methane eater' ? /methane/.test(T) : /methane/.test(G) || !/hydrogen(?! sulfide)|organics/.test(T);
    if (ok) return d;
    const first = T.split(' + ').filter(x => !/CO₂|ammonia|phosphate/.test(x))[0] || ''; const core = first === 'hydrogen' ? 'hydrogen eater' : first === 'organics' ? 'organic eater' : first === 'methane' ? 'methane eater' : /sulfide/.test(first) ? 'sulfide eater' : /iron/.test(first) ? 'iron eater' : null;
    if (!core) return d; d = d.slice(0, -m[1].length) + core;
    if (core === 'organic eater') d = d.replace(/organic-eating, /, '').replace(/, organic-eating (?=organic eater)/, ' ').replace(/organic-eating (?=organic eater)/, '');
    return d.replace(/^an? (?=[aeiou])/, 'an ').replace(/^an? (?=[^aeiou])/, 'a ').replace(/^a plain /, 'a plain ');
  }
  function nameNote(sp, desc) {   // when the name says one thing and the measurements another
    const g = (sp || '').split(' ')[0], says = { Methanovora: ['methane eater', 'use methane'], Methanogena: ['methane maker', 'make methane'] }[g];
    return says && desc && !desc.endsWith(says[0]) && !/^Methanogena/.test(sp) ? 'Its name comes from its genes, which let it ' + says[1] + '. What it was measured living on is different.' : says && desc && g === 'Methanogena' && !/methane mak/.test(desc) ? 'Its name comes from its genes, which let it make methane. It was not measured making much.' : '';
  }
  // what was happening: one or two plain sentences first; the full figures stay available
  function why(w) {
    if (!w) return ''; w = us(sci(w)); const out = [], n = x => +x.replace(/,/g, '');
    const pop = /population went from ([\d,]+) to ([\d,]+) colonies/.exec(w), dead = /colonies died, mostly from ([a-z ]+?) \((\d+)%\)/.exec(w);
    const NICE = { 'Dissolved organics': 'Dissolved food', 'Dissolved iron': 'Iron' };
    const fell = [], rose = []; w.replace(/(Hydrogen sulfide|Hydrogen|Dissolved organics|Ammonia|Phosphate|Oxygen|Methane|Nitrate|Sulfate|Dissolved iron|CO₂) (?:in the water fell (\d+)%|rose (more than 10|[\d.]+)-fold)/g, (m, c, f, r) => { (f ? fell : rose).push(NICE[c] || c); return m; });
    const food = L => L.filter(c => /^(Hydrogen|Dissolved food|Phosphate|Ammonia|Hydrogen sulfide)$/.test(c)).sort((a, b) => ['Hydrogen', 'Dissolved food', 'Phosphate', 'Ammonia', 'Hydrogen sulfide'].indexOf(a) - ['Hydrogen', 'Dissolved food', 'Phosphate', 'Ammonia', 'Hydrogen sulfide'].indexOf(b))[0];
    if (pop) { const a = n(pop[1]), b = n(pop[2]), f = food(fell), r = food(rose);
      if (b < a * 0.7) out.push('Numbers fell from ' + pop[1] + ' to ' + pop[2] + ' colonies in about a day' + (dead && /starv/.test(dead[1]) ? ', and most of the dead starved' : dead ? ', and most of the dead were lost to ' + dead[1] : '') + '.' + (f ? ' ' + f + ' in the water had run low.' : ''));
      else if (b > a * 1.4) out.push('Numbers grew from ' + pop[1] + ' to ' + pop[2] + ' colonies in about a day.' + (r ? ' ' + r + ' had been building up, so there was more to live on.' : f ? ' The growing crowd used up ' + low(f) + ' quickly.' : ''));
      else out.push('Overall numbers stayed fairly steady, at about ' + pop[2] + ' colonies.' + (f ? ' ' + f + ' in the water fell.' : r ? ' ' + r + ' in the water rose.' : '')); }
    const g = /([A-Z][a-z]+ [a-z]+(?: [a-z]+)?(?: [IVX]+)?) grew from (\d+) to (\d+)/.exec(w), l = /([A-Z][a-z]+ [a-z]+(?: [a-z]+)?(?: [IVX]+)?) fell from (\d+) to (\d+)/.exec(w);
    if (g && +g[3] - +g[2] >= 20) out.push('The biggest gain was ' + g[1] + ', from ' + (+g[2]).toLocaleString('en-US') + ' to ' + (+g[3]).toLocaleString('en-US') + '.'); else if (l && +l[2] - +l[3] >= 20) out.push('The biggest loss was ' + l[1] + ', from ' + (+l[2]).toLocaleString('en-US') + ' to ' + (+l[3]).toLocaleString('en-US') + '.');
    if (/vent surge had ended/.test(w)) out.push('A surge from the vents had just ended.');
    return out.length ? out.join(' ') : '';
  }
  return { msg, era, diet, nameNote, why, us, sci, way, doing, formula };
})();
export default PLAIN;
