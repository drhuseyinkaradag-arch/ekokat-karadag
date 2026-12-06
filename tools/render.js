/* render.js — sayfaları derleme anında ön-işler (Node). Kullanım:
   node tools/render.js <tr|en> <modül tabanı> <ana sayfa tabanı> <src dizini>
   Çıktı (stdout): JSON — modül görünümleri, gezinme, ana sayfa parçaları, sayılar. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const [lang, gBase, hBase, srcDir] = process.argv.slice(2);
global.window = global;
global.document = { documentElement: { lang } };
global.SITE = { base: gBase, group: '', page: '' };

const rd = f => fs.readFileSync(path.join(srcDir, f), 'utf8');
const app = ['core.js', 'refs.js', 'defs1.js', 'defs2.js', 'defs3.js'].map(rd).join('\n');

const HARNESS = `
const OUT = { lang: SITE.lang, views: {}, nav: {}, groups: [], calcCount: CALCS.length, refCount: Object.keys(REFS).length };
GROUPS.forEach(g => { OUT.groups.push({ key: g[0], name: g[1], desc: g[2], count: countIn(g[0]) }); });
GROUPS.forEach(g => { OUT.views[g[0]] = groupHTML(g[0], true); });
GROUPS.map(g => g[0]).concat(['about', '']).forEach(k => { OUT.nav[k] = navHTML(k); });
OUT.cards = CALCS.map(c => ({ id: c.id, t: strip(c.t), d: strip(c.d || ''), g: c.g }));
OUT.ptForm = patientHTML();
OUT.icons = {}; Object.keys(ICO).forEach(k => { OUT.icons[k] = icon(k, 'md'); });
OUT.chip = chipHTML();

/* Ana sayfa parçaları (ana sayfa tabanıyla) */
SITE.base = ${JSON.stringify(hBase)};
OUT.tiles = '<ul class="tiles">' + GROUPS.filter(g => g[0] !== 'kaynak').map(g => '<li><a class="tile ch-' + CH[g[0]] + '" href="' + pageURL(g[0]) + '">' + icon(g[0], 'md') + '<span class="tn">' + g[1] + '</span><span class="td">' + g[2] + '</span><span class="tc">' + countIn(g[0]) + (EN ? (countIn(g[0]) === 1 ? ' calculator' : ' calculators') : ' hesaplayıcı') + '</span></a></li>').join('') + '</ul>';
const FEAT = [['kateter', 'hemo'], ['zskor', 'phn'], ['konjenital', 'shunt'], ['girisim', 'paidx'], ['rn', 'conot'], ['biv', 'avsdu'], ['konjenital', 'rtof'], ['girisim', 'coa'], ['aort', 'aorta']];
OUT.featured = '<ul class="feats">' + FEAT.map(([g, id]) => '<li><a class="feat" href="' + pageURL(g) + '#' + id + '"><b>' + BY[id].t + '</b><span>' + (BY[id].d || '') + '</span></a></li>').join('') + '</ul>';
{
  const c = BY.hemo, res = c.run(defaultVals(c), derive());
  OUT.oxi = res.pre;
  OUT.oxiOut = (res.out || []).slice(0, 4).map(r => [strip(r.l), strip(r.vs), strip(r.u)]);
}
{
  const c = BY.aorta, D = derive(), res = c.run(defaultVals(c), D);
  const svg = { innerHTML: '' };
  res.draw(svg, 560, 186);
  OUT.ruler = '<svg viewBox="0 0 560 186" role="img" aria-label="' + strip(c.t) + '">' + svg.innerHTML.replace(/(\d+\.\d)\d+/g, '$1') + '</svg>';
  const a = res.out[0];
  OUT.aortaHead = { l: strip(a.l), v: strip(a.vs), u: a.u, g: strip(a.g || ''), f: a.f || '' };
  OUT.aortaNext = res.out[1] ? [strip(res.out[1].l), strip(res.out[1].vs)] : null;
}
global.__OUT = OUT;
`;

const bundle = rd('calc.js') + "\n;(function(){\n'use strict';\n" + app + '\n' + HARNESS + '\n})();\n';
vm.runInThisContext(bundle, { filename: 'ekokat-bundle.js' });
process.stdout.write(JSON.stringify(global.__OUT));
