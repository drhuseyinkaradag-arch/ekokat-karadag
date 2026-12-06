/* core.js — arayüz motoru: hasta paneli, kart motoru, gezinme, arama, kopyalama (iki dilli, çok sayfalı) */
const K = window.KCalc;
const EN = K.EN, L = K.L, LOC = EN ? 'en-US' : 'tr-TR';
const PAGES = {
  tr: { home: '', aort: 'aort/', kateter: 'kateter/', girisim: 'girisim/', konjenital: 'konjenital/', zskor: 'z-skor/', darlik: 'darlik/', yetersizlik: 'yetersizlik/', fonksiyon: 'fonksiyon/', basinc: 'basinc/', hacim: 'hacim/', temel: 'temel/', kaynak: 'kaynaklar/', about: 'hakkinda/' },
  en: { home: 'en/', aort: 'en/aorta/', kateter: 'en/cath/', girisim: 'en/intervention/', konjenital: 'en/congenital/', zskor: 'en/z-scores/', darlik: 'en/stenosis/', yetersizlik: 'en/regurgitation/', fonksiyon: 'en/function/', basinc: 'en/pressure/', hacim: 'en/volume-flow/', temel: 'en/basics/', kaynak: 'en/references/', about: 'en/about/' }
};
const BD = (typeof document !== 'undefined' && document.body && document.body.dataset) || {};
const SITE = Object.assign({ base: './', group: '', page: '' }, window.SITE || {}, BD.base ? { base: BD.base, group: BD.group || '', page: BD.page || '' } : {});
SITE.lang = EN ? 'en' : 'tr';
SITE.pages = PAGES[SITE.lang];
const isN = K.isN;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const num = s => {
  if (s == null) return null;
  s = String(s).trim().replace(/\s/g, '').replace(',', '.');
  if (s === '' || s === '-' || s === '.') return null;
  const x = Number(s);
  return isFinite(x) ? x : null;
};
const fmt = (x, d) => isN(x) ? x.toLocaleString(LOC, { minimumFractionDigits: d === undefined ? 1 : d, maximumFractionDigits: d === undefined ? 1 : d }) : '—';
const inVal = x => { if (!isN(x)) return ''; const s = String(+x.toFixed(4)); return EN ? s : s.replace('.', ','); };
const strip = s => String(s).replace(/<[^>]+>/g, '');

/* ---------- Hasta (sekme boyunca sessionStorage'da tutulur) ---------- */
const P0 = { age: 17, ageM: 0, sex: 'M', h: 182, w: 64, method: 'haycock', hr: 72, sbp: 118, dbp: 68, hb: 13.5, cr: 0.8 };
let P = Object.assign({}, P0);
try { const s = sessionStorage.getItem('ekokat-p'); if (s) P = Object.assign({}, P0, JSON.parse(s)); } catch (e) { /* depolama yok */ }
try { const m = localStorage.getItem('ekokat-bsa'); if (m && K.bsa[m]) P.method = m; } catch (e) { /* depolama yok */ }
const saveP = () => { try { sessionStorage.setItem('ekokat-p', JSON.stringify(P)); } catch (e) { /* yok */ } };
const BSA_LBL = { haycock: 'Haycock', mosteller: 'Mosteller', dubois: 'DuBois' };
function derive() {
  const has = isN(P.age) || isN(P.ageM);
  const age = has ? (isN(P.age) ? P.age : 0) + (isN(P.ageM) ? P.ageM : 0) / 12 : null;
  const ok = isN(P.h) && isN(P.w) && P.h > 0 && P.w > 0;
  const m = K.bsa[P.method] ? P.method : 'haycock';
  return Object.assign({}, P, {
    age, method: m,
    bsa: ok ? K.bsa[m](P.w, P.h) : null,
    bsaH: ok ? K.bsa.haycock(P.w, P.h) : null,
    bsaD: ok ? K.bsa.dubois(P.w, P.h) : null,
    bsaM: ok ? K.bsa.mosteller(P.w, P.h) : null,
    bmi: ok ? K.bmi(P.w, P.h) : null,
    ped: isN(age) ? age < 18 : false
  });
}
function pval(key) {
  const D = derive();
  if (key === 'bsa' || key === 'bsaH') return isN(D[key]) ? fmt(D[key], 3) : '';
  if (key === 'age') return isN(D.age) ? inVal(Math.round(D.age * 10) / 10) : '';
  return inVal(D[key]);
}

/* ---------- Tanım yardımcıları ---------- */
const CALCS = [], BY = {};
const def = c => { c.g = [].concat(c.g); CALCS.push(c); BY[c.id] = c; return c; };
const N = (k, l, u, x) => Object.assign({ k, l, u: u || '', t: 'n' }, x || {});
const S = (k, l, o, x) => Object.assign({ k, l, o, t: 's', v: o[0][0] }, x || {});
const C = (k, l, x) => Object.assign({ k, l, t: 'c' }, x || {});
let hdN = 0;
const Hd = (l, x) => Object.assign({ k: '_h' + (++hdN), l, t: 'h' }, x || {});
const R = (l, x, u, d, gr, extra) => Object.assign({ l, vs: typeof x === 'string' ? x : fmt(x, d), u: u || '', g: gr ? gr.g : '', f: gr ? gr.f : '' }, extra || {});
const T = (l, txt, gr) => ({ l, vs: txt, u: '', g: gr ? gr.g : '', f: gr ? gr.f : '', txt: true });
const isTxt = r => r.txt || /[A-Za-zÇĞİÖŞÜçğıöşü]/.test(strip(r.vs));
const GR = (g, f) => ({ g, f });
const clsLbl = c => c === '—' ? L('öneri', 'statement') : L('Sınıf ', 'Class ') + c;
const flagCls = c => ({ '1': 'hi', 'I': 'hi', '2a': 'hi', 'IIa': 'hi', '2b': 'mid', 'IIb': 'mid', 'III': 'mute' }[c] || 'mid');

/* Kılavuz bulgu listesi */
function findingsHTML(list, title) {
  if (!list || !list.length) return '';
  const groups = {};
  list.forEach(r => { (groups[r.src] = groups[r.src] || []).push(r); });
  return (title ? `<p class="sub">${title}</p>` : '') + '<div class="fgrid">' + Object.keys(groups).map(src => `
    <div class="fd"><p class="fds">${src}</p>
    ${groups[src].map(r => {
      const st = r.met ? `<span class="st ok-${flagCls(r.cls)}">${L('Karşılandı', 'Met')}</span>`
        : (isN(r.gap) && r.applies ? `<span class="st no">${fmt(r.gap, 0)} ${L('mm kaldı', 'mm to go')}</span>`
          : (r.applies === false ? `<span class="st na">${L('Koşul yok', 'Condition absent')}</span>` : r.noval ? `<span class="st na">${L('Ölçüm girilmedi', 'Not measured')}</span>` : `<span class="st no">${L('Karşılanmadı', 'Not met')}</span>`));
      return `<div class="fr${r.met ? ' met' : ''}"><span class="cl c-${flagCls(r.cls)}">${r.cls === '—' ? '–' : r.cls}</span><span class="ft">${r.t}${r.q ? `<small> · ${r.q}</small>` : ''}</span>${st}</div>`;
    }).join('')}</div>`).join('') + '</div>';
}

/* ---------- Kart ---------- */
function fieldHTML(c, f, px, hid) {
  const id = (px || '') + c.id + '-' + f.k, wid = 'w-' + id, h = hid ? ' hidden' : '';
  if (f.t === 'h') return `<p class="fh" id="${wid}"${h}>${f.l}</p>`;
  if (f.t === 'c') return `<label class="chk" id="${wid}"${h}><input type="checkbox" id="${id}" name="${f.k}"${f.v ? ' checked' : ''}><span>${f.l}</span></label>`;
  if (f.t === 's') return `<label class="fld${f.wide ? ' fw2' : ''}" id="${wid}"${h}><span class="fl">${f.l}</span><select id="${id}" name="${f.k}">${f.o.map(o => `<option value="${o[0]}"${String(o[0]) === String(f.v) ? ' selected' : ''}>${o[1]}</option>`).join('')}</select></label>`;
  const v = f.p ? pval(f.p) : inVal(f.v);
  return `<label class="fld${f.p ? ' lk' : ''}" id="${wid}"${h}><span class="fl">${f.l}${f.p ? ` <em title="${L('Hasta panelinden gelir', 'Comes from the patient panel')}">${L('hasta', 'patient')}</em>` : ''}</span><span class="fw"><input id="${id}" name="${f.k}" inputmode="decimal" autocomplete="off" value="${v}"${f.ph ? ` placeholder="${f.ph}"` : ''}>${f.u ? `<i>${f.u}</i>` : ''}</span>${f.hn ? `<small class="hn">${f.hn}</small>` : ''}</label>`;
}
/* Varsayılan değerler: tarayıcıdaki readVals ile aynı yuvarlamayı uygular (ön-işleme için) */
function defaultVals(c) {
  const v = {};
  c.f.forEach(f => {
    if (f.t === 'h') return;
    v[f.k] = f.t === 'c' ? !!f.v : f.t === 's' ? String(f.v) : num(f.p ? pval(f.p) : inVal(f.v));
  });
  return v;
}
function cardHTML(c, px, pre) {
  px = px || '';
  let v = null, D = null, res = null;
  if (pre) { D = derive(); v = defaultVals(c); try { res = c.run(v, D) || {}; } catch (e) { res = {}; } }
  const hid = f => !!(pre && f.show && !f.show(v, D));
  const mod = px ? GROUPS.find(g => g[0] === c.g[0]) : null;
  return `<article class="card${c.wide ? ' wide' : ''}" id="${px}${c.id}" data-id="${c.id}"${px ? ` data-px="${px}"` : ''}>
  <header class="ch">${mod ? `<a class="modl" href="${pageURL(mod[0])}#${c.id}">${mod[1]}</a>` : ''}<h3>${c.t}</h3>${c.d ? `<p>${c.d}</p>` : ''}</header>
  ${c.fig ? `<div class="fig ${c.fig}"><svg role="img" aria-label="${strip(c.t)}"></svg></div>` : ''}
  <div class="cb"><form class="fi" autocomplete="off" onsubmit="return false">${c.f.map(f => fieldHTML(c, f, px, hid(f))).join('')}</form><div class="ro" aria-live="polite">${pre ? renderRes(res) : ''}</div></div>
  <div class="rb">${pre ? (res.below || '') : ''}</div>
  <footer class="cf"><p class="refs">${(c.r || []).map(refChip).join('')}</p><div class="acts"><button type="button" class="btn" data-act="copy">${L('Kopyala', 'Copy')}</button><button type="button" class="btn gh" data-act="reset">${L('Örneğe dön', 'Reset example')}</button></div></footer>
</article>`;
}
function readVals(c, el) {
  const v = {};
  c.f.forEach(f => {
    if (f.t === 'h') return;
    const inp = el.querySelector('[name="' + f.k + '"]');
    if (!inp) return;
    v[f.k] = f.t === 'c' ? inp.checked : f.t === 's' ? inp.value : num(inp.value);
  });
  return v;
}
function renderRes(res) {
  let h = res.pre || '';
  const out = (res.out || []).filter(Boolean);
  if (out.length) {
    const a = res.nobig ? null : out[0], rest = res.nobig ? out : out.slice(1);
    if (a) {
      const tx = isTxt(a), long = tx && strip(a.vs).length > 40;
      h += `<div class="big ${a.f || ''}${tx ? ' bt' : ''}${long ? ' long' : ''}"><span class="bl">${a.l}</span><span class="bv">${a.vs}${a.u ? `<small> ${a.u}</small>` : ''}</span>${a.g ? `<span class="tag ${a.f}">${a.g}</span>` : ''}</div>`;
    }
    if (rest.length) h += `<dl class="rows">${rest.map(r => `<div class="rw"><dt>${r.l}</dt><dd><b${isTxt(r) ? ' class="tx"' : ''}>${r.vs}</b>${r.u ? ` <small>${r.u}</small>` : ''}${r.g ? ` <span class="tag ${r.f}">${r.g}</span>` : ''}</dd></div>`).join('')}</dl>`;
  } else if (!res.html) h += `<p class="empty">${res.empty || L('Sonuç için gerekli alanları doldurun.', 'Fill in the required fields to see the result.')}</p>`;
  if (res.html) h += res.html;
  if (res.warn && res.warn.length) h += res.warn.map(w => `<p class="warn">${w}</p>`).join('');
  if (res.notes && res.notes.length) h += `<ul class="nt">${res.notes.map(n => `<li>${n}</li>`).join('')}</ul>`;
  return h;
}
function compute(c, el) {
  const D = derive(), v = readVals(c, el);
  c.f.forEach(f => {
    if (!f.show) return;
    const w = el.querySelector('#w-' + (el.dataset.px || '') + c.id + '-' + f.k);
    if (w) w.hidden = !f.show(v, D);
  });
  let res;
  try { res = c.run(v, D) || {}; } catch (e) { res = { warn: [L('Hesaplama hatası: ', 'Calculation error: ') + e.message] }; if (window.console) console.error(e); }
  el._res = res;
  $('.ro', el).innerHTML = renderRes(res);
  $('.rb', el).innerHTML = res.below || '';
  if (c.fig) { el._draw = res.draw || null; drawFig(el); }
}
function drawFig(el) {
  const svg = el.querySelector('.fig svg');
  if (!svg) return;
  if (!el._draw) { svg.innerHTML = ''; return; }
  const W = svg.clientWidth, H = svg.clientHeight;
  if (W > 0 && H > 0) el._draw(svg, W, H);
}
const figRO = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(ents => ents.forEach(e => { const el = e.target.closest('.card'); if (el) drawFig(el); })) : null;
function mount(el) {
  const c = BY[el.dataset.id];
  if (!c) return;
  compute(c, el);
  const fg = el.querySelector('.fig');
  if (fg && figRO) figRO.observe(fg);
}
function copyText(c, el) {
  const res = el._res || {}, D = derive();
  const Lines = [strip(c.t)];
  Lines.push(L('Hasta: ', 'Patient: ') + (isN(D.age) ? fmt(D.age, 1) + L(' yaş, ', ' y, ') : '') + (D.sex === 'F' ? L('kadın', 'female') : L('erkek', 'male')) + (isN(D.bsa) ? L(', VYA ', ', BSA ') + fmt(D.bsa, 2) + ' m² (' + BSA_LBL[D.method] + ')' : ''));
  (res.out || []).filter(Boolean).forEach(r => Lines.push(strip(r.l) + ': ' + strip(r.vs) + (r.u ? ' ' + strip(r.u) : '') + (r.g ? ' (' + strip(r.g) + ')' : '')));
  (res.copy || []).forEach(x => Lines.push(strip(x)));
  (res.notes || []).forEach(n => Lines.push('• ' + strip(n)));
  Lines.push(L('EkoKat Karadağ · klinik karar destek amaçlıdır.', 'EkoKat Karadağ · for clinical decision support only.'));
  return Lines.join('\n');
}
function doCopy(btn, text) {
  const done = ok => { const o = btn.textContent; btn.textContent = ok ? L('Kopyalandı', 'Copied') : L('Kopyalanamadı', 'Copy failed'); setTimeout(() => { btn.textContent = o; }, 1600); };
  const fallback = () => {
    try {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      const ok = document.execCommand('copy'); document.body.removeChild(ta); done(ok);
    } catch (e) { done(false); }
  };
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => done(true), fallback);
    else fallback();
  } catch (e) { fallback(); }
}

/* ---------- Modüller ---------- */
const GROUPS = [
  ['aort', L('Aort ve cerrahi eşik', 'Aorta & surgical thresholds'), L('Tanıya ve gene göre hastaya özel cerrahi eşikler; ASI, AHI, kesit alanı/boy, z-skorları, büyüme hızı ve Marfan Ghent.', 'Patient-specific surgical thresholds by diagnosis and gene; ASI, AHI, area/height, z-scores, growth rate and Marfan Ghent.')],
  ['kateter', L('Kateter hemodinamisi', 'Cath hemodynamics'), L('Oksimetri şeması, Fick akımları, şant fraksiyonları, dirençler, PH sınıflaması, vazoreaktivite ve kapak alanı.', 'Oximetry diagram, Fick flows, shunt fractions, resistances, PH classification, vasoreactivity and valve area.')],
  ['girisim', L('Girişim planlama', 'Intervention planning'), L('PA indeksleri, balon ve cihaz seçimi, koarktasyon stent hedefi, kontrast ve heparin.', 'PA indices, balloon and device sizing, coarctation stent target, contrast and heparin.')],
  ['konjenital', L('Konjenital karar destek', 'Congenital decision support'), L('Opere Fallot\'ta PVR, şant kapatılabilirlik, VSD/PDA gradyanları ve Fontan ölçütleri.', 'PVR in repaired tetralogy, shunt operability, VSD/PDA gradients and Fontan criteria.')],
  ['zskor', L('Pediatrik z-skorları', 'Paediatric z-scores'), L('PHN 2017 yapı z-skorları, koroner z-skoru ve Kawasaki sınıflaması, aort kökü z-skoru.', 'PHN 2017 structure z-scores, coronary z-scores with Kawasaki classification, aortic root z-score.')],
  ['darlik', L('Kapak darlıkları', 'Valve stenosis'), L('Aort, mitral, pulmoner ve triküspit darlığında gradyan, alan ve şiddet.', 'Gradients, areas and severity in aortic, mitral, pulmonary and tricuspid stenosis.')],
  ['yetersizlik', L('Kapak yetersizlikleri', 'Valve regurgitation'), L('Süreklilik ve PISA ile yetersizlik hacmi, fraksiyonu ve EROA; yardımcı parametreler.', 'Regurgitant volume, fraction and EROA by continuity and PISA, with supportive parameters.')],
  ['fonksiyon', L('Ventrikül fonksiyonu', 'Ventricular function'), L('LV boyut ve kitle, EF, debi, dP/dt, FAC, MPI, TAPSE ve eksantrisite indeksi.', 'LV size and mass, EF, output, dP/dt, FAC, MPI, TAPSE and eccentricity index.')],
  ['basinc', L('Basınç tahmini', 'Pressure estimation'), L('RAB, RVSB/PASB, PADB, oPAB, LAB, PCWP, LVEDB, eko PVR ve PH olasılığı.', 'RAP, RVSP/PASP, PADP, mPAP, LAP, PCWP, LVEDP, echo PVR and PH probability.')],
  ['hacim', L('Hacim ve akım', 'Volume & flow'), L('Alan-uzunluk ile LV hacimleri, Doppler atım hacmi ve eko ile Qp/Qs.', 'Area-length LV volumes, Doppler stroke volume and echo Qp/Qs.')],
  ['temel', L('Temel hesaplar', 'Basics'), L('VYA, kesit alanı, Bernoulli, O2 içeriği, eGFR ve birim dönüşümleri.', 'BSA, cross-sectional area, Bernoulli, O2 content, eGFR and unit conversions.')],
  ['kaynak', L('Kaynaklar', 'References'), L('Kullanılan denklemler ve kılavuzlar.', 'Equations and guidelines used.')]
];
const ORDER = {
  aort: ['aorta', 'devroot', 'ghent'],
  kateter: ['hemo', 'vo2', 'qpqs', 'phclass', 'avt', 'gorlin', 'o2', 'wu'],
  girisim: ['coa', 'paidx', 'pbpv', 'bavp', 'asddev', 'pdadev', 'dbl', 'inoue', 'wilkins', 'contrast', 'heparin'],
  konjenital: ['rtof', 'shunt', 'coa', 'qpqseko', 'vsdpda', 'koroner', 'fontan'],
  zskor: ['phn', 'koroner', 'devroot'],
  darlik: ['as', 'ms', 'ps', 'ts', 'gorlin', 'wilkins', 'aspisa'],
  basinc: ['rvsp', 'phprob', 'rap', 'prp', 'mpap', 'pvrecho', 'vsdpda', 'lap', 'pcwp', 'lvedp', 'ei', 'phclass'],
  hacim: ['lvvol', 'co', 'qpqseko'],
  temel: ['bsa', 'csa', 'bern', 'o2', 'egfr', 'wu']
};
const pageURL = g => SITE.base + (SITE.pages[g] || '');
const countIn = g => g === 'kaynak' ? Object.keys(REFS).length : CALCS.filter(c => c.g.includes(g)).length;
const groupList = g => { const ord = ORDER[g] || [], rank = c => { const i = ord.indexOf(c.id); return i < 0 ? 99 : i; }; return CALCS.filter(c => c.g.includes(g)).sort((a, b) => rank(a) - rank(b)); };
function navHTML(cur) {
  return GROUPS.map(g => `<a href="${pageURL(g[0])}" data-g="${g[0]}"${g[0] === cur ? ' aria-current="page"' : ''}><span>${g[1]}</span><b>${countIn(g[0])}</b></a>`).join('');
}
function groupHTML(g, pre) {
  if (g === 'kaynak') return refsView();
  const grp = GROUPS.find(x => x[0] === g);
  return `<header class="mh"><h1>${grp[1]}</h1><p>${grp[2]}</p></header><div class="grid">${groupList(g).map(c => cardHTML(c, '', pre)).join('')}</div>`;
}
function renderNav() {
  const nav = $('#nav');
  if (!nav) return;
  if (!nav.children.length) nav.innerHTML = navHTML(SITE.group);
  const a = $('#nav a[aria-current]');
  if (a && window.innerWidth < 980 && nav.scrollTo) {
    const x = a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2;
    try { nav.scrollTo({ left: Math.max(0, x) }); } catch (e) { nav.scrollLeft = Math.max(0, x); }
  }
}
const isCalcGroup = g => g !== 'kaynak' && GROUPS.some(x => x[0] === g);
function renderGroup() {
  const view = $('#view');
  if (!view || !isCalcGroup(SITE.group)) return;
  view.innerHTML = groupHTML(SITE.group, false);
  $$('.card', view).forEach(mount);
}
function renderSearch(q) {
  const view = $('#view'), box = $('#sres');
  if (!box) return;
  if (!q) { box.hidden = true; box.innerHTML = ''; if (view) view.hidden = false; return; }
  const t = q.toLocaleLowerCase(LOC);
  const list = CALCS.filter(c => strip(c.t + ' ' + (c.d || '') + ' ' + (c.kw || '')).toLocaleLowerCase(LOC).includes(t));
  const safe = q.replace(/[<>&"]/g, '');
  box.innerHTML = `<header class="mh"><h2>${EN ? `${list.length} calculator${list.length === 1 ? '' : 's'} for “${safe}”` : `“${safe}” için ${list.length} hesaplayıcı`}</h2><p>${L('Aramayı temizlediğinizde sayfaya, girdiğiniz değerler korunarak dönersiniz.', 'Clear the search to return to the page; your entries are kept.')}</p></header><div class="grid">${list.map(c => cardHTML(c, 's-')).join('') || `<p class="empty">${L('Eşleşen hesaplayıcı yok. Örneğin “Qp”, “Gorlin”, “PISA”, “Nakata” deneyin.', 'No matching calculator. Try “Qp”, “Gorlin”, “PISA”, “Nakata”.')}</p>`}</div>`;
  box.hidden = false;
  if (view) view.hidden = true;
  $$('.card', box).forEach(mount);
}

/* ---------- Hasta paneli ---------- */
const PF = [
  ['age', L('Yaş', 'Age'), L('yıl', 'yr')], ['ageM', L('+ ay', '+ months'), L('ay', 'mo')], ['sex', L('Cinsiyet', 'Sex'), ''], ['h', L('Boy', 'Height'), 'cm'], ['w', L('Kilo', 'Weight'), 'kg'],
  ['method', L('VYA formülü', 'BSA formula'), ''], ['hr', L('Nabız', 'Heart rate'), L('/dk', '/min')], ['sbp', L('Sistolik KB', 'Systolic BP'), 'mmHg'], ['dbp', L('Diyastolik KB', 'Diastolic BP'), 'mmHg'], ['hb', 'Hb', 'g/dL'], ['cr', L('Kreatinin', 'Creatinine'), 'mg/dL']
];
function patientHTML() {
  return PF.map(([k, l, u]) => {
    if (k === 'sex') return `<label class="fld"><span class="fl">${l}</span><select id="pt-sex" name="sex"><option value="M"${P.sex === 'M' ? ' selected' : ''}>${L('Erkek', 'Male')}</option><option value="F"${P.sex === 'F' ? ' selected' : ''}>${L('Kadın / kız', 'Female')}</option></select></label>`;
    if (k === 'method') return `<label class="fld"><span class="fl">${l}</span><select id="pt-method" name="method">${Object.keys(BSA_LBL).map(m => `<option value="${m}"${P.method === m ? ' selected' : ''}>${BSA_LBL[m]}</option>`).join('')}</select></label>`;
    return `<label class="fld"><span class="fl">${l}</span><span class="fw"><input id="pt-${k}" name="${k}" inputmode="decimal" autocomplete="off" value="${inVal(P[k])}"><i>${u}</i></span></label>`;
  }).join('');
}
function chipHTML() {
  const D = derive();
  const parts = [];
  if (isN(D.bsa)) parts.push(`<b>${L('VYA', 'BSA')} ${fmt(D.bsa, 2)} m²</b> <span>${BSA_LBL[D.method]}</span>`);
  if (isN(D.bmi)) parts.push(`<b>BMI ${fmt(D.bmi, 1)}</b>`);
  if (isN(D.age)) parts.push(`<b>${fmt(D.age, 1)} ${L('yaş', 'y')}</b> <span>${D.ped ? L('pediatrik', 'paediatric') : L('erişkin', 'adult')}</span>`);
  return parts.length ? parts.join('<i></i>') : `<span>${L('Boy ve kilo girin', 'Enter height and weight')}</span>`;
}
function refreshLinked() {
  $$('#main .card').forEach(el => {
    const c = BY[el.dataset.id];
    if (!c) return;
    c.f.forEach(f => {
      if (!f.p) return;
      const inp = el.querySelector('[name="' + f.k + '"]');
      if (inp && !inp.dataset.dirty) inp.value = pval(f.p);
    });
    compute(c, el);
  });
  const chip = $('#chip');
  if (chip) chip.innerHTML = chipHTML();
}
