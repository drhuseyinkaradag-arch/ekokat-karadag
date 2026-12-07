/* core.js — arayüz motoru: hasta paneli, kart motoru, gezinme, arama, kopyalama (iki dilli, çok sayfalı) */
const K = window.KCalc;
const EN = K.EN, L = K.L, LOC = EN ? 'en-US' : 'tr-TR';
const PAGES = {
  tr: { home: '', aort: 'aort/', kateter: 'kateter/', girisim: 'girisim/', konjenital: 'konjenital/', rn: 'rastelli-nikaidoh/', biv: 'biventrikuler/', zskor: 'z-skor/', darlik: 'darlik/', yetersizlik: 'yetersizlik/', fonksiyon: 'fonksiyon/', basinc: 'basinc/', hacim: 'hacim/', temel: 'temel/', kaynak: 'kaynaklar/', about: 'hakkinda/' },
  en: { home: 'en/', aort: 'en/aorta/', kateter: 'en/cath/', girisim: 'en/intervention/', konjenital: 'en/congenital/', rn: 'en/rastelli-nikaidoh/', biv: 'en/biventricular/', zskor: 'en/z-scores/', darlik: 'en/stenosis/', yetersizlik: 'en/regurgitation/', fonksiyon: 'en/function/', basinc: 'en/pressure/', hacim: 'en/volume-flow/', temel: 'en/basics/', kaynak: 'en/references/', about: 'en/about/' }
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
/* Kısa seçenekli listeler tek dokunuşla seçilen düğme grubu olarak çizilir */
const isSeg = f => f.o.length <= 3 && f.o.every(o => strip(o[1]).length <= 26) && !f.wide;
function fieldHTML(c, f, px, hid) {
  const id = (px || '') + c.id + '-' + f.k, wid = 'w-' + id, h = hid ? ' hidden' : '';
  if (f.t === 'h') return `<p class="fh" id="${wid}"${h}>${f.l}</p>`;
  if (f.t === 'c') return `<label class="chk" id="${wid}"${h}><input type="checkbox" id="${id}" name="${f.k}"${f.v ? ' checked' : ''}><span>${f.l}</span></label>`;
  if (f.t === 's' && isSeg(f)) return `<fieldset class="fld seg${f.o.length > 2 ? ' s3' : ''}" id="${wid}"${h}><legend class="fl">${f.l}</legend><div class="sg">${f.o.map((o, i) => `<label><input type="radio" name="${f.k}" id="${id}-${i}" value="${o[0]}"${String(o[0]) === String(f.v) ? ' checked' : ''}><span>${o[1]}</span></label>`).join('')}</div></fieldset>`;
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
  <footer class="cf"><p class="refs">${(c.r || []).map(refChip).join('')}</p><div class="acts"><button type="button" class="btn" data-act="report" title="${L('Girdiler, sonuçlar, kılavuz ölçütleri ve kaynaklarla yazdırılabilir rapor; PDF olarak kaydedilebilir', 'Printable report with inputs, results, guideline criteria and references; can be saved as PDF')}">${L('Rapor oluştur', 'Create report')}</button><button type="button" class="btn gh" data-act="clear" title="${L('Bu modüldeki bütün kartların ölçümlerini siler; yaş, cinsiyet, boy, kilo ve VYA korunur', 'Clears the measurements in every card of this module; age, sex, height, weight and BSA are kept')}">${L('Modülü temizle', 'Clear module')}</button><button type="button" class="btn gh" data-act="reset">${L('Örneğe dön', 'Reset example')}</button></div></footer>
</article>`;
}
function readVals(c, el) {
  const v = {};
  c.f.forEach(f => {
    if (f.t === 'h') return;
    const inp = el.querySelector('[name="' + f.k + '"]:checked') || el.querySelector('[name="' + f.k + '"]');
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
  Lines.push(L('EkoKat · klinik karar destek amaçlıdır.', 'EkoKat · for clinical decision support only.'));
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
  ['kateter', L('Kateter hemodinamisi', 'Cath hemodynamics'), L('Oksimetri şeması, Fick akımları, şant fraksiyonları, dirençler, PH sınıflaması, vazoreaktivite ve kapak alanı.', 'Oximetry diagram, Fick flows, shunt fractions, resistances, PH classification, vasoreactivity and valve area.')],
  ['zskor', L('Pediatrik z-skorları', 'Paediatric z-scores'), L('PHN 2017 yapı z-skorları, koroner z-skoru ve Kawasaki sınıflaması, aort kökü z-skoru.', 'PHN 2017 structure z-scores, coronary z-scores with Kawasaki classification, aortic root z-score.')],
  ['girisim', L('Girişim planlama', 'Intervention planning'), L('PA indeksleri, balon ve cihaz seçimi, koarktasyon stent hedefi, kontrast ve heparin.', 'PA indices, balloon and device sizing, coarctation stent target, contrast and heparin.')],
  ['konjenital', L('Konjenital karar destek', 'Congenital decision support'), L('Opere Fallot\'ta PVR, şant kapatılabilirlik, VSD/PDA gradyanları ve Fontan ölçütleri.', 'PVR in repaired tetralogy, shunt operability, VSD/PDA gradients and Fontan criteria.')],
  ['rn', L('Rastelli ve Nikaidoh', 'Rastelli and Nikaidoh'), L('TGA-VSD-LVOTO ve TGA tipi DORV: Rastelli, REV ve Nikaidoh arasında anatomik seçim ve STAT 2020 risk kategorisi.', 'TGA-VSD-LVOTO and TGA-type DORV: anatomical choice between Rastelli, REV and Nikaidoh, and the STAT 2020 risk category.')],
  ['biv', L('Biventriküler onarım adaylığı', 'Biventricular repair candidacy'), L('Unbalanced AVSD, borderline sol ve sağ ventrikül, ark hipoplazisi: tek mi iki ventrikül kararı için ölçütler.', 'Unbalanced AVSD, borderline left and right ventricle, arch hypoplasia: criteria for the one- or two-ventricle decision.')],
  ['aort', L('Aort ve cerrahi eşik', 'Aorta & surgical thresholds'), L('Tanıya ve gene göre hastaya özel cerrahi eşikler; ASI, AHI, kesit alanı/boy, z-skorları, büyüme hızı ve Marfan Ghent.', 'Patient-specific surgical thresholds by diagnosis and gene; ASI, AHI, area/height, z-scores, growth rate and Marfan Ghent.')],
  ['darlik', L('Kapak darlıkları', 'Valve stenosis'), L('Aort, mitral, pulmoner ve triküspit darlığında gradyan, alan ve şiddet.', 'Gradients, areas and severity in aortic, mitral, pulmonary and tricuspid stenosis.')],
  ['yetersizlik', L('Kapak yetersizlikleri', 'Valve regurgitation'), L('Süreklilik ve PISA ile yetersizlik hacmi, fraksiyonu ve EROA; yardımcı parametreler.', 'Regurgitant volume, fraction and EROA by continuity and PISA, with supportive parameters.')],
  ['fonksiyon', L('Ventrikül fonksiyonu', 'Ventricular function'), L('LV boyut ve kitle, EF, debi, dP/dt, FAC, MPI, TAPSE ve eksantrisite indeksi.', 'LV size and mass, EF, output, dP/dt, FAC, MPI, TAPSE and eccentricity index.')],
  ['basinc', L('Basınç tahmini', 'Pressure estimation'), L('RAB, RVSB/PASB, PADB, oPAB, LAB, PCWP, LVEDB, eko PVR ve PH olasılığı.', 'RAP, RVSP/PASP, PADP, mPAP, LAP, PCWP, LVEDP, echo PVR and PH probability.')],
  ['hacim', L('Hacim ve akım', 'Volume & flow'), L('Alan-uzunluk ile LV hacimleri, Doppler atım hacmi ve eko ile Qp/Qs.', 'Area-length LV volumes, Doppler stroke volume and echo Qp/Qs.')],
  ['temel', L('Temel hesaplar', 'Basics'), L('VYA, kesit alanı, Bernoulli, O2 içeriği, eGFR ve birim dönüşümleri.', 'BSA, cross-sectional area, Bernoulli, O2 content, eGFR and unit conversions.')],
  ['kaynak', L('Kaynaklar', 'References'), L('Kullanılan denklemler ve kılavuzlar.', 'Equations and guidelines used.')]
];
const ORDER = {
  aort: ['aorta', 'devroot', 'ghent', 'arch'],
  rn: ['conot', 'stat'],
  biv: ['avsdu', 'blv', 'rvb', 'arch'],
  kateter: ['hemo', 'vo2', 'qpqs', 'phclass', 'avt', 'gorlin', 'o2', 'wu'],
  girisim: ['coa', 'paidx', 'pbpv', 'bavp', 'asddev', 'pfo', 'pdadev', 'arch', 'dbl', 'inoue', 'wilkins', 'contrast', 'heparin'],
  konjenital: ['rtof', 'conot', 'stat', 'shunt', 'pfo', 'coa', 'qpqseko', 'vsdpda', 'koroner', 'fontan'],
  zskor: ['phn', 'koroner', 'devroot'],
  darlik: ['as', 'ms', 'ps', 'ts', 'gorlin', 'wilkins', 'aspisa'],
  basinc: ['rvsp', 'phprob', 'rap', 'prp', 'mpap', 'pvrecho', 'vsdpda', 'lap', 'pcwp', 'lvedp', 'ei', 'phclass'],
  hacim: ['lvvol', 'co', 'qpqseko'],
  temel: ['bsa', 'csa', 'bern', 'o2', 'egfr', 'wu']
};
/* Modül simgeleri (çizim) ve monitör kanal renkleri */
const ICO = {
  aort: '<path d="M17 45c-3-5-5-10-2-15 2-3 1-7 3-11 2-6 8-10 14-9 6 1 9 6 8 12v23"/><path d="M25 45c-1-4-2-9 0-13 2-3 0-7 2-11 2-3 4-4 6-3s2 3 2 5v22"/><path d="M23 12l-2-8M29 9.5V3M34 9l2-6"/>',
  kateter: '<path d="M4 44l5-5"/><path d="M8 40c7-3 11-9 14-16 4-8 8-13 14-13 6 0 8 6 4 10-3 3-8 1-7-3 1-3 5-3 5 0"/><circle cx="16" cy="32.5" r=".9"/><circle cx="19" cy="28" r=".9"/>',
  girisim: '<path d="M3 24h42"/><path d="M14 24c0-7 4-9 10-9s10 2 10 9-4 9-10 9-10-2-10-9z"/><path d="M18 17.5l3 13M24 15v18M30 17.5l-3 13"/>',
  konjenital: '<path d="M24 42C14 35 6 28 6 18c0-6 4-10 10-10 4 0 6.5 2 8 5 1.5-3 4-5 8-5 6 0 10 4 10 10 0 10-8 17-18 24z"/><path d="M24 16v7M24 30v6"/><path d="M18 26.5h12M27 24l3 2.5-3 2.5"/>',
  rn: '<path d="M14 42V30c0-8 20-12 20-20V6"/><path d="M34 42V30c0-8-20-12-20-20V6"/><path d="M9 11l5-5 5 5M29 11l5-5 5 5"/>',
  biv: '<path d="M24 42C14 35 6 28 6 18c0-6 4-10 10-10 4 0 6.5 2 8 5 1.5-3 4-5 8-5 6 0 10 4 10 10 0 10-8 17-18 24z"/><path d="M31 11c-1 9-3 19-7 31"/><path d="M14 22h8M18 18v8"/>',
  zskor: '<path d="M4 38h40"/><path d="M5 37c7 0 10-3 13-11 2-7 4-14 6-14s4 7 6 14c3 8 6 11 13 11"/><path d="M34 38V22" stroke-dasharray="2 3"/><circle cx="34" cy="19" r="2.6" fill="currentColor"/>',
  darlik: '<path d="M3 12h11c6 0 6 8 10 8s4-8 10-8h11"/><path d="M3 36h11c6 0 6-8 10-8s4 8 10 8h11"/><path d="M28 24h14M38 21l4 3-4 3"/>',
  yetersizlik: '<path d="M30 5v15M30 28v15"/><path d="M30 24c-6-6-12-8-20-8M30 24H8M30 24c-6 6-12 8-20 8"/><path d="M14 13l-4 3 4 3"/>',
  fonksiyon: '<path d="M14 7c-6 9-6 23 2 33 4 4 12 4 16 0 8-10 8-24 2-33"/><path d="M19 12c-4 6-4 16 1 22 2 2 6 2 8 0 5-6 5-16 1-22" stroke-dasharray="3 3"/><path d="M6 24h5M42 24h-5"/>',
  basinc: '<path d="M2 34h6l4-20c1-3 3-3 4 0l3 8 2-2 2 4c3 6 6 9 9 10h2l4-20c1-3 3-3 4 0l3 7"/>',
  hacim: '<path d="M10 14c0-4 28-4 28 0v20c0 4-28 4-28 0z"/><path d="M10 14c0 4 28 4 28 0"/><path d="M17 26h13M26 22l4 4-4 4"/>',
  temel: '<path d="M6 30L30 6l12 12-24 24z"/><path d="M13 23l4 4M18 18l3 3M23 13l4 4M28 8l3 3"/>',
  kaynak: '<path d="M8 10c6-2 12-1 16 2 4-3 10-4 16-2v28c-6-2-12-1-16 2-4-3-10-4-16-2z"/><path d="M24 12v28"/>'
};
const CH = { aort: 'art', kateter: 'pa', girisim: 'ecg', konjenital: 'vio', rn: 'art', biv: 'cvp', zskor: 'spo', darlik: 'cvp', yetersizlik: 'cvp', fonksiyon: 'ecg', basinc: 'pa', hacim: 'spo', temel: 'mut', kaynak: 'mut' };
const icon = (g, cls) => `<svg class="ico i-${cls || 'md'} ch-${CH[g] || 'mut'}" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ICO[g] || ''}</svg>`;
const pageURL = g => SITE.base + (SITE.pages[g] || '');
const countIn = g => g === 'kaynak' ? Object.keys(REFS).length : CALCS.filter(c => c.g.includes(g)).length;
const groupList = g => { const ord = ORDER[g] || [], rank = c => { const i = ord.indexOf(c.id); return i < 0 ? 99 : i; }; return CALCS.filter(c => c.g.includes(g)).sort((a, b) => rank(a) - rank(b)); };
function navHTML(cur) {
  return GROUPS.map(g => `<a href="${pageURL(g[0])}" data-g="${g[0]}" class="ch-${CH[g[0]]}"${g[0] === cur ? ' aria-current="page"' : ''}>${icon(g[0], 'sm')}<span>${g[1]}</span><b>${countIn(g[0])}</b></a>`).join('');
}
function groupHTML(g, pre) {
  if (g === 'kaynak') return refsView();
  const grp = GROUPS.find(x => x[0] === g);
  return `<header class="mh">${icon(g, 'lg')}<div><h1>${grp[1]}</h1><p>${grp[2]}</p></div></header><div class="grid">${groupList(g).map(c => cardHTML(c, '', pre)).join('')}</div>`;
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

/* ---------- Rapor (PDF) ----------
   Kartın (ya da modüldeki bütün kartların) girdi, sonuç, kılavuz ölçütleri, notlar ve kaynaklarını yazdırılabilir
   bir rapor sayfasında toplar. PDF'e tarayıcının "PDF olarak kaydet" seçeneğiyle dönüşür; hiçbir veri sunucuya gitmez. */
const escH = s => String(s == null ? '' : s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const DEC_GROUPS = ['konjenital', 'rn', 'biv', 'aort', 'girisim'];
const isDecision = (c, res) => DEC_GROUPS.includes(c.g[0]) || /class="fd/.test((res && (res.below || res.html)) || '');
function reportInputs(c, el, dec) {
  const rows = [];
  c.f.forEach(f => {
    const w = el.querySelector('#w-' + (el.dataset.px || '') + c.id + '-' + f.k);
    if (w && w.hidden) return;
    if (f.t === 'h') { rows.push({ h: f.l }); return; }
    if (f.t === 'c') {
      const i = el.querySelector('input[name="' + f.k + '"]'), on = !!(i && i.checked);
      if (on || dec) rows.push({ l: f.l, v: on ? L('Var', 'Yes') : L('Yok', 'No'), on });
      return;
    }
    if (f.t === 's') {
      const i = el.querySelector('[name="' + f.k + '"]:checked') || el.querySelector('select[name="' + f.k + '"]');
      const o = i ? f.o.find(x => String(x[0]) === i.value) : null;
      rows.push({ l: f.l, v: o ? strip(o[1]) : '—' });
      return;
    }
    const i = el.querySelector('input[name="' + f.k + '"]'), raw = i ? i.value.trim() : '';
    if (raw !== '') rows.push({ l: f.l, v: raw + (f.u ? ' ' + f.u : ''), pt: !!f.p });
  });
  /* Altında satır kalmayan ara başlıkları at */
  return rows.filter((r, k) => !r.h || (rows[k + 1] && !rows[k + 1].h));
}
function reportPatient() {
  const D = derive(), rows = [];
  if (isN(P.age) || isN(P.ageM)) rows.push([L('Yaş', 'Age'), (isN(P.age) ? fmt(P.age, 0) + L(' yıl', ' y') : '') + (isN(P.ageM) && P.ageM ? ' ' + fmt(P.ageM, 0) + L(' ay', ' mo') : '') + (isN(D.age) ? ' (' + (D.ped ? L('pediatrik', 'paediatric') : L('erişkin', 'adult')) + ')' : '')]);
  rows.push([L('Cinsiyet', 'Sex'), D.sex === 'F' ? L('Kadın / kız', 'Female') : L('Erkek', 'Male')]);
  if (isN(P.h)) rows.push([L('Boy', 'Height'), fmt(P.h, 0) + ' cm']);
  if (isN(P.w)) rows.push([L('Kilo', 'Weight'), fmt(P.w, 1) + ' kg']);
  if (isN(D.bsa)) rows.push([L('VYA', 'BSA'), fmt(D.bsa, 2) + ' m² (' + BSA_LBL[D.method] + ')']);
  if (isN(D.bmi)) rows.push(['BMI', fmt(D.bmi, 1) + ' kg/m²']);
  if (isN(P.hr)) rows.push([L('Nabız', 'Heart rate'), fmt(P.hr, 0) + L(' /dk', ' /min')]);
  if (isN(P.sbp) || isN(P.dbp)) rows.push([L('Kan basıncı', 'Blood pressure'), fmt(P.sbp, 0) + '/' + fmt(P.dbp, 0) + ' mmHg']);
  if (isN(P.hb)) rows.push(['Hb', fmt(P.hb, 1) + ' g/dL']);
  if (isN(P.cr)) rows.push([L('Kreatinin', 'Creatinine'), fmt(P.cr, 2) + ' mg/dL']);
  return rows;
}
function reportFig(el) {
  const svg = el.querySelector('.fig svg');
  if (!svg || !svg.innerHTML.trim()) return '';
  const W = Math.round(svg.clientWidth) || 560, H = Math.round(svg.clientHeight) || 186;
  return `<div class="rfig"><svg viewBox="0 0 ${W} ${H}" role="img">${svg.innerHTML}</svg></div>`;
}
function reportSection(c, el, n) {
  compute(c, el);
  const res = el._res || {}, dec = isDecision(c, res);
  const out = (res.out || []).filter(Boolean);
  const mod = GROUPS.find(g => g[0] === (SITE.group && c.g.includes(SITE.group) ? SITE.group : c.g[0]));
  const ins = reportInputs(c, el, dec);
  const head = !res.nobig && out[0] ? out[0] : null;
  let h = `<section class="rs${dec ? ' rdec' : ''}"><header class="rsh"><p class="rk">${n ? n + '. ' : ''}${mod ? mod[1] : ''}${dec ? ` · <b>${L('Karar destek', 'Decision support')}</b>` : ''}</p><h2>${c.t}</h2>${c.d ? `<p class="rd">${c.d}</p>` : ''}</header>`;
  if (head) h += `<div class="rsum ${head.f || ''}"><span class="rl">${head.l}</span><span class="rv">${head.vs}${head.u ? ` <small>${head.u}</small>` : ''}</span>${head.g ? `<span class="tag ${head.f || ''}">${head.g}</span>` : ''}</div>`;
  h += `<h3>${L('Girilen değerler', 'Inputs')}</h3>`;
  /* Girdiler iki sütunlu tabloda (etiket-değer çiftleri yan yana); ara başlıklar tam satır */
  const cell = r => `<td class="ri">${r.l}${r.pt ? ` <em>${L('hasta', 'patient')}</em>` : ''}</td><td class="rvv${r.on ? ' on' : ''}">${escH(r.v)}</td>`;
  let tb = '', pend = null;
  const flush = () => { if (pend) { tb += `<tr>${cell(pend)}<td class="ri"></td><td class="rvv"></td></tr>`; pend = null; } };
  ins.forEach(r => {
    if (r.h) { flush(); tb += `<tr class="rh"><th colspan="4">${r.h}</th></tr>`; return; }
    if (pend) { tb += `<tr>${cell(pend)}${cell(r)}</tr>`; pend = null; } else pend = r;
  });
  flush();
  h += ins.length ? `<table class="rt rin4">${tb}</table>` : `<p class="rmut">${L('Değer girilmedi.', 'No values entered.')}</p>`;
  const fig = reportFig(el);
  if (res.pre || fig) h += `<h3>${L('Şema', 'Diagram')}</h3>` + (res.pre || '') + fig;
  h += `<h3>${L('Hesaplanan sonuçlar', 'Results')}</h3>`;
  h += out.length ? `<table class="rt rr"><thead><tr><th>${L('Parametre', 'Parameter')}</th><th>${L('Değer', 'Value')}</th><th>${L('Yorum', 'Interpretation')}</th></tr></thead><tbody>${out.map(r => `<tr><td>${r.l}</td><td><b>${r.vs}</b>${r.u ? ` ${r.u}` : ''}</td><td>${r.g ? `<span class="tag ${r.f || ''}">${r.g}</span>` : ''}</td></tr>`).join('')}</tbody></table>` : `<p class="rmut">${res.empty || L('Sonuç için gerekli alanlar doldurulmadı.', 'The fields needed for a result were not filled in.')}</p>`;
  if (res.html) h += res.html;
  if (res.warn && res.warn.length) h += `<h3>${L('Uyarılar', 'Warnings')}</h3>` + res.warn.map(w => `<p class="warn">${w}</p>`).join('');
  if (res.below) h += `<h3>${dec ? L('Kılavuz ölçütleri ve karar ayrıntısı', 'Guideline criteria and decision details') : L('Ayrıntı', 'Details')}</h3>` + res.below;
  if (res.notes && res.notes.length) h += `<h3>${L('Notlar ve sınırlılıklar', 'Notes and limitations')}</h3><ul class="nt">${res.notes.map(x => `<li>${x}</li>`).join('')}</ul>`;
  const refs = (c.r || []).filter(k => REFS[k]);
  if (refs.length) h += `<h3>${L('Kaynaklar', 'References')}</h3><ol class="rref">${refs.map(k => `<li>${escH(REFS[k][0])}${REFS[k][1] ? ` doi:${escH(REFS[k][1])}` : ''}</li>`).join('')}</ol>`;
  return h + '</section>';
}
function reportItems(scope, el) {
  if (scope !== 'mod') return [[BY[el.dataset.id], el]];
  const box = el.closest('.grid') || $('#main');
  return $$('.card', box).map(x => [BY[x.dataset.id], x]).filter(([c, x]) => {
    if (!c) return false;
    compute(c, x);
    return ((x._res || {}).out || []).filter(Boolean).length > 0 || x === el;
  });
}
function reportHTML(items, scope, id) {
  const now = new Date();
  const when = now.toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: 'numeric' }) + ' ' + now.toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit' });
  const pt = reportPatient();
  const mod = GROUPS.find(g => g[0] === SITE.group);
  const title = scope === 'mod' && mod ? mod[1] : strip(items[0][0].t);
  const dec = items.some(([c, x]) => isDecision(c, x._res));
  const fld = (k, l, ph) => `<label class="rin"><span>${l}</span><input name="${k}" value="${escH(id[k] || '')}" placeholder="${ph}" autocomplete="off"></label>`;
  return `<article class="rpage">
  <header class="rhd"><div><p class="rbrand">EkoKat</p><h1>${L('Klinik hesaplama raporu', 'Clinical calculation report')}</h1><p class="rsub">${escH(title)}${items.length > 1 ? ' · ' + items.length + L(' hesaplayıcı', ' calculators') : ''}</p></div><p class="rdate">${when}</p></header>
  <div class="rid">${fld('name', L('Hasta adı / protokol no', 'Patient name / record no'), L('isteğe bağlı', 'optional'))}${fld('dx', L('Tanı / endikasyon', 'Diagnosis / indication'), L('isteğe bağlı', 'optional'))}${fld('by', L('Değerlendiren', 'Assessed by'), L('isteğe bağlı', 'optional'))}</div>
  <h3>${L('Hasta bilgileri', 'Patient details')}</h3>
  <dl class="rptg">${pt.map(r => `<div><dt>${r[0]}</dt><dd>${escH(r[1])}</dd></div>`).join('')}</dl>
  ${dec ? `<p class="rnote">${L('Bu rapor karar destek bölümleri içerir: kılavuz ölçütlerinin her biri karşılanma durumuyla, öneri sınıflarıyla ve kaynaklarıyla birlikte listelenmiştir. Son karar hastanın bütün klinik bilgileriyle hekim tarafından verilir.', 'This report contains decision-support sections: each guideline criterion is listed with whether it is met, its class of recommendation and its source. The final decision rests with the physician, using all clinical information about the patient.')}</p>` : ''}
  ${items.map(([c, x], k) => reportSection(c, x, items.length > 1 ? k + 1 : 0)).join('')}
  <footer class="rft"><div class="rsig"><span>${L('Hekim / imza', 'Physician / signature')}</span></div><p>${L('EkoKat klinik karar destek ve eğitim amaçlıdır; tıbbi cihaz değildir. Tanı ve tedavi kararı hekimin klinik değerlendirmesine aittir. Değerler tarayıcıda işlendi, hiçbir sunucuya gönderilmedi.', 'EkoKat is for clinical decision support and education; it is not a medical device. Diagnosis and treatment decisions rest with the physician\'s clinical judgement. Values were processed in the browser and sent to no server.')} ${escH(location.host + location.pathname)}</p></footer>
</article>`;
}
function reportText(items) {
  return items.map(([c, x]) => copyText(c, x)).join('\n\n');
}
