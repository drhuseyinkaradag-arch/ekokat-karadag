/* defs2.js — z-skorları, kapaklar, fonksiyon, basınç, hacim, temel (iki dilli) */
const PHN_PANEL = [['MVLAT', 30], ['MVAP', null], ['TVLAT', 31], ['TVAP', null], ['ANN', 21], ['ROOT', 46], ['STJ', 36], ['AAO', 34], ['ARCHPROX', 24], ['ARCHDIST', 20], ['ISTH', 17], ['MPA', 25], ['RPA', 15], ['LPA', 15], ['PVSAX', 24], ['PVLAX', null], ['LVEDD', 50], ['LVST', 8], ['LVPWT', 8]];
const zPos = z => Math.min(Math.max((z + 4) / 12 * 100, 0), 100);
const VYA = L('VYA', 'BSA'), VYAH = L('VYA (Haycock)', 'BSA (Haycock)');
const SEV = L('Ağır', 'Severe'), MOD = L('Orta', 'Moderate'), MILD = L('Hafif', 'Mild'), NORM = L('Normal', 'Normal');
const sev = t => SEV + ' (' + t + ')', mild = t => MILD + ' (' + t + ')';
const YES = L('Evet', 'Yes'), NO = L('Hayır', 'No');

/* Pediatrik z-skoru referansları: hangi yapıyı kapsadıkları ve hesap */
const ZREF = {
  phn: { n: 'PHN (Lopez 2017)', has: k => !!K.PHN[k], z: (k, x, v) => K.phnZ(k, x, v.bsa), at: (k, z, v) => K.phnAt(k, z, v.bsa) },
  det: { n: 'Detroit (Pettersen 2008)', has: k => !!K.DET[k], z: (k, x, v) => K.detZ(k, x, v.bsa), at: (k, z, v) => K.detAt(k, z, v.bsa) },
  can: { n: 'Cantinotti (2017)', has: k => !!K.CAN[k], z: (k, x, v) => K.canZ(k, x, v.bsa), at: (k, z, v) => K.canAt(k, z, v.bsa) },
  kam: { n: 'Kampmann (2000)', has: k => !!K.KAMP[k], z: (k, x, v) => K.kampZ(k, x, v.bsaD, v.w), at: (k, z, v) => K.kampAt(k, z, v.bsaD, v.w) }
};
def({
  id: 'phn', g: 'zskor', wide: true, cols: 2,
  t: L('Yapı z-skorları: pediatrik referans seçimi', 'Structure z-scores: choice of paediatric reference'),
  d: L('PHN (Lopez 2017), Detroit (Pettersen 2008), Cantinotti (2017) ya da Kampmann (2000, M-mod) referansı. Boş bırakılan yapı atlanır.', 'PHN (Lopez 2017), Detroit (Pettersen 2008), Cantinotti (2017) or Kampmann (2000, M-mode) reference. Structures left blank are skipped.'),
  kw: 'z skor referans detroit pettersen cantinotti kampmann phn lopez nomogram anulus kök arkus istmus pulmoner arter lvedd mitral triküspit z-score reference annulus root arch isthmus pulmonary artery tricuspid',
  r: ['lopez17', 'pettersen08', 'cantinotti17', 'kampmann00', 'lopez10'],
  f: [S('ref', L('Referans', 'Reference'), [['phn', 'PHN 2017'], ['det', 'Detroit 2008'], ['can', 'Cantinotti 2017'], ['kam', 'Kampmann 2000']], { wide: true }), N('bsa', VYAH, 'm²', { p: 'bsaH' })].concat(PHN_PANEL.map(p => N(p[0], K.PHN[p[0]].l, K.PHN[p[0]].u, { v: p[1] }))),
  run(v, D) {
    const R = ZREF[v.ref] || ZREF.phn, kam = R === ZREF.kam;
    const V = Object.assign({}, v, { bsaD: D.bsaD, w: D.w });
    if (kam ? !isN(D.bsaD) : !isN(v.bsa)) return { empty: L('Boy ve kilo girin.', 'Enter height and weight.') };
    const entered = PHN_PANEL.filter(p => isN(v[p[0]]));
    const miss = entered.filter(p => !R.has(p[0])).map(p => K.PHN[p[0]].l);
    const rows = [], outR = [];
    entered.filter(p => R.has(p[0])).forEach(p => {
      const k = p[0], z0 = R.z(k, v[k], V);
      if (!isN(z0)) { outR.push(K.PHN[k].l); return; }
      const z = Math.abs(z0) < 0.005 ? 0 : z0;
      rows.push({ k, l: K.PHN[k].l, x: v[k], z, lo: R.at(k, -2, V), hi: R.at(k, 2, V), g: zG(z) });
    });
    const warn = [];
    if (miss.length) warn.push(R.n + L(' referansında bulunmayan, atlanan yapılar: ', ' does not cover these structures (skipped): ') + miss.join(', '));
    if (outR.length) warn.push(L('Referans aralığının dışında, hesaplanmadı: ', 'Outside the reference range, not calculated: ') + outR.join(', '));
    if (R === ZREF.det && v.bsa > 2) warn.push(L('Detroit denklemleri VYA ≤2,0 m² için güvenilirdir.', 'The Detroit equations are reliable for BSA ≤2.0 m².'));
    if (R === ZREF.can && (v.bsa < 0.12 || v.bsa > 2.12)) warn.push(L('Cantinotti verisi VYA 0,12–2,12 m² aralığındadır.', 'Cantinotti data cover BSA 0.12–2.12 m².'));
    if (kam) warn.push(L('Kampmann: M-mod ölçümler (LV, İVS, arka duvar diyastolde; aort kökü diyastol sonunda), VYA DuBois (' + fmt(D.bsaD, 2) + ' m²); 2–4 kg yenidoğanda kiloya göre tablo.', 'Kampmann: M-mode measurements (LV, IVS, posterior wall in diastole; aortic root at end-diastole), BSA by DuBois (' + fmt(D.bsaD, 2) + ' m²); weight-based table for 2–4 kg neonates.'));
    if (R === ZREF.can) warn.push(L('Cantinotti\'de pulmoner anulus parasternal uzun eksende ölçülür; PSAX alanı bu referansta kullanılmaz.', 'Cantinotti measured the pulmonary annulus in the parasternal long axis; the PSAX field is not used for this reference.'));
    if (isN(D.age) && D.age >= 19) warn.push(L('Bu referanslar çocuklar içindir; erişkinde aort kökü için Devereux z-skorunu kullanın.', 'These references are paediatric; in adults use the Devereux z-score for the aortic root.'));
    if (!rows.length) return { out: [T(L('Referans', 'Reference'), R.n)], warn };
    const html = `<div class="zs"><div class="zh"><span></span><span class="za"><i style="left:${zPos(-2)}%">−2</i><i style="left:${zPos(0)}%">0</i><i style="left:${zPos(2)}%">+2</i><i style="left:${zPos(4)}%">+4</i><i style="left:${zPos(6)}%">+6</i></span><span>z</span><span>${L('Normal (±2)', 'Normal (±2)')}</span></div>${rows.map(r => `<div class="zr"><span class="zl">${r.l}<small> ${fmt(r.x, 0)} mm</small></span><span class="zt"><b class="band" style="left:${zPos(-2)}%;width:${zPos(2) - zPos(-2)}%"></b><b class="dot ${r.g.f}" style="left:${zPos(r.z)}%"></b></span><span class="zv ${r.g.f}">${fmt(r.z, 1)}</span><span class="zn">${fmt(r.lo, 0)}–${fmt(r.hi, 0)}</span></div>`).join('')}</div>`;
    const ab = rows.filter(r => Math.abs(r.z) >= 2);
    const out = [T(L('Referans', 'Reference'), R.n), T(L('Anormal yapı (|z| ≥2)', 'Abnormal structures (|z| ≥2)'), ab.length ? ab.map(r => r.l + ' ' + fmt(r.z, 1)).join('; ') : L('Yok', 'None'), ab.length ? GR(ab.length + L(' yapı', ab.length === 1 ? ' structure' : ' structures'), 'hi') : GR(L('Hepsi normal', 'All normal'), 'ok'))];
    return { out, html, warn, copy: [R.n].concat(rows.map(r => r.l + ': ' + fmt(r.x, 1) + ' → z ' + fmt(r.z, 2))) };
  }
});

def({
  id: 'koroner', g: ['zskor', 'konjenital'], t: L('Koroner z-skoru ve Kawasaki sınıflaması', 'Coronary z-score and Kawasaki classification'),
  d: L('Boston (McCrindle 2007) ve PHN (Lopez 2017) z-skorları; AHA 2017 sınıflaması (z ve mutlak ≥8 mm).', 'Boston (McCrindle 2007) and PHN (Lopez 2017) z-scores; AHA 2017 classification (z and absolute ≥8 mm).'),
  kw: 'kawasaki koroner anevrizma lmca lad rca z skor boston coronary aneurysm z-score',
  r: ['mccrindle07', 'lopez17', 'mccrindle17'],
  f: [S('mdl', L('Sınıflama modeli', 'Classification model'), [['bos', 'Boston (McCrindle 2007)'], ['phn', 'PHN (Lopez 2017)']]), N('bsa', VYAH, 'm²', { p: 'bsaH' }), N('LMCA', L('Sol ana koroner', 'Left main coronary'), 'mm', { v: 3.6 }), N('LAD', L('LAD (proksimal)', 'LAD (proximal)'), 'mm', { v: 3.4 }), N('RCA', L('RCA (proksimal)', 'RCA (proximal)'), 'mm', { v: 4.9 }), N('age', L('Yaş', 'Age'), U.yr, { p: 'age' })],
  run(v) {
    if (!isN(v.bsa)) return {};
    const ks = ['LMCA', 'LAD', 'RCA'].filter(k => isN(v[k]));
    if (!ks.length) return {};
    const zb = {}, zp = {};
    ks.forEach(k => { zb[k] = K.bosZ(k, v[k], v.bsa); zp[k] = K.phnZ(k, v[k], v.bsa); });
    const zs = v.mdl === 'phn' ? zp : zb;
    const zmax = Math.max.apply(null, ks.map(k => zs[k])), dmax = Math.max.apply(null, ks.map(k => v[k]));
    const cl = K.kawasaki(zmax, dmax);
    const out = [T(L('AHA 2017 sınıfı', 'AHA 2017 class'), cl.c, GR(L('maks z ', 'max z ') + fmt(zmax, 1), cl.f))];
    ks.forEach(k => out.push(T(k, 'Boston z ' + fmt(zb[k], 1) + ' · PHN z ' + fmt(zp[k], 1), zG(zs[k]))));
    if (isN(v.age)) {
      const lim = v.age < 5 ? 3 : 4, abn = ks.some(k => v[k] > lim);
      out.push(T(L('Japon MHLW (mutlak)', 'Japanese MHLW (absolute)'), abn ? (EN ? 'Segment >' + lim + ' mm present' : '>' + lim + ' mm segment var') : L('Ölçüt altında', 'Below criterion'), abn ? GR(L('Anormal', 'Abnormal'), 'hi') : null));
    }
    return { out, notes: [L('PHN koroner z-skorları Boston\'a göre özellikle LAD\'de daha yüksek çıkar; izlemde aynı modeli kullanın.', 'PHN coronary z-scores run higher than Boston, especially for the LAD; use the same model during follow-up.'), L('AHA 2017: z <2 tutulum yok; 2 – <2,5 dilatasyon; 2,5 – <5 küçük; 5 – <10 ve <8 mm orta; ≥10 veya ≥8 mm büyük/dev anevrizma.', 'AHA 2017: z <2 no involvement; 2 to <2.5 dilation only; 2.5 to <5 small; 5 to <10 and <8 mm medium; ≥10 or ≥8 mm large/giant aneurysm.')] };
  }
});

/* ---------- Kapak darlıkları ---------- */
def({
  id: 'as', g: 'darlik', t: L('Aort darlığı: gradyan, AVA, DVI', 'Aortic stenosis: gradient, AVA, DVI'),
  d: L('Süreklilik (VTI ve Vmax), hız oranı, SVi ile akım durumu; EACVI/ASE 2017 şiddet eşikleri.', 'Continuity (VTI and Vmax), velocity ratio, flow status by SVi; EACVI/ASE 2017 severity thresholds.'),
  kw: 'aort darlığı as ava süreklilik dvi hız oranı gradyan düşük akım aortic stenosis continuity velocity ratio gradient low flow',
  r: ['baum17', 'praz25', 'feltes11'],
  f: [N('vmax', 'AV Vmax', 'm/s', { v: 4.3 }), N('mg', L('Ortalama gradyan (iz)', 'Mean gradient (trace)'), 'mmHg', { v: 46 }), N('avti', 'AV VTI', 'cm', { v: 98 }), N('ld', L('LVOT çapı', 'LVOT diameter'), 'mm', { v: 20 }), N('lvti', 'LVOT VTI', 'cm', { v: 21 }), N('lv', 'LVOT Vmax', 'm/s', { v: 1.0 }), N('plan', L('Planimetri AVA (isteğe bağlı)', 'Planimetry AVA (optional)'), 'cm²'), N('bsa', VYA, 'm²', { p: 'bsa' })],
  run(v) {
    const out = [], csa = isN(v.ld) ? K.csa(v.ld) : null;
    const ava = K.all(csa, v.lvti, v.avti) ? csa * v.lvti / v.avti : null;
    const avaV = K.all(csa, v.lv, v.vmax) ? csa * v.lv / v.vmax : null;
    const dvi = K.all(v.lvti, v.avti) ? v.lvti / v.avti : null;
    const sv = K.all(csa, v.lvti) ? csa * v.lvti : null;
    if (isN(ava)) out.push(R(L('AVA (süreklilik, VTI)', 'AVA (continuity, VTI)'), ava, 'cm²', 2, K.gr.asAVA(ava)));
    if (isN(v.vmax)) out.push(R(L('Pik gradyan (4V²)', 'Peak gradient (4V²)'), K.bern(v.vmax), 'mmHg', 0, K.gr.asV(v.vmax)));
    if (K.all(v.vmax, v.lv)) out.push(R(L('Pik gradyan (4[V₂²−V₁²])', 'Peak gradient (4[V₂²−V₁²])'), K.bernMod(v.vmax, v.lv), 'mmHg', 0));
    if (isN(v.mg)) out.push(R(L('Ortalama gradyan', 'Mean gradient'), v.mg, 'mmHg', 0, K.gr.asMG(v.mg)));
    if (isN(avaV)) out.push(R(L('AVA (Vmax ile)', 'AVA (by Vmax)'), avaV, 'cm²', 2));
    if (K.all(ava, v.bsa)) out.push(R(L('AVA indeksi', 'AVA index'), ava / v.bsa, 'cm²/m²', 2, K.gr.asAVAi(ava / v.bsa)));
    if (isN(dvi)) out.push(R(L('Hız oranı (DVI)', 'Velocity ratio (DVI)'), dvi, '', 2, K.gr.asDVI(dvi)));
    if (isN(v.plan)) out.push(R(L('Planimetri AVA', 'Planimetry AVA'), v.plan, 'cm²', 2, K.gr.asAVA(v.plan)));
    if (isN(sv)) out.push(R(L('Atım hacmi', 'Stroke volume'), sv, 'mL', 0), R('SVi', isN(v.bsa) ? sv / v.bsa : null, 'mL/m²', 0, isN(v.bsa) && sv / v.bsa < 35 ? GR(L('Düşük akım (<35)', 'Low flow (<35)'), 'mid') : null));
    const warn = [];
    if (isN(ava) && ava < 1 && isN(v.mg) && v.mg < 40) warn.push(L('Uyumsuz derecelendirme (AVA <1,0 cm², oG <40 mmHg): ölçüm hatası, düşük akım–düşük gradyan veya küçük beden yüzeyi araştırılmalı.', 'Discordant grading (AVA <1.0 cm², MG <40 mmHg): look for measurement error, low-flow low-gradient physiology or small body size.'));
    return { out, warn, notes: [L('Pediatrik (AHA 2011): istirahat kateter tepe-tepe gradyanı ≥50 mmHg balon valvüloplasti için Sınıf I.', 'Paediatric (AHA 2011): resting catheter peak-to-peak gradient ≥50 mmHg is Class I for balloon valvuloplasty.'), L('Çocuklarda AVA indeksi ve anulus z-skoru mutlak eşiklerden daha anlamlıdır.', 'In children the AVA index and annulus z-score are more meaningful than absolute thresholds.')] };
  }
});

def({
  id: 'aspisa', g: 'darlik', t: L('AVA: PISA yöntemi', 'AVA: PISA method'),
  d: L('AVA = 2πr² × Va / Vmax(AS). Nadiren kullanılır; doğrulama amaçlı.', 'AVA = 2πr² × Va / Vmax(AS). Rarely used; for cross-checking.'),
  kw: 'pisa ava aort darlığı aortic stenosis',
  r: ['baum17'],
  f: [N('r', L('PISA yarıçapı', 'PISA radius'), 'cm', { v: 0.55 }), N('va', L('Aliasing hızı', 'Aliasing velocity'), 'cm/s', { v: 40 }), N('vm', 'AS Vmax', 'm/s', { v: 4.3 })],
  run(v) { return K.all(v.r, v.va, v.vm) ? { out: [R('AVA (PISA)', 2 * Math.PI * v.r * v.r * v.va / (v.vm * 100), 'cm²', 2)] } : {}; }
});

def({
  id: 'ms', g: 'darlik', t: L('Mitral darlığı: gradyan, PHT, DT, PISA', 'Mitral stenosis: gradient, PHT, DT, PISA'),
  d: L('MVA = 220/PHT, 759/DT; PISA: 2πr²·Va/Vpik·(α/180). ACC/AHA 2020: ≤1,5 cm² ağır, ≤1,0 cm² çok ağır.', 'MVA = 220/PHT, 759/DT; PISA: 2πr²·Va/Vpeak·(α/180). ACC/AHA 2020: ≤1.5 cm² severe, ≤1.0 cm² very severe.'),
  kw: 'mitral darlık ms pht dt pisa planimetri mva gradyan mitral stenosis planimetry gradient',
  r: ['baum09', 'praz25'],
  f: [N('mg', L('Ortalama gradyan', 'Mean gradient'), 'mmHg', { v: 11 }), N('ve', L('E dalgası pik hızı', 'E-wave peak velocity'), 'm/s', { v: 2.3 }), N('pht', L('Basınç yarılanma zamanı', 'Pressure half-time'), 'ms', { v: 190 }), N('dt', L('Deselerasyon zamanı', 'Deceleration time'), 'ms'), N('r', L('PISA yarıçapı', 'PISA radius'), 'cm'), N('va', L('Aliasing hızı', 'Aliasing velocity'), 'cm/s'), N('vp', L('MS pik hızı', 'MS peak velocity'), 'cm/s'), N('ang', L('Kapakçık açısı α', 'Leaflet angle α'), '°', { v: 120 }), N('plan', L('Planimetri', 'Planimetry'), 'cm²'), N('hr', L('Nabız', 'Heart rate'), U.min, { p: 'hr' })],
  run(v) {
    const out = [];
    const a1 = isN(v.pht) && v.pht > 0 ? 220 / v.pht : null, a2 = isN(v.dt) && v.dt > 0 ? 759 / v.dt : null;
    const a3 = K.all(v.r, v.va, v.vp, v.ang) && v.vp > 0 ? 2 * Math.PI * v.r * v.r * v.va / v.vp * v.ang / 180 : null;
    const head = isN(v.plan) ? ['plan', L('Planimetri', 'Planimetry'), v.plan] : isN(a3) ? ['pisa', 'MVA (PISA)', a3] : isN(a1) ? ['pht', 'MVA (PHT)', a1] : isN(a2) ? ['dt', 'MVA (DT)', a2] : null;
    if (head) out.push(R(head[1], head[2], 'cm²', 2, K.gr.msMVA(head[2])));
    if (isN(a1) && head[0] !== 'pht') out.push(R('MVA (PHT)', a1, 'cm²', 2, K.gr.msMVA(a1)));
    if (isN(a2) && head[0] !== 'dt') out.push(R('MVA (DT)', a2, 'cm²', 2));
    if (isN(a3) && head[0] !== 'pisa') out.push(R('MVA (PISA)', a3, 'cm²', 2));
    if (isN(v.mg)) out.push(R(L('Ortalama gradyan', 'Mean gradient'), v.mg, 'mmHg', 0, K.gr.msMG(v.mg)));
    if (isN(v.ve)) out.push(R(L('Pik gradyan', 'Peak gradient'), K.bern(v.ve), 'mmHg', 0));
    if (isN(v.pht)) out.push(R('PHT', v.pht, 'ms', 0, K.gr.msPHT(v.pht)));
    const hrTxt = isN(v.hr) ? L(' (nabız ', ' (heart rate ') + fmt(v.hr, 0) + U.min + ').' : '.';
    return { out, notes: [L('PHT; PTMK sonrası ilk 72 saatte, ciddi AY\'de ve LV diyastolik disfonksiyonunda güvenilmez. Gradyan nabza bağımlıdır', 'PHT is unreliable within 72 h of PTMC, with significant AR and with LV diastolic dysfunction. The gradient depends on heart rate') + hrTxt] };
  }
});

def({
  id: 'ps', g: 'darlik', t: L('Pulmoner darlık: gradyan, PVA, hız oranı', 'Pulmonary stenosis: gradient, PVA, velocity ratio'),
  d: L('Pik gradyan, değiştirilmiş Bernoulli, süreklilik ile PVA. Hafif <36, orta 36–64, ağır >64 mmHg.', 'Peak gradient, modified Bernoulli, PVA by continuity. Mild <36, moderate 36–64, severe >64 mmHg.'),
  kw: 'pulmoner darlık ps gradyan rvot süreklilik pulmonary stenosis gradient continuity',
  r: ['baum09', 'feltes11', 'baumgartner20'],
  f: [N('vp', 'PV Vmax', 'm/s', { v: 3.9 }), N('vr', 'RVOT Vmax', 'm/s', { v: 1.1 }), N('rd', L('RVOT çapı', 'RVOT diameter'), 'mm', { v: 18 }), N('rti', 'RVOT VTI', 'cm', { v: 16 }), N('pti', 'PV VTI', 'cm', { v: 78 })],
  run(v) {
    if (!isN(v.vp)) return {};
    const pg = K.bern(v.vp), pva = K.all(v.rd, v.rti, v.pti) ? K.csa(v.rd) * v.rti / v.pti : null;
    return {
      out: [R(L('Pik gradyan (4V²)', 'Peak gradient (4V²)'), pg, 'mmHg', 0, K.gr.psV(v.vp)), R(L('Değiştirilmiş Bernoulli', 'Modified Bernoulli'), isN(v.vr) ? K.bernMod(v.vp, v.vr) : null, 'mmHg', 0), R(L('PVA (süreklilik)', 'PVA (continuity)'), pva, 'cm²', 2), R(L('Hız oranı', 'Velocity ratio'), isN(v.vr) ? v.vr / v.vp : null, '', 2)],
      notes: [L('Pediatrik (AHA 2011): kateter tepe-tepe veya eko pik anlık gradyan >40 mmHg PBPV için Sınıf I. Erişkin (ESC 2020): >64 mmHg girişim önerilir.', 'Paediatric (AHA 2011): catheter peak-to-peak or echo peak instantaneous gradient >40 mmHg is Class I for PBPV. Adult (ESC 2020): intervention recommended at >64 mmHg.'), L('Tünel tipi/çoklu düzey darlıkta Bernoulli gradyanı abartabilir.', 'With tunnel-type or multilevel obstruction the Bernoulli gradient may overestimate.')]
    };
  }
});

def({
  id: 'ts', g: 'darlik', t: L('Triküspit darlığı', 'Tricuspid stenosis'),
  d: L('TVA = 190/PHT; ortalama gradyan ≥5 mmHg, PHT ≥190 ms, alan ≤1,0 cm² anlamlı darlık.', 'TVA = 190/PHT; mean gradient ≥5 mmHg, PHT ≥190 ms, area ≤1.0 cm² indicate significant stenosis.'),
  kw: 'triküspit darlık ts pht tricuspid stenosis',
  r: ['baum09'],
  f: [N('mg', L('Ortalama gradyan', 'Mean gradient'), 'mmHg', { v: 6 }), N('pht', 'PHT', 'ms', { v: 200 }), N('vti', L('Giriş VTI', 'Inflow VTI'), 'cm', { v: 62 }), N('r', L('PISA yarıçapı', 'PISA radius'), 'cm'), N('va', L('Aliasing hızı', 'Aliasing velocity'), 'cm/s'), N('vp', L('TS pik hızı', 'TS peak velocity'), 'cm/s')],
  run(v) {
    const a = isN(v.pht) && v.pht > 0 ? 190 / v.pht : null;
    const ap = K.all(v.r, v.va, v.vp) && v.vp > 0 ? 2 * Math.PI * v.r * v.r * v.va / v.vp : null;
    return { out: [R('TVA (PHT)', a, 'cm²', 2, isN(a) ? K.gr.tsA(a) : null), R(L('Ortalama gradyan', 'Mean gradient'), v.mg, 'mmHg', 0, isN(v.mg) ? K.gr.tsMG(v.mg) : null), R('PHT', v.pht, 'ms', 0, isN(v.pht) ? K.gr.tsPHT(v.pht) : null), R(L('Giriş VTI', 'Inflow VTI'), v.vti, 'cm', 0, isN(v.vti) && v.vti > 60 ? GR('>60 cm', 'hi') : null), R('TVA (PISA)', ap, 'cm²', 2)] };
  }
});

/* ---------- Kapak yetersizlikleri ---------- */
const regCard = (les, cfg) => def({
  id: cfg.id, g: 'yetersizlik', t: cfg.t, d: cfg.d, kw: cfg.kw, r: ['zoghbi17'],
  f: cfg.f,
  run(v) {
    const out = [], pi2 = 2 * Math.PI;
    const svA = K.all(v.d1, v.vti1) ? K.csa(v.d1) * v.vti1 : null, svB = K.all(v.d2, v.vti2) ? K.csa(v.d2) * v.vti2 : null;
    const rvC = K.all(svA, svB) ? svA - svB : null, rfC = K.all(rvC, svA) && svA > 0 ? rvC / svA * 100 : null;
    const flow = K.all(v.r, v.va) ? pi2 * v.r * v.r * v.va : null;
    const eroa = K.all(flow, v.vm) && v.vm > 0 ? flow / (v.vm * 100) : null;
    const rvP = K.all(eroa, v.rvti) ? eroa * v.rvti : null;
    const eroaC = K.all(rvC, v.rvti) && v.rvti > 0 ? rvC / v.rvti : null;
    const g = (k, x) => K.rgGrade(les, k, x);
    if (isN(eroa)) out.push(R('EROA (PISA)', eroa, 'cm²', 2, g('eroa', eroa)));
    if (isN(rvP)) out.push(R(L('Yetersizlik hacmi (PISA)', 'Regurgitant volume (PISA)'), rvP, 'mL', 0, g('rvol', rvP)));
    if (isN(rvC)) out.push(R(L('Yetersizlik hacmi (süreklilik)', 'Regurgitant volume (continuity)'), rvC, 'mL', 0, g('rvol', rvC)));
    if (isN(rfC)) out.push(R(L('Yetersizlik fraksiyonu', 'Regurgitant fraction'), rfC, '%', 0, g('rf', rfC)));
    if (K.all(rvP, svA) && svA > 0) out.push(R(L('Yetersizlik fraksiyonu (PISA)', 'Regurgitant fraction (PISA)'), rvP / svA * 100, '%', 0, g('rf', rvP / svA * 100)));
    if (isN(eroaC)) out.push(R(L('EROA (süreklilik)', 'EROA (continuity)'), eroaC, 'cm²', 2, g('eroa', eroaC)));
    if (isN(flow)) out.push(R(L('Yetersizlik akım hızı', 'Regurgitant flow rate'), flow, 'mL/s', 0));
    if (isN(v.vc)) out.push(R(L('Vena kontrakta', 'Vena contracta'), v.vc, 'mm', 1, g('vc', v.vc / 10)));
    if (isN(svA)) out.push(R(cfg.sa, svA, 'mL', 0));
    if (isN(svB)) out.push(R(cfg.sb, svB, 'mL', 0));
    cfg.extra && cfg.extra(v, out);
    return { out, notes: cfg.notes };
  }
});
const regFields = (l1, l2, rl, x) => [Hd(L('Süreklilik', 'Continuity')), N('d1', l1 + L(' çapı', ' diameter'), 'mm', { v: x[0] }), N('vti1', l1 + ' VTI', 'cm', { v: x[1] }), N('d2', l2 + L(' çapı', ' diameter'), 'mm', { v: x[2] }), N('vti2', l2 + ' VTI', 'cm', { v: x[3] }),
  Hd('PISA'), N('r', L('PISA yarıçapı', 'PISA radius'), 'cm', { v: x[4] }), N('va', L('Aliasing hızı', 'Aliasing velocity'), 'cm/s', { v: x[5] }), N('vm', rl + ' Vmax', 'm/s', { v: x[6] }), N('rvti', rl + ' VTI', 'cm', { v: x[7] }), N('vc', L('Vena kontrakta', 'Vena contracta'), 'mm', { v: x[8] })];
const SVL = s => L('Atım hacmi (', 'Stroke volume (') + s + ')';
const MAN = L('Mitral anulus', 'Mitral annulus'), TAN = L('Triküspit anulus', 'Tricuspid annulus');

regCard('AR', {
  id: 'ar', t: L('Aort yetersizliği', 'Aortic regurgitation'), kw: 'aort yetersizliği ar pisa eroa pht decay jet genişliği aortic regurgitation jet width',
  d: L('Süreklilik: RVol = SV(LVOT) − SV(mitral). PISA, PHT, decay eğimi, jet/LVOT oranları; ASE 2017.', 'Continuity: RVol = SV(LVOT) − SV(mitral). PISA, PHT, decay slope, jet/LVOT ratios; ASE 2017.'),
  sa: SVL('LVOT'), sb: SVL(L('mitral', 'mitral')),
  f: regFields('LVOT', MAN, L('AY', 'AR'), [22, 26, 30, 9, 0.6, 35, 4.8, 220, 6]).concat([Hd(L('Yardımcı', 'Supportive')), N('pht', 'PHT', 'ms', { v: 280 }), N('ds', L('Decay eğimi', 'Decay slope'), 'm/s²'), N('jw', L('Jet genişliği', 'Jet width'), 'mm', { v: 11 }), N('lo', L('LVOT çapı (jet için)', 'LVOT diameter (for jet)'), 'mm', { v: 22 }), N('ja', L('Jet alanı (PSAX)', 'Jet area (PSAX)'), 'cm²')]),
  extra(v, out) {
    if (isN(v.pht)) out.push(R('PHT', v.pht, 'ms', 0, v.pht < 200 ? GR(sev('<200'), 'hi') : v.pht <= 500 ? GR(MOD, 'mid') : GR(mild('>500'), 'ok')));
    if (isN(v.ds)) out.push(R(L('Decay eğimi', 'Decay slope'), v.ds, 'm/s²', 1, v.ds > 3 ? GR(sev('>3'), 'hi') : null));
    if (K.all(v.jw, v.lo)) { const r = v.jw / v.lo * 100; out.push(R(L('Jet / LVOT genişliği', 'Jet / LVOT width'), r, '%', 0, r >= 65 ? GR(sev('≥65'), 'hi') : r >= 25 ? GR(MOD, 'mid') : GR(mild('<25'), 'ok'))); }
    if (K.all(v.ja, v.lo)) { const r = v.ja / K.csa(v.lo) * 100; out.push(R(L('Jet / LVOT alanı', 'Jet / LVOT area'), r, '%', 0, r >= 60 ? GR(sev('≥60'), 'hi') : r >= 5 ? GR(MOD, 'mid') : GR(mild('<5'), 'ok'))); }
  },
  notes: [L('Ağır AY (ASE 2017): EROA ≥0,30 cm², RVol ≥60 mL, RF ≥%50, VC >6 mm, PHT <200 ms.', 'Severe AR (ASE 2017): EROA ≥0.30 cm², RVol ≥60 mL, RF ≥50%, VC >6 mm, PHT <200 ms.')]
});
regCard('MR', {
  id: 'mr', t: L('Mitral yetersizliği', 'Mitral regurgitation'), kw: 'mitral yetersizliği mr pisa eroa vena kontrakta jet alanı mitral regurgitation vena contracta jet area',
  d: L('Süreklilik: RVol = SV(mitral anulus) − SV(LVOT). PISA, vena kontrakta, jet alanı; ASE 2017.', 'Continuity: RVol = SV(mitral annulus) − SV(LVOT). PISA, vena contracta, jet area; ASE 2017.'),
  sa: SVL(L('mitral', 'mitral')), sb: SVL('LVOT'),
  f: regFields(MAN, 'LVOT', L('MY', 'MR'), [32, 17, 21, 22, 0.9, 38, 5.2, 160, 7]).concat([Hd(L('Yardımcı', 'Supportive')), N('ja', L('Jet alanı', 'Jet area'), 'cm²', { v: 9 }), N('la', L('LA alanı', 'LA area'), 'cm²', { v: 24 })]),
  extra(v, out) {
    if (isN(v.ja)) out.push(R(L('Jet alanı', 'Jet area'), v.ja, 'cm²', 1, v.ja > 10 ? GR(sev('>10'), 'hi') : v.ja < 4 ? GR(mild('<4'), 'ok') : GR(MOD, 'mid')));
    if (K.all(v.ja, v.la)) { const r = v.ja / v.la * 100; out.push(R(L('Jet / LA alanı', 'Jet / LA area'), r, '%', 0, r > 50 ? GR(sev('>50'), 'hi') : r < 20 ? GR(mild('<20'), 'ok') : GR(MOD, 'mid'))); }
  },
  notes: [L('Ağır MY (ASE 2017): EROA ≥0,40 cm², RVol ≥60 mL, RF ≥%50, VC ≥7 mm. Sekonder MY\'de eliptik orifiste EROA ≥0,30 cm² ağır olabilir.', 'Severe MR (ASE 2017): EROA ≥0.40 cm², RVol ≥60 mL, RF ≥50%, VC ≥7 mm. In secondary MR with an elliptical orifice, EROA ≥0.30 cm² may be severe.')]
});
regCard('PR', {
  id: 'pr', t: L('Pulmoner yetersizlik', 'Pulmonary regurgitation'), kw: 'pulmoner yetersizlik pr pht pr indeksi fallot rvot pulmonary regurgitation index tetralogy',
  d: L('Süreklilik: RVol = SV(RVOT) − SV(LVOT) (şant yoksa). PHT, PR indeksi, jet/RVOT oranı.', 'Continuity: RVol = SV(RVOT) − SV(LVOT) (no shunt). PHT, PR index, jet/RVOT ratio.'),
  sa: SVL('RVOT'), sb: SVL('LVOT'),
  f: regFields('RVOT', 'LVOT', L('PY', 'PR'), [26, 22, 21, 18, null, null, null, null, null]).concat([Hd(L('Yardımcı', 'Supportive')), N('pht', 'PHT', 'ms', { v: 90 }), N('prd', L('PY süresi', 'PR duration'), 'ms', { v: 320 }), N('dd', L('Diyastol süresi', 'Diastolic duration'), 'ms', { v: 480 }), N('jw', L('Jet genişliği', 'Jet width'), 'mm'), N('rd', L('RVOT çapı (jet için)', 'RVOT diameter (for jet)'), 'mm')]),
  extra(v, out) {
    if (isN(v.pht)) out.push(R('PHT', v.pht, 'ms', 0, v.pht < 100 ? GR(L('Ağır lehine (<100)', 'Favours severe (<100)'), 'hi') : null));
    if (K.all(v.prd, v.dd) && v.dd > 0) { const i = v.prd / v.dd; out.push(R(L('PR indeksi', 'PR index'), i, '', 2, i < 0.77 ? GR(L('Ağır lehine (<0,77)', 'Favours severe (<0.77)'), 'hi') : null)); }
    if (K.all(v.jw, v.rd) && v.rd > 0) out.push(R('Jet / RVOT', v.jw / v.rd * 100, '%', 0));
  },
  notes: [L('RF (MR) ≥%40 genellikle ağır PY kabul edilir. Opere Fallot için "Konjenital karar destek" modülündeki PVR kartına bakın.', 'A CMR regurgitant fraction ≥40% is generally taken as severe PR. For repaired tetralogy see the PVR card in the "Congenital decision support" module.')]
});
regCard('TR', {
  id: 'tr', t: L('Triküspit yetersizliği', 'Tricuspid regurgitation'), kw: 'triküspit yetersizliği tr pisa eroa vena kontrakta tricuspid regurgitation vena contracta',
  d: L('Süreklilik: RVol = SV(triküspit anulus) − SV(RVOT). PISA, vena kontrakta, jet alanı; ASE 2017.', 'Continuity: RVol = SV(tricuspid annulus) − SV(RVOT). PISA, vena contracta, jet area; ASE 2017.'),
  sa: SVL(L('triküspit', 'tricuspid')), sb: SVL('RVOT'),
  f: regFields(TAN, 'RVOT', L('TY', 'TR'), [34, 14, 24, 17, 0.9, 28, 2.8, 95, 8]).concat([Hd(L('Yardımcı', 'Supportive')), N('ja', L('Jet alanı', 'Jet area'), 'cm²', { v: 11 })]),
  extra(v, out) { if (isN(v.ja)) out.push(R(L('Jet alanı', 'Jet area'), v.ja, 'cm²', 1, v.ja > 10 ? GR(sev('>10'), 'hi') : v.ja < 5 ? GR(mild('<5'), 'ok') : GR(MOD, 'mid'))); },
  notes: [L('Ağır TY (ASE 2017): EROA ≥0,40 cm², RVol ≥45 mL, VC ≥7 mm. Önerilen ek dereceler: masif EROA ≥0,60, torrensiyel ≥0,80 cm².', 'Severe TR (ASE 2017): EROA ≥0.40 cm², RVol ≥45 mL, VC ≥7 mm. Proposed additional grades: massive EROA ≥0.60, torrential ≥0.80 cm².')]
});

/* ---------- Ventrikül fonksiyonu ---------- */
def({
  id: 'lvmm', g: 'fonksiyon', t: L('LV boyutları, kitle ve geometri', 'LV dimensions, mass and geometry'),
  d: L('FS, Teichholz EF, ASE kitle (0,8·1,04·[(İVS+LVİDd+PW)³ − LVİDd³] + 0,6), g/m² ve g/m^2,7, RWT ve PHN z-skorları.', 'FS, Teichholz EF, ASE mass (0.8·1.04·[(IVS+LVIDd+PW)³ − LVIDd³] + 0.6), g/m² and g/m^2.7, RWT and PHN z-scores.'),
  kw: 'lv kitle mass rwt hipertrofi fs teichholz m-mode lvedd hypertrophy',
  r: ['lang15', 'devereux86', 'flynn17', 'lopez17'],
  f: [N('ivs', L('İVS (diyastol)', 'IVS (diastole)'), 'mm', { v: 8 }), N('lvd', L('LVİD (diyastol)', 'LVID (diastole)'), 'mm', { v: 50 }), N('pw', L('Arka duvar (diyastol)', 'Posterior wall (diastole)'), 'mm', { v: 8 }), N('lvs', L('LVİD (sistol)', 'LVID (systole)'), 'mm', { v: 32 }), N('bsa', VYA, 'm²', { p: 'bsa' }), N('h', L('Boy', 'Height'), 'cm', { p: 'h' })],
  run(v, D) {
    if (!K.all(v.ivs, v.lvd, v.pw)) return {};
    const lvm = K.lvMass(v.ivs / 10, v.lvd / 10, v.pw / 10), rwt = 2 * v.pw / v.lvd;
    const mi = isN(v.bsa) ? lvm / v.bsa : null, mi27 = isN(v.h) ? lvm / Math.pow(v.h / 100, 2.7) : null;
    const adultLVH = isN(mi) && mi > (D.sex === 'F' ? 95 : 115);
    const pedLVH = isN(mi27) && mi27 > 51;
    const lvh = D.ped ? (pedLVH || adultLVH) : adultLVH;
    const geo = lvh ? (rwt > 0.42 ? L('Konsantrik hipertrofi', 'Concentric hypertrophy') : L('Eksantrik hipertrofi', 'Eccentric hypertrophy')) : (rwt > 0.42 ? L('Konsantrik yeniden şekillenme', 'Concentric remodelling') : L('Normal geometri', 'Normal geometry'));
    const out = [R(L('LV kitlesi', 'LV mass'), lvm, 'g', 0, GR(geo, lvh ? 'hi' : rwt > 0.42 ? 'mid' : 'ok')), R(L('LVMİ', 'LVMI'), mi, 'g/m²', 0, isN(mi) ? (adultLVH ? GR('>' + (D.sex === 'F' ? 95 : 115), 'hi') : null) : null), R(L('LVMİ (boy^2,7)', 'LVMI (height^2.7)'), mi27, L('g/m^2,7', 'g/m^2.7'), 1, isN(mi27) && mi27 > 51 ? GR('>51 (AAP 2017)', 'hi') : null), R('RWT', rwt, '', 2, rwt > 0.42 ? GR(L('>0,42', '>0.42'), 'mid') : null)];
    if (isN(v.lvs)) { const fs = (v.lvd - v.lvs) / v.lvd * 100, ef = (K.teich(v.lvd / 10) - K.teich(v.lvs / 10)) / K.teich(v.lvd / 10) * 100; out.push(R('FS', fs, '%', 0, fs < 28 ? GR(L('Azalmış (<28)', 'Reduced (<28)'), 'mid') : null), R('EF (Teichholz)', ef, '%', 0, ef < 55 ? GR(L('<%55', '<55%'), 'mid') : null)); }
    if (isN(D.bsaH) && isN(D.age) && D.age < 19) [['LVEDD', v.lvd], ['LVST', v.ivs], ['LVPWT', v.pw]].forEach(p => { if (isN(p[1])) { const z = K.phnZ(p[0], p[1], D.bsaH); out.push(R(K.PHN[p[0]].l + ' z (PHN)', z, '', 1, zG(z))); } });
    return { out, notes: [L('Erişkin LVH: LVMİ >115 (erkek) / >95 g/m² (kadın). Çocuk (AAP 2017): >51 g/m^2,7. Teichholz bölgesel duvar hareket bozukluğunda kullanılmamalıdır.', 'Adult LVH: LVMI >115 (male) / >95 g/m² (female). Child (AAP 2017): >51 g/m^2.7. Do not use Teichholz with regional wall-motion abnormalities.')] };
  }
});

def({
  id: 'ef', g: 'fonksiyon', t: L('EF, atım hacmi ve debi (hacimlerden)', 'EF, stroke volume and output (from volumes)'),
  d: L('EDV ve ESV ile EF, SV, debi, indeksler.', 'EF, SV, output and indices from EDV and ESV.'),
  kw: 'ejeksiyon fraksiyonu ef simpson edv esv debi ejection fraction cardiac output',
  r: ['lang15'],
  f: [N('edv', 'EDV', 'mL', { v: 120 }), N('esv', 'ESV', 'mL', { v: 48 }), N('hr', L('Nabız', 'Heart rate'), U.min, { p: 'hr' }), N('bsa', VYA, 'm²', { p: 'bsa' })],
  run(v, D) {
    if (!K.all(v.edv, v.esv) || v.edv <= 0) return {};
    const ef = (v.edv - v.esv) / v.edv * 100, sv = v.edv - v.esv, low = D.ped ? 55 : (D.sex === 'F' ? 54 : 52);
    return { out: [R('EF', ef, '%', 0, ef >= low ? GR(NORM, 'ok') : ef >= 41 ? GR(L('Hafif azalmış', 'Mildly reduced'), 'mid') : ef >= 30 ? GR(L('Orta azalmış', 'Moderately reduced'), 'hi') : GR(L('Ağır azalmış', 'Severely reduced'), 'hi')), R(L('Atım hacmi', 'Stroke volume'), sv, 'mL', 0), R(L('Debi', 'Cardiac output'), isN(v.hr) ? sv * v.hr / 1000 : null, U.lmin, 2), R(L('Kardiyak indeks', 'Cardiac index'), K.all(v.hr, v.bsa) ? sv * v.hr / 1000 / v.bsa : null, U.lmin2, 2), R('EDVi', isN(v.bsa) ? v.edv / v.bsa : null, 'mL/m²', 0), R('ESVi', isN(v.bsa) ? v.esv / v.bsa : null, 'mL/m²', 0)] };
  }
});

def({
  id: 'co', g: ['fonksiyon', 'hacim'], t: L('Doppler atım hacmi ve debi', 'Doppler stroke volume and output'),
  d: L('SV = CSA × VTI; LVOT için sistemik, RVOT için pulmoner akım.', 'SV = CSA × VTI; systemic flow at the LVOT, pulmonary flow at the RVOT.'),
  kw: 'debi atım hacmi lvot rvot vti cardiac output stroke volume',
  r: ['lang15'],
  f: [S('site', L('Yer', 'Site'), [['lvot', 'LVOT'], ['rvot', 'RVOT']]), N('d', L('Çap', 'Diameter'), 'mm', { v: 20 }), N('vti', 'VTI', 'cm', { v: 21 }), N('hr', L('Nabız', 'Heart rate'), U.min, { p: 'hr' }), N('bsa', VYA, 'm²', { p: 'bsa' })],
  run(v) {
    if (!K.all(v.d, v.vti)) return {};
    const sv = K.csa(v.d) * v.vti;
    return { out: [R(L('Atım hacmi', 'Stroke volume'), sv, 'mL', 0), R('SVi', isN(v.bsa) ? sv / v.bsa : null, 'mL/m²', 0), R(L('Debi', 'Cardiac output'), isN(v.hr) ? sv * v.hr / 1000 : null, U.lmin, 2), R(L('Kardiyak indeks', 'Cardiac index'), K.all(v.hr, v.bsa) ? sv * v.hr / 1000 / v.bsa : null, U.lmin2, 2), R(L('Kesit alanı', 'Cross-sectional area'), K.csa(v.d), 'cm²', 2)] };
  }
});

def({
  id: 'dpdt', g: 'fonksiyon', t: L('dP/dt (kontraktilite)', 'dP/dt (contractility)'),
  d: L('LV: MY jetinde 1→3 m/s arası (32 mmHg) süre. RV: TY jetinde 1→2 m/s arası (12 mmHg) süre.', 'LV: time from 1 to 3 m/s (32 mmHg) on the MR jet. RV: time from 1 to 2 m/s (12 mmHg) on the TR jet.'),
  kw: 'dp/dt kontraktilite mr jet tr jet contractility',
  r: ['lang15'],
  f: [S('vt', L('Ventrikül', 'Ventricle'), [['lv', L('LV (MY jeti)', 'LV (MR jet)')], ['rv', L('RV (TY jeti)', 'RV (TR jet)')]]), N('t', L('Süre', 'Time'), 'ms', { v: 24 })],
  run(v) {
    if (!isN(v.t) || v.t <= 0) return {};
    const lv = v.vt === 'lv', d = (lv ? 32 : 12) / (v.t / 1000);
    const g = lv ? (d >= 1200 ? GR(L('Normal (≥1200)', 'Normal (≥1200)'), 'ok') : d >= 800 ? GR(L('Azalmış', 'Reduced'), 'mid') : GR(L('Belirgin azalmış (<800)', 'Markedly reduced (<800)'), 'hi')) : (d < 400 ? GR(L('Azalmış (<400)', 'Reduced (<400)'), 'hi') : GR(NORM, 'ok'));
    return { out: [R('dP/dt', d, 'mmHg/s', 0, g)] };
  }
});

def({
  id: 'fac', g: 'fonksiyon', t: L('RV fraksiyonel alan değişimi (FAC)', 'RV fractional area change (FAC)'),
  d: L('FAC = (EDA − ESA) / EDA. Erişkinde <%35 anormal.', 'FAC = (EDA − ESA) / EDA. Abnormal <35% in adults.'),
  kw: 'fac rv fonksiyon alan değişimi rv function area change',
  r: ['lang15', 'rudski10'],
  f: [N('eda', L('RV diyastol sonu alanı', 'RV end-diastolic area'), 'cm²', { v: 22 }), N('esa', L('RV sistol sonu alanı', 'RV end-systolic area'), 'cm²', { v: 13 })],
  run(v) { if (!K.all(v.eda, v.esa) || v.eda <= 0) return {}; const f = (v.eda - v.esa) / v.eda * 100; return { out: [R('FAC', f, '%', 0, f < 35 ? GR(L('Azalmış (<35)', 'Reduced (<35)'), 'hi') : GR(NORM, 'ok'))] }; }
});

def({
  id: 'mpi', g: 'fonksiyon', t: L('Miyokard performans indeksi (Tei)', 'Myocardial performance index (Tei)'),
  d: 'MPI = (a − b) / b = (IVCT + IVRT) / ET.',
  kw: 'mpi tei indeks miyokard performans ivrt ivct myocardial performance index',
  r: ['tei95', 'rudski10'],
  f: [S('vt', L('Ventrikül / yöntem', 'Ventricle / method'), [['lvpw', L('LV, PW Doppler', 'LV, PW Doppler')], ['rvpw', L('RV, PW Doppler', 'RV, PW Doppler')], ['rvtdi', L('RV, doku Doppler', 'RV, tissue Doppler')]]), N('a', L('Kapak kapanma–açılma süresi (a)', 'Valve closure-to-opening time (a)'), 'ms', { v: 420 }), N('b', L('Ejeksiyon süresi (b)', 'Ejection time (b)'), 'ms', { v: 290 }), N('ivct', L('IVCT (a/b yerine)', 'IVCT (instead of a/b)'), 'ms'), N('ivrt', L('IVRT (a/b yerine)', 'IVRT (instead of a/b)'), 'ms')],
  run(v) {
    const m = K.all(v.ivct, v.ivrt, v.b) ? (v.ivct + v.ivrt) / v.b : (K.all(v.a, v.b) && v.b > 0 ? (v.a - v.b) / v.b : null);
    if (!isN(m)) return {};
    const thr = v.vt === 'rvpw' ? 0.43 : v.vt === 'rvtdi' ? 0.54 : null;
    return { out: [R('MPI', m, '', 2, thr ? (m > thr ? GR(L('Anormal (>', 'Abnormal (>') + fmt(thr, 2) + ')', 'hi') : GR(NORM, 'ok')) : null)], notes: [L('RV için erişkin eşikleri (ASE 2010/2015): PW >0,43, doku Doppler >0,54. Çocukta değerler yaşa göre değişir.', 'Adult RV thresholds (ASE 2010/2015): PW >0.43, tissue Doppler >0.54. Values vary with age in children.')] };
  }
});

def({
  id: 'tapse', g: 'fonksiyon', t: L('TAPSE, S\' ve TAPSE/sPAB', 'TAPSE, S\' and TAPSE/sPAP'),
  d: L('Erişkinde TAPSE <17 mm, S\' <9,5 cm/s anormal; TAPSE/sPAB <0,55 mm/mmHg PH bulgusu (ESC/ERS 2022).', 'In adults TAPSE <17 mm and S\' <9.5 cm/s are abnormal; TAPSE/sPAP <0.55 mm/mmHg is a PH sign (ESC/ERS 2022).'),
  kw: 'tapse s\' rv fonksiyon tapse/spab kuplaj rv function coupling spap',
  r: ['lang15', 'humbert22'],
  f: [N('tapse', 'TAPSE', 'mm', { v: 18 }), N('s', L('S\' (triküspit lateral)', 'S\' (lateral tricuspid)'), 'cm/s', { v: 11 }), N('spap', L('sPAB (TY ile)', 'sPAP (from TR)'), 'mmHg', { v: 36 })],
  run(v, D) {
    const out = [];
    if (isN(v.tapse)) out.push(R('TAPSE', v.tapse, 'mm', 0, D.ped ? null : (v.tapse < 17 ? GR(L('Azalmış (<17)', 'Reduced (<17)'), 'hi') : GR(NORM, 'ok'))));
    if (K.all(v.tapse, v.spap) && v.spap > 0) { const r = v.tapse / v.spap; out.push(R(L('TAPSE / sPAB', 'TAPSE / sPAP'), r, 'mm/mmHg', 2, r < 0.55 ? GR(L('<0,55', '<0.55'), 'hi') : GR(L('≥0,55', '≥0.55'), 'ok'))); }
    if (isN(v.s)) out.push(R('S\'', v.s, 'cm/s', 1, D.ped ? null : (v.s < 9.5 ? GR(L('Azalmış (<9,5)', 'Reduced (<9.5)'), 'hi') : GR(NORM, 'ok'))));
    return { out, notes: D.ped ? [L('Çocukta TAPSE ve S\' yaşa bağımlıdır; erişkin eşikleri uygulanmadı. Yaşa özgü normogramlar kullanın.', 'In children TAPSE and S\' depend on age; adult thresholds were not applied. Use age-specific nomograms.')] : [] };
  }
});

def({
  id: 'ei', g: ['fonksiyon', 'basinc'], t: L('LV eksantrisite indeksi', 'LV eccentricity index'),
  d: L('EI = D2 / D1 (PSAX papiller düzey). Sistolik EI artışı basınç, diyastolik artış hacim yükü; >1,1 PH bulgusu.', 'EI = D2 / D1 (PSAX, papillary level). Raised systolic EI means pressure load, raised diastolic EI volume load; >1.1 is a PH sign.'),
  kw: 'eksantrisite indeksi septal düzleşme d-şekli rv basınç hacim yükü eccentricity index septal flattening pressure volume overload',
  r: ['humbert22', 'rudski10'],
  f: [N('d2s', L('Sistol: septuma paralel (D2)', 'Systole: parallel to septum (D2)'), 'mm', { v: 34 }), N('d1s', L('Sistol: septuma dik (D1)', 'Systole: perpendicular to septum (D1)'), 'mm', { v: 27 }), N('d2d', L('Diyastol: D2', 'Diastole: D2'), 'mm', { v: 46 }), N('d1d', L('Diyastol: D1', 'Diastole: D1'), 'mm', { v: 43 })],
  run(v) {
    const es = K.all(v.d2s, v.d1s) && v.d1s > 0 ? v.d2s / v.d1s : null, ed = K.all(v.d2d, v.d1d) && v.d1d > 0 ? v.d2d / v.d1d : null;
    if (!isN(es) && !isN(ed)) return {};
    return { out: [R(L('Sistolik EI', 'Systolic EI'), es, '', 2, isN(es) ? (es > 1.1 ? GR(L('Basınç yükü (>1,1)', 'Pressure load (>1.1)'), 'hi') : GR(NORM, 'ok')) : null), R(L('Diyastolik EI', 'Diastolic EI'), ed, '', 2, isN(ed) ? (ed > 1.1 ? GR(L('Hacim yükü (>1,1)', 'Volume load (>1.1)'), 'mid') : GR(NORM, 'ok')) : null)] };
  }
});

/* ---------- Basınç ---------- */
def({
  id: 'rap', g: 'basinc', t: L('Sağ atriyum basıncı (VCI)', 'Right atrial pressure (IVC)'),
  d: L('ASE: VCI ≤21 mm ve kollaps >%50 → 3; >21 mm ve <%50 → 15; diğer → 8 mmHg.', 'ASE: IVC ≤21 mm with >50% collapse → 3; >21 mm with <50% → 15; otherwise → 8 mmHg.'),
  kw: 'rab sağ atriyum basıncı vci ivc kollaps cvp right atrial pressure collapse',
  r: ['rudski10'],
  f: [N('d', L('VCI çapı (ekspiryum)', 'IVC diameter (expiration)'), 'mm', { v: 18 }), N('di', L('VCI çapı (inspiryum/sniff)', 'IVC diameter (inspiration/sniff)'), 'mm', { v: 7 }), N('col', L('Kollaps (doğrudan)', 'Collapse (direct)'), '%')],
  run(v, D) {
    const col = isN(v.col) ? v.col : (K.all(v.d, v.di) && v.d > 0 ? (v.d - v.di) / v.d * 100 : null);
    if (!K.all(v.d, col)) return {};
    const r = K.rapIVC(v.d, col);
    return { out: [R(L('Tahmini RAB', 'Estimated RAP'), r.v, 'mmHg', 0, GR(L('Aralık ', 'Range ') + r.r, r.v === 3 ? 'ok' : r.v === 8 ? 'mid' : 'hi')), R(L('Kollaps', 'Collapse'), col, '%', 0)], warn: D.ped ? [L('VCI çap eşikleri erişkin içindir; küçük çocukta mutlak çap ölçütü geçerli değildir.', 'IVC diameter thresholds are for adults; the absolute diameter criterion is not valid in young children.')] : [] };
  }
});

def({
  id: 'rvsp', g: 'basinc', t: L('RV sistolik ve PA sistolik basınç', 'RV systolic and PA systolic pressure'),
  d: L('RVSB = 4·V²(TY) + RAB; PS varsa PASB = RVSB − RVOT pik gradyanı.', 'RVSP = 4·V²(TR) + RAP; with PS, PASP = RVSP − RVOT peak gradient.'),
  kw: 'rvsb pasb sistolik pa basıncı ty jeti rvsp pasp systolic pressure tr jet',
  r: ['rudski10', 'humbert22'],
  f: [N('trv', L('TY pik hızı', 'TR peak velocity'), 'm/s', { v: 3.1 }), N('rap', L('RAB', 'RAP'), 'mmHg', { v: 5 }), N('psg', L('RVOT / PS pik gradyanı', 'RVOT / PS peak gradient'), 'mmHg')],
  run(v) {
    if (!isN(v.trv)) return {};
    const rv = K.bern(v.trv) + (isN(v.rap) ? v.rap : 0);
    const TRV = L('TY', 'TR');
    return { out: [R(L('RV sistolik basıncı', 'RV systolic pressure'), rv, 'mmHg', 0, v.trv > 3.4 ? GR(TRV + L(' >3,4 m/s', ' >3.4 m/s'), 'hi') : v.trv > 2.8 ? GR(TRV + L(' >2,8 m/s', ' >2.8 m/s'), 'mid') : GR(TRV + L(' ≤2,8 m/s', ' ≤2.8 m/s'), 'ok')), R(L('PA sistolik basıncı', 'PA systolic pressure'), isN(v.psg) ? rv - v.psg : rv, 'mmHg', 0), R(L('TY gradyanı', 'TR gradient'), K.bern(v.trv), 'mmHg', 0)] };
  }
});

def({
  id: 'prp', g: 'basinc', t: L('PA diyastolik ve ortalama basınç (PY jeti)', 'PA diastolic and mean pressure (PR jet)'),
  d: L('PADB = 4·V²(PY diyastol sonu) + RAB; oPAB = 4·V²(PY erken pik) + RAB.', 'PADP = 4·V²(PR end-diastolic) + RAP; mPAP = 4·V²(PR early peak) + RAP.'),
  kw: 'padb opab pulmoner yetersizlik jeti diyastolik basınç padp mpap pulmonary regurgitation jet diastolic pressure',
  r: ['rudski10'],
  f: [N('ved', L('PY diyastol sonu hızı', 'PR end-diastolic velocity'), 'm/s', { v: 1.6 }), N('vea', L('PY erken diyastolik pik', 'PR early diastolic peak'), 'm/s', { v: 2.4 }), N('rap', L('RAB', 'RAP'), 'mmHg', { v: 5 })],
  run(v) {
    const r = isN(v.rap) ? v.rap : 0;
    return { out: [R(L('PA ortalama basıncı', 'PA mean pressure'), isN(v.vea) ? K.bern(v.vea) + r : null, 'mmHg', 0), R(L('PA diyastolik basıncı', 'PA diastolic pressure'), isN(v.ved) ? K.bern(v.ved) + r : null, 'mmHg', 0), T(L('Erken PY hızı >2,2 m/s', 'Early PR velocity >2.2 m/s'), isN(v.vea) ? (v.vea > 2.2 ? YES : NO) : '—', isN(v.vea) && v.vea > 2.2 ? GR(L('PH bulgusu', 'PH sign'), 'hi') : null)] };
  }
});

def({
  id: 'mpap', g: 'basinc', t: L('Ortalama PA basıncı tahmini', 'Mean PA pressure estimation'),
  d: L('Chemla: oPAB = 0,61·sPAB + 2. Mahan: oPAB = 79 − 0,45·AcT (erişkin).', 'Chemla: mPAP = 0.61·sPAP + 2. Mahan: mPAP = 79 − 0.45·AcT (adult).'),
  kw: 'opab chemla mahan akselerasyon zamanı act mpap acceleration time',
  r: ['chemla04', 'mahan83'],
  f: [N('spap', L('sPAB', 'sPAP'), 'mmHg', { v: 42 }), N('act', L('RVOT akselerasyon zamanı', 'RVOT acceleration time'), 'ms', { v: 98 })],
  run(v, D) {
    return { out: [R(L('oPAB (Chemla)', 'mPAP (Chemla)'), isN(v.spap) ? K.mpapChemla(v.spap) : null, 'mmHg', 0), R(L('oPAB (Mahan)', 'mPAP (Mahan)'), isN(v.act) ? K.mpapMahan(v.act) : null, 'mmHg', 0), T('AcT <105 ms', isN(v.act) ? (v.act < 105 ? YES : NO) : '—', isN(v.act) && v.act < 105 ? GR(L('PH bulgusu', 'PH sign'), 'hi') : null)], warn: D.ped ? [L('Mahan denklemi erişkin içindir; çocukta AcT nabız ve yaşa bağlıdır.', 'The Mahan equation is for adults; in children AcT depends on heart rate and age.')] : [] };
  }
});

def({
  id: 'lap', g: 'basinc', t: L('Sol atriyum basıncı (MY jeti)', 'Left atrial pressure (MR jet)'),
  d: L('LAB = sistolik KB − 4·V²(MY). LVOT darlığı/AD yoksa geçerlidir.', 'LAP = systolic BP − 4·V²(MR). Valid without LVOT obstruction or AS.'),
  kw: 'lab sol atriyum basıncı mr jeti lap left atrial pressure',
  r: ['nagueh16'],
  f: [N('sbp', L('Sistolik KB', 'Systolic BP'), 'mmHg', { p: 'sbp' }), N('v', L('MY pik hızı', 'MR peak velocity'), 'm/s', { v: 4.9 })],
  run(v) { return K.all(v.sbp, v.v) ? { out: [R(L('Tahmini LAB', 'Estimated LAP'), v.sbp - K.bern(v.v), 'mmHg', 0)] } : {}; }
});

def({
  id: 'pcwp', g: 'basinc', t: L('PCWP (E/e\' ve renkli M-mod)', 'PCWP (E/e\' and colour M-mode)'),
  d: L('Nagueh: PCWP = 1,24·(E/e\') + 1,9. Renkli M-mod: PCWP = 5,27·(E/Vp) + 4,6.', 'Nagueh: PCWP = 1.24·(E/e\') + 1.9. Colour M-mode: PCWP = 5.27·(E/Vp) + 4.6.'),
  kw: 'pcwp e/e\' vp renkli m-mod dolum basıncı diyastolik colour m-mode filling pressure diastolic',
  r: ['nagueh97', 'nagueh16'],
  f: [N('e', L('Mitral E', 'Mitral E'), 'cm/s', { v: 90 }), N('ep', L('e\' (ortalama)', 'e\' (average)'), 'cm/s', { v: 8 }), N('vp', L('Akım yayılma hızı (Vp)', 'Flow propagation velocity (Vp)'), 'cm/s', { v: 45 })],
  run(v, D) {
    const r = K.all(v.e, v.ep) && v.ep > 0 ? v.e / v.ep : null;
    return { out: [R('PCWP (E/e\')', isN(r) ? K.pcwpEe(r) : null, 'mmHg', 0), R('E/e\'', r, '', 1, isN(r) ? (r > 14 ? GR(L('>14 (ortalama)', '>14 (average)'), 'hi') : null) : null), R(L('PCWP (renkli M-mod)', 'PCWP (colour M-mode)'), K.all(v.e, v.vp) && v.vp > 0 ? K.pcwpCMM(v.e, v.vp) : null, 'mmHg', 0)], warn: D.ped ? [L('Bu denklemler erişkin verisinden türetilmiştir; çocukta güvenilirliği sınırlıdır.', 'These equations were derived from adult data; their reliability in children is limited.')] : [] };
  }
});

def({
  id: 'lvedp', g: 'basinc', t: L('LV diyastol sonu basıncı (AY jeti)', 'LV end-diastolic pressure (AR jet)'),
  d: L('LVEDB = diyastolik KB − 4·V²(AY diyastol sonu).', 'LVEDP = diastolic BP − 4·V²(AR end-diastolic).'),
  kw: 'lvedp lvedb aort yetersizliği diyastol sonu aortic regurgitation end-diastolic',
  r: ['zoghbi17'],
  f: [N('dbp', L('Diyastolik KB', 'Diastolic BP'), 'mmHg', { p: 'dbp' }), N('v', L('AY diyastol sonu hızı', 'AR end-diastolic velocity'), 'm/s', { v: 3.2 })],
  run(v) { return K.all(v.dbp, v.v) ? { out: [R(L('Tahmini LVEDB', 'Estimated LVEDP'), v.dbp - K.bern(v.v), 'mmHg', 0)] } : {}; }
});

def({
  id: 'pvrecho', g: 'basinc', t: L('Ekokardiyografik PVR (Abbas)', 'Echocardiographic PVR (Abbas)'),
  d: L('PVR ≈ 10 × TY hızı (m/s) / RVOT VTI (cm) + 0,16.', 'PVR ≈ 10 × TR velocity (m/s) / RVOT VTI (cm) + 0.16.'),
  kw: 'pvr eko abbas ty rvot vti echo tr',
  r: ['abbas03'],
  f: [N('trv', L('TY pik hızı', 'TR peak velocity'), 'm/s', { v: 3.1 }), N('vti', 'RVOT VTI', 'cm', { v: 15 })],
  run(v) { if (!K.all(v.trv, v.vti) || v.vti <= 0) return {}; const p = K.pvrAbbas(v.trv, v.vti); return { out: [R(L('Tahmini PVR', 'Estimated PVR'), p, 'WU', 2, p > 2 ? GR('>2 WU', 'mid') : GR('≤2 WU', 'ok')), R(L('TRV / VTI oranı', 'TRV / VTI ratio'), v.trv / v.vti, '', 3)], notes: [L('Yüksek PVR\'de (>6–8 WU) doğruluk azalır; kateterle doğrulayın.', 'Accuracy falls at high PVR (>6–8 WU); confirm at catheterisation.')] }; }
});

def({
  id: 'phprob', g: 'basinc', t: L('PH ekokardiyografik olasılığı (ESC/ERS 2022)', 'Echocardiographic probability of PH (ESC/ERS 2022)'),
  d: L('TY hızı ve en az iki kategoriden (A ventriküller, B pulmoner arter, C VCI/RA) ek bulgu.', 'TR velocity plus additional signs from at least two categories (A ventricles, B pulmonary artery, C IVC/RA).'),
  kw: 'pulmoner hipertansiyon olasılık eko ty hızı esc pulmonary hypertension probability echo tr velocity',
  r: ['humbert22'],
  f: [N('trv', L('TY pik hızı', 'TR peak velocity'), 'm/s', { v: 3.1 }), Hd(L('A · Ventriküller', 'A · Ventricles')), C('a1', L('RV/LV bazal çap veya alan oranı >1,0', 'RV/LV basal diameter or area ratio >1.0'), { v: true }), C('a2', L('Septal düzleşme (LVEI >1,1 sistol ve/veya diyastol)', 'Septal flattening (LVEI >1.1 in systole and/or diastole)')), C('a3', L('TAPSE/sPAB <0,55 mm/mmHg', 'TAPSE/sPAP <0.55 mm/mmHg')),
    Hd(L('B · Pulmoner arter', 'B · Pulmonary artery')), C('b1', L('RVOT AcT <105 ms ve/veya midsistolik çentik', 'RVOT AcT <105 ms and/or mid-systolic notching'), { v: true }), C('b2', L('Erken diyastolik PY hızı >2,2 m/s', 'Early diastolic PR velocity >2.2 m/s')), C('b3', L('PA çapı > aort kökü veya >25 mm', 'PA diameter > aortic root or >25 mm')),
    Hd(L('C · VCI ve sağ atriyum', 'C · IVC and right atrium')), C('c1', L('VCI >21 mm ve azalmış inspiratuvar kollaps', 'IVC >21 mm with decreased inspiratory collapse')), C('c2', L('RA alanı (sistol sonu) >18 cm²', 'RA area (end-systole) >18 cm²'))],
  run(v) {
    const cats = [v.a1 || v.a2 || v.a3, v.b1 || v.b2 || v.b3, v.c1 || v.c2].filter(Boolean).length;
    const p = K.phProb(v.trv, cats);
    return { out: [T(L('PH olasılığı', 'PH probability'), p.c, GR(L('Ek bulgulu kategori: ', 'Categories with signs: ') + cats, p.f))], notes: [L('Ek bulgu, en az iki farklı kategoriden işaret varsa geçerli sayılır. Eşikler erişkin verisine dayanır.', 'Additional signs count only when present in at least two different categories. Thresholds are based on adult data.')] };
  }
});

/* ---------- Hacim ve akım ---------- */
def({
  id: 'lvvol', g: 'hacim', t: L('LV hacimleri: alan–uzunluk', 'LV volumes: area–length'),
  d: L('Tek düzlem: 0,85·A²/L. "Bullet": 5/6·A(kısa eksen)·L (PHN LVEDV yöntemi).', 'Single plane: 0.85·A²/L. "Bullet": 5/6·A(short axis)·L (PHN LVEDV method).'),
  kw: 'lv hacim alan uzunluk bullet edv esv sv volume area length',
  r: ['lang15', 'lopez10', 'lopez17'],
  f: [S('m', L('Yöntem', 'Method'), [['al', L('Tek düzlem alan–uzunluk', 'Single-plane area–length')], ['bl', 'Bullet (5/6·A·L)']]), N('eda', L('Diyastol sonu alan', 'End-diastolic area'), 'cm²', { v: 32 }), N('edl', L('Diyastol sonu uzunluk', 'End-diastolic length'), 'cm', { v: 8.6 }), N('esa', L('Sistol sonu alan', 'End-systolic area'), 'cm²', { v: 18 }), N('esl', L('Sistol sonu uzunluk', 'End-systolic length'), 'cm', { v: 7.2 }), N('bsa', VYA, 'm²', { p: 'bsa' })],
  run(v, D) {
    const f = v.m === 'bl' ? K.alBullet : K.alSingle;
    const edv = K.all(v.eda, v.edl) && v.edl > 0 ? f(v.eda, v.edl) : null, esv = K.all(v.esa, v.esl) && v.esl > 0 ? f(v.esa, v.esl) : null;
    if (!isN(edv)) return {};
    const out = [R('EDV', edv, 'mL', 0), R('ESV', esv, 'mL', 0), R(L('Atım hacmi', 'Stroke volume'), isN(esv) ? edv - esv : null, 'mL', 0), R('EF', isN(esv) ? (edv - esv) / edv * 100 : null, '%', 0), R('EDVi', isN(v.bsa) ? edv / v.bsa : null, 'mL/m²', 0)];
    if (v.m === 'bl' && isN(D.bsaH) && isN(D.age) && D.age < 19) { const z = K.phnZ('LVEDV', edv, D.bsaH); out.push(R('EDV z (PHN)', z, '', 1, zG(z))); }
    return { out };
  }
});

def({
  id: 'qpqseko', g: ['hacim', 'konjenital'], t: L('Qp/Qs (Doppler eko)', 'Qp/Qs (Doppler echo)'),
  d: L('Qp/Qs = (RVOT çap² × RVOT VTI) / (LVOT çap² × LVOT VTI). ASD/VSD\'de RVOT = Qp; PDA\'da LVOT = Qp.', 'Qp/Qs = (RVOT diameter² × RVOT VTI) / (LVOT diameter² × LVOT VTI). In ASD/VSD the RVOT is Qp; in PDA the LVOT is Qp.'),
  kw: 'qp qs eko şant doppler asd vsd pda echo shunt',
  r: ['lopez10'],
  f: [S('les', L('Lezyon', 'Lesion'), [['pre', L('ASD / VSD (pretrikuspit veya ventriküler)', 'ASD / VSD (pre-tricuspid or ventricular)')], ['pda', L('PDA (posttrikuspit büyük arter)', 'PDA (post-tricuspid great artery)')]]), N('rd', L('RVOT çapı', 'RVOT diameter'), 'mm', { v: 26 }), N('rv', 'RVOT VTI', 'cm', { v: 22 }), N('ld', L('LVOT çapı', 'LVOT diameter'), 'mm', { v: 20 }), N('lv', 'LVOT VTI', 'cm', { v: 19 })],
  run(v) {
    if (!K.all(v.rd, v.rv, v.ld, v.lv)) return {};
    const r = K.csa(v.rd) * v.rv, l = K.csa(v.ld) * v.lv, q = v.les === 'pda' ? l / r : r / l;
    return { out: [R('Qp/Qs', q, '', 2, q >= 1.5 ? GR(L('Anlamlı (≥1,5)', 'Significant (≥1.5)'), 'hi') : GR(L('<1,5', '<1.5'), 'ok')), R(L('RVOT atım hacmi', 'RVOT stroke volume'), r, 'mL', 0), R(L('LVOT atım hacmi', 'LVOT stroke volume'), l, 'mL', 0)], notes: [L('Çap ölçüm hatası karesel etkilenir; birkaç vurunun ortalamasını kullanın.', 'Diameter errors are squared; average several beats.')] };
  }
});

/* ---------- Temel ---------- */
def({
  id: 'bsa', g: 'temel', t: L('Vücut yüzey alanı ve BMI', 'Body surface area and BMI'),
  d: L('Haycock (PHN ve Boston z-skorlarında), Mosteller ve DuBois.', 'Haycock (used for PHN and Boston z-scores), Mosteller and DuBois.'),
  kw: 'vya bsa vücut yüzey alanı bmi haycock mosteller dubois body surface area',
  r: ['haycock78', 'mosteller87', 'dubois16'],
  f: [N('h', L('Boy', 'Height'), 'cm', { p: 'h' }), N('w', L('Kilo', 'Weight'), 'kg', { p: 'w' })],
  run(v) {
    if (!K.all(v.h, v.w)) return {};
    return { out: [R(VYAH, K.bsa.haycock(v.w, v.h), 'm²', 3), R(L('VYA (Mosteller)', 'BSA (Mosteller)'), K.bsa.mosteller(v.w, v.h), 'm²', 3), R(L('VYA (DuBois)', 'BSA (DuBois)'), K.bsa.dubois(v.w, v.h), 'm²', 3), R('BMI', K.bmi(v.w, v.h), 'kg/m²', 1)], notes: [L('Çocukta BMI yaşa ve cinsiyete göre persentil ile yorumlanır.', 'In children BMI is interpreted as an age- and sex-specific percentile.')] };
  }
});

def({
  id: 'csa', g: 'temel', t: L('Kesit alanı', 'Cross-sectional area'),
  d: L('CSA = π·(çap/2)².', 'CSA = π·(diameter/2)².'),
  kw: 'kesit alanı csa çap alan cross-sectional area diameter',
  r: [],
  f: [N('d', L('Çap', 'Diameter'), 'mm', { v: 20 })],
  run(v) { return isN(v.d) ? { out: [R(L('Kesit alanı', 'Cross-sectional area'), K.csa(v.d), 'cm²', 2), R(L('Kesit alanı', 'Cross-sectional area'), K.csaMM(v.d), 'mm²', 0)] } : {}; }
});

def({
  id: 'bern', g: 'temel', t: L('Bernoulli denklemi', 'Bernoulli equation'),
  d: L('Basitleştirilmiş ΔP = 4V²; proksimal hız >1,5 m/s ise değiştirilmiş ΔP = 4(V₂² − V₁²).', 'Simplified ΔP = 4V²; if the proximal velocity is >1.5 m/s use the modified ΔP = 4(V₂² − V₁²).'),
  kw: 'bernoulli gradyan basınç hız gradient pressure velocity',
  r: ['baum09'],
  f: [N('v2', L('Distal (pik) hız V₂', 'Distal (peak) velocity V₂'), 'm/s', { v: 3.5 }), N('v1', L('Proksimal hız V₁', 'Proximal velocity V₁'), 'm/s', { v: 1.6 })],
  run(v) {
    if (!isN(v.v2)) return {};
    const out = [R('ΔP (4V²)', K.bern(v.v2), 'mmHg', 0)];
    if (isN(v.v1)) out.push(R('ΔP (4[V₂² − V₁²])', K.bernMod(v.v2, v.v1), 'mmHg', 0, v.v1 > 1.5 ? GR(L('V₁ >1,5: bunu kullanın', 'V₁ >1.5: use this'), 'mid') : null));
    return { out };
  }
});

def({
  id: 'o2', g: ['temel', 'kateter'], t: L('Oksijen içeriği', 'Oxygen content'),
  d: L('O2 içeriği = 1,36 × Hb × Sat + 0,0031 × PO2 (mL/dL).', 'O2 content = 1.36 × Hb × Sat + 0.0031 × PO2 (mL/dL).'),
  kw: 'oksijen içeriği cao2 hb satürasyon po2 oxygen content saturation',
  r: ['lafarge70'],
  f: [N('hb', 'Hb', 'g/dL', { p: 'hb' }), N('sat', L('Satürasyon', 'Saturation'), '%', { v: 97 }), N('po2', 'PO2', 'mmHg', { v: 95 })],
  run(v) { return K.all(v.hb, v.sat) ? { out: [R(L('O2 içeriği', 'O2 content'), K.o2ct(v.hb, v.sat, v.po2), 'mL/dL', 2), R(L('Bağlı (Hb)', 'Bound (Hb)'), K.o2ct(v.hb, v.sat), 'mL/dL', 2), R(L('Çözünmüş', 'Dissolved'), isN(v.po2) ? 0.0031 * v.po2 : null, 'mL/dL', 2)] } : {}; }
});

def({
  id: 'egfr', g: 'temel', t: 'eGFR',
  d: L('Yatak başı Schwartz (çocuk): 0,413 × boy / kreatinin. CKD-EPI 2021 (erişkin, ırktan bağımsız).', 'Bedside Schwartz (child): 0.413 × height / creatinine. CKD-EPI 2021 (adult, race-free).'),
  kw: 'egfr schwartz ckd-epi böbrek kreatinin kidney creatinine',
  r: ['schwartz09', 'inker21'],
  f: [N('cr', L('Kreatinin', 'Creatinine'), 'mg/dL', { p: 'cr' }), N('h', L('Boy', 'Height'), 'cm', { p: 'h' }), N('age', L('Yaş', 'Age'), U.yr, { p: 'age' })],
  run(v, D) {
    if (!isN(v.cr) || v.cr <= 0) return {};
    const u = L('mL/dk/1,73 m²', 'mL/min/1.73 m²');
    return { out: [R(L('Schwartz (çocuk)', 'Schwartz (child)'), isN(v.h) ? K.schwartz(v.h, v.cr) : null, u, 0), R(L('CKD-EPI 2021 (≥18 yaş)', 'CKD-EPI 2021 (≥18 y)'), isN(v.age) ? K.ckdepi21(v.cr, v.age, D.sex) : null, u, 0)] };
  }
});
