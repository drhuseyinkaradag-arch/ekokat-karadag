/* boot.js — sayfa başlangıcı, olaylar, derin bağlantı, PWA */
function setPatientFromInput(t) {
  if (!t || !t.name) return;
  P[t.name] = t.tagName === 'SELECT' ? t.value : num(t.value);
  if (t.name === 'method') { try { localStorage.setItem('ekokat-bsa', t.value); } catch (er) { /* yok */ } }
  saveP();
  refreshLinked();
}
function resetPatient(blank) {
  P = blank ? { sex: P.sex, method: P.method } : Object.assign({}, P0, { method: P.method });
  saveP();
  $('#pt').innerHTML = patientHTML();
  $$('#main .lk input').forEach(i => { delete i.dataset.dirty; });
  refreshLinked();
}
/* Kart düzeyi: örnek ölçümleri boşalt (sayı alanları boş, işaret kutuları kapalı, seçimler ilk seçenekte; yaş, boy, kilo ve VYA kalır) */
/* Hasta panelinden gelen alanlardan yalnız kimlik/vücut ölçüleri korunur; nabız, KB, Hb, kreatinin gibi ölçümler bu kartta boşaltılır (panel değişmez) */
const KEEP_PT = ['age', 'ageM', 'sex', 'h', 'w', 'bsa', 'bsaH', 'bsaD', 'bsaM', 'bmi', 'method'];
function clearCard(c, el) {
  c.f.forEach(f => {
    if (f.t === 's') {
      /* Örnek seçimler (ör. Marfan tanısı, Ghent bulguları) ilk seçeneğe döner */
      const v0 = String(f.o[0][0]), sel = el.querySelector('select[name="' + f.k + '"]');
      if (sel) sel.value = v0;
      else { const r = el.querySelector('input[type="radio"][name="' + f.k + '"][value="' + v0 + '"]'); if (r) r.checked = true; }
      return;
    }
    const i = el.querySelector('input[name="' + f.k + '"]');
    if (!i) return;
    if (f.t === 'c') i.checked = false;
    else if (f.t === 'n' && (!f.p || !KEEP_PT.includes(f.p))) { i.value = ''; if (f.p) i.dataset.dirty = '1'; }
  });
  compute(c, el);
}
function resetCard(c, el) {
  const tmp = document.createElement('div');
  tmp.innerHTML = cardHTML(c, el.dataset.px || '');
  const nu = tmp.firstElementChild;
  el.replaceWith(nu);
  mount(nu);
}
/* Modül düzeyi: aynı modüldeki (ya da aynı arama sonucundaki) bütün kartların ölçümleri; hasta paneli değişmez */
function clearPage(from) {
  const box = (from && from.closest('.grid')) || $('#main');
  $$('.card', box).forEach(el => { const c = BY[el.dataset.id]; if (c) clearCard(c, el); });
}
/* ---------- Rapor penceresi ---------- */
const RID = {}; /* isteğe bağlı kimlik alanları (ad, tanı, değerlendiren): yalnız bellekte, hiçbir yere kaydedilmez */
let repFrom = null, repScope = 'card', repTitle = '';
function renderReport() {
  const r = $('#rep');
  if (!r || !repFrom) return;
  const box = repFrom.closest('.grid') || $('#main');
  const many = $$('.card', box).length > 1;
  const items = reportItems(repScope, repFrom);
  r.innerHTML = `<div class="rtb"><div class="rtb-in">${many ? `<fieldset class="fld seg rsc"><legend class="fl">${L('Rapor kapsamı', 'Report scope')}</legend><div class="sg"><label><input type="radio" name="rscope" value="card"${repScope === 'card' ? ' checked' : ''}><span>${L('Bu kart', 'This card')}</span></label><label><input type="radio" name="rscope" value="mod"${repScope === 'mod' ? ' checked' : ''}><span>${L('Modüldeki dolu kartlar', 'Filled cards in module')}</span></label></div></fieldset>` : ''}<div class="rbt"><button type="button" class="btn" data-rep="print">${L('PDF olarak kaydet / yazdır', 'Save as PDF / print')}</button><button type="button" class="btn gh" data-rep="copy">${L('Metni kopyala', 'Copy text')}</button><button type="button" class="btn gh" data-rep="close">${L('Kapat', 'Close')}</button></div></div><p class="rtip">${L('Yazdırma penceresinde hedef olarak “PDF olarak kaydet”i seçin. Ad, tanı ve değerlendiren alanları isteğe bağlıdır ve hiçbir yere kaydedilmez.', 'In the print dialog choose “Save as PDF” as the destination. The name, diagnosis and assessor fields are optional and are not stored anywhere.')}</p></div>` + reportHTML(items, repScope, RID);
}
function openReport(el, scope) {
  repFrom = el; repScope = scope || 'card';
  let r = $('#rep');
  if (!r) {
    r = document.createElement('div');
    r.id = 'rep'; r.className = 'rep'; r.hidden = true;
    r.setAttribute('role', 'dialog'); r.setAttribute('aria-modal', 'true'); r.setAttribute('aria-label', L('Rapor', 'Report'));
    document.body.appendChild(r);
    r.addEventListener('input', e => { if (e.target.closest('.rid')) RID[e.target.name] = e.target.value; });
    r.addEventListener('change', e => { if (e.target.name === 'rscope') { repScope = e.target.value; renderReport(); } });
    r.addEventListener('click', e => {
      const b = e.target.closest('[data-rep]');
      if (!b) return;
      if (b.dataset.rep === 'close') closeReport();
      if (b.dataset.rep === 'copy') doCopy(b, reportText(reportItems(repScope, repFrom)));
      if (b.dataset.rep === 'print') printReport();
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#rep').hidden) closeReport(); });
  }
  renderReport();
  r.hidden = false;
  document.body.classList.add('rep-on');
  r.scrollTop = 0;
  const pb = r.querySelector('[data-rep="print"]');
  if (pb) pb.focus({ preventScroll: true });
}
function printReport() {
  repTitle = document.title;
  const d = new Date(), z = n => String(n).padStart(2, '0');
  document.title = 'EkoKat_' + L('rapor', 'report') + '_' + d.getFullYear() + z(d.getMonth() + 1) + z(d.getDate()) + '_' + z(d.getHours()) + z(d.getMinutes());
  const back = () => { if (repTitle) { document.title = repTitle; repTitle = ''; } window.removeEventListener('afterprint', back); };
  window.addEventListener('afterprint', back);
  window.print();
  setTimeout(back, 60000);
}
function closeReport() {
  const r = $('#rep');
  if (r) { r.hidden = true; r.innerHTML = ''; }
  document.body.classList.remove('rep-on');
  const b = repFrom && repFrom.isConnected && repFrom.querySelector('[data-act="report"]');
  if (b) b.focus({ preventScroll: true });
}
function flash(el) {
  if (!el) return;
  el.classList.remove('hl');
  void el.offsetWidth;
  el.classList.add('hl');
  setTimeout(() => el.classList.remove('hl'), 2200);
}
function goHash() {
  const id = decodeURIComponent((location.hash || '').slice(1));
  if (!id) return;
  const el = document.getElementById(id);
  if (!el) return;
  requestAnimationFrame(() => { el.scrollIntoView({ block: 'start' }); if (el.classList.contains('card')) flash(el); });
}
let toastT = null;
function toast(msg, act, fn) {
  let t = $('#toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.innerHTML = `<span>${msg}</span>${act ? `<button type="button" class="btn">${act}</button>` : ''}`;
  t.hidden = false;
  if (act && fn) t.querySelector('button').addEventListener('click', fn);
  clearTimeout(toastT);
  if (!act) toastT = setTimeout(() => { t.hidden = true; }, 3500);
}

function start() {
  const main = $('#main');
  renderNav();
  /* Hasta paneli (hesaplayıcı sayfalarında) */
  const ptf = $('#pt');
  if (ptf) {
    ptf.innerHTML = patientHTML();
    $('#chip').innerHTML = chipHTML();
    if (window.innerWidth < 700 && SITE.page !== 'home') $('#ptBox').removeAttribute('open');
    ptf.addEventListener('input', e => setPatientFromInput(e.target));
    ptf.addEventListener('change', e => { if (e.target.tagName === 'SELECT') setPatientFromInput(e.target); });
    $('#ptReset').addEventListener('click', () => resetPatient(false));
    $('#ptClear').addEventListener('click', () => resetPatient(true));
  }
  /* Ön-işlenmiş kartları bağla; hasta sekmede değiştiyse bağlı alanları güncelle */
  if (isCalcGroup(SITE.group)) {
    const view = $('#view');
    if (view && $('.card', view)) {
      $$('.card', view).forEach(el => { const fg = el.querySelector('.fig'); if (fg && figRO) figRO.observe(fg); });
      refreshLinked();
    } else renderGroup();
  }
  /* Kart olayları (sayfa ve arama sonuçları) */
  if (main) {
    main.addEventListener('input', e => {
      const el = e.target.closest('.card');
      if (!el || !BY[el.dataset.id]) return;
      if (e.target.tagName === 'INPUT' && e.target.closest('.lk')) e.target.dataset.dirty = '1';
      compute(BY[el.dataset.id], el);
      countCalc(BY[el.dataset.id]);
    });
    main.addEventListener('change', e => {
      const el = e.target.closest('.card');
      if (el && BY[el.dataset.id] && (e.target.type === 'checkbox' || e.target.type === 'radio' || e.target.tagName === 'SELECT')) { compute(BY[el.dataset.id], el); countCalc(BY[el.dataset.id]); }
    });
    main.addEventListener('click', e => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      const el = b.closest('.card'), c = el && BY[el.dataset.id];
      if (!c) return;
      if (b.dataset.act === 'report') openReport(el, 'card');
      if (b.dataset.act === 'copy') doCopy(b, copyText(c, el));
      if (b.dataset.act === 'clear') {
        clearPage(el);
        const first = el.querySelector('.fld:not(.lk):not([hidden]) input[inputmode]');
        if (first) first.focus({ preventScroll: true });
      }
      if (b.dataset.act === 'reset') resetCard(c, el);
    });
  }
  /* Arama */
  const q = $('#q');
  if (q) {
    let tq = null;
    q.addEventListener('input', e => {
      clearTimeout(tq);
      const s = e.target.value.trim();
      tq = setTimeout(() => renderSearch(s.length >= 2 ? s : ''), 160);
    });
    q.addEventListener('keydown', e => { if (e.key === 'Escape') { q.value = ''; renderSearch(''); } });
  }
  /* Dil bağlantısı: aynı karta götür */
  $$('[data-alt]').forEach(a => a.addEventListener('click', () => { if (location.hash) a.href = a.href.split('#')[0] + location.hash; }));
  goHash();
  window.addEventListener('hashchange', goHash);
  pwa();
  stats();
}

/* ---------- PWA: servis çalışanı ve kurulum ---------- */
function pwa() {
  let deferred = null;
  const btns = () => $$('[data-install]');
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; btns().forEach(b => { b.hidden = false; }); });
  window.addEventListener('appinstalled', () => { deferred = null; btns().forEach(b => { b.hidden = true; }); toast(L('Uygulama kuruldu.', 'App installed.')); });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-install]');
    if (!b || !deferred) return;
    deferred.prompt();
    Promise.resolve(deferred.userChoice).then(() => { deferred = null; btns().forEach(x => { x.hidden = true; }); }, () => {});
  });
  if (!('serviceWorker' in navigator)) return;
  if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return;
  const had = !!navigator.serviceWorker.controller;
  let shown = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!had || shown) return;
    shown = true;
    location.reload();
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(SITE.base + 'sw.js', { updateViaCache: 'none' }).then(reg => {
      if (!had && reg.installing) reg.installing.addEventListener('statechange', ev => {
        if (ev.target.state === 'activated') toast(L('Site artık internetsiz de açılır.', 'The site now works offline.'));
      });
    }).catch(() => { /* kayıt başarısız: site yine çalışır */ });
  });
}
/* Anonim kullanım sayımı (GoatCounter, çerezsiz): yalnız açılan sayfa ve hesaplanan kartın adı gider.
   Girilen ölçümler ve hasta bilgileri hiçbir zaman gönderilmez. Yerel denemeler ve otomatik testler sayılmaz. */
const GC_URL = 'https://drhuseyinkaradag.goatcounter.com/count';
function stats() {
  if (!/\.github\.io$/.test(location.hostname) || navigator.webdriver) return;
  const s = document.createElement('script');
  s.async = true; s.src = 'https://gc.zgo.at/count.js'; s.dataset.goatcounter = GC_URL;
  document.head.appendChild(s);
}
const COUNTED = new Set();
function countCalc(c) {
  if (!c || COUNTED.has(c.id)) return;
  const gc = window.goatcounter;
  if (!gc || typeof gc.count !== 'function') return;
  COUNTED.add(c.id);
  try { gc.count({ path: 'hesaplama/' + c.id, title: String(c.t || c.id), event: true }); } catch (e) { /* sayım başarısız: hesap etkilenmez */ }
}

start();
