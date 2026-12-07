/* defs3.js — Biventriküler onarım adaylığı, ark hipoplazisi, konotrunkal onarım seçimi, STAT 2020, PFO (iki dilli) */
const NEO = L('Yenidoğan örneği; hasta panelinden bağımsız', 'Neonatal example; independent of the patient panel');
const VERD = {
  bvr: GR(L('Biventriküler onarım lehine', 'Favours biventricular repair'), 'ok'),
  gray: GR(L('Gri bölge: bireysel karar, aşamalı yaklaşım', 'Grey zone: individual decision, staged approach'), 'mid'),
  uvr: GR(L('Univentriküler yol lehine', 'Favours univentricular route'), 'hi')
};
const VTXT = { bvr: L('İki ventrikül', 'Two ventricles'), gray: L('Gri bölge', 'Grey zone'), uvr: L('Tek ventrikül', 'Single ventricle') };

/* Lehte (+) ve aleyhte (−) ölçüt listesi */
function decHTML(list, title) {
  if (!list || !list.length) return '';
  return (title ? `<p class="sub">${title}</p>` : '') + '<div class="fd dec">' + list.map(r => {
    const neg = !!r.neg, inf = !!r.info;
    const st = r.applies === false ? `<span class="st na">${L('Değerlendirilmedi', 'Not assessed')}</span>`
      : neg ? (r.met ? `<span class="st ok-hi">${L('Var', 'Present')}</span>` : `<span class="st na">${L('Yok', 'Absent')}</span>`)
        : inf ? (r.met ? `<span class="st ok-ok">${L('Var', 'Present')}</span>` : `<span class="st na">${L('Yok', 'Absent')}</span>`)
          : (r.met ? `<span class="st ok-ok">${L('Karşılandı', 'Met')}</span>` : `<span class="st no">${L('Karşılanmadı', 'Not met')}</span>`);
    return `<div class="fr${r.met ? ' met' : ''}"><span class="cl ${neg ? 'c-hi' : inf ? '' : 'c-ok'}">${neg ? '−' : inf ? 'i' : '+'}</span><span class="ft">${r.t}<small> · ${r.src}</small></span>${st}</div>`;
  }).join('') + '</div>';
}

def({
  id: 'avsdu', g: 'biv', wide: true,
  t: L('Unbalanced AVSD: biventriküler mi univentriküler mi?', 'Unbalanced AVSD: biventricular or univentricular?'),
  d: L('AV kapak indeksi (AVVI), sol/sağ kapak oranı, LV giriş akımı indeksi (LVII), indekslenmiş VSD, RV/LV giriş açısı ve küçük ventrikül hacmi; CHSS çalışmaları.', 'AV valve index (AVVI), left/right valve ratio, LV inflow index (LVII), indexed VSD, RV/LV inflow angle and small-ventricle volume; CHSS studies.'),
  kw: 'avsd dengesiz unbalanced avvi lvii inflow angle giriş açısı ortak atriyoventriküler kanal tek ventrikül biventriküler common atrioventricular canal single ventricle',
  r: ['jegath10', 'cohen96', 'szwast11', 'cohen13', 'lugones17', 'nathan17', 'meza19'],
  f: [
    Hd(L('AV kapak (subkostal sol ön oblik görüntü)', 'AV valve (subcostal left anterior oblique view)')),
    N('la', L('LV üzerindeki ortak AV kapak alanı', 'Common AV valve area over the LV'), 'cm²', { v: 1.1 }),
    N('ra', L('RV üzerindeki ortak AV kapak alanı', 'Common AV valve area over the RV'), 'cm²', { v: 2.1 }),
    N('avvi', L('AVVI (alanlar yoksa doğrudan)', 'AVVI (directly, if no areas)'), '', { hn: L('Sol alan / toplam alan', 'Left area / total area') }),
    Hd(L('Giriş akımı ve VSD', 'Inflow and VSD')),
    N('lvii0', L('LV\'ye giren ikincil renkli akım genişliği', 'Secondary colour inflow width into the LV'), 'mm', { v: 6 }),
    N('lvAnn', L('Sol AV kapak anulus çapı', 'Left AV valve annulus diameter'), 'mm', { v: 9 }),
    N('angle', L('RV/LV giriş açısı', 'RV/LV inflow angle'), '°', { v: 82, hn: L('RV tabanı ile LV serbest duvarı arası, apeks septum tepesi', 'Between RV base and LV free wall, apex at the septal crest') }),
    N('vsd', L('VSD (ventriküler bileşen) çapı', 'VSD (ventricular component) size'), 'mm', { v: 6 }),
    N('avvd', L('Ortak AV kapak çapı', 'Common AV valve diameter'), 'mm', { v: 18 }),
    C('bigVSD', L('Geniş, restriktif olmayan VSD', 'Large, non-restrictive VSD'), { v: true }),
    Hd(L('Küçük ventrikül hacmi', 'Small-ventricle volume')),
    N('lvedvi', L('LVEDV indeksi', 'LVEDV index'), 'mL/m²', { v: 26 }),
    N('rvedvi', L('RVEDV indeksi (sol baskınsa)', 'RVEDV index (if left dominant)'), 'mL/m²')
  ],
  run(v) {
    const o = K.avsd(v);
    if (!isN(o.avvi) && !isN(o.lvii) && !isN(o.ivsd)) return { empty: L('AV kapak alanlarını ya da AVVI\'yi girin.', 'Enter the AV valve areas or the AVVI.') };
    const domT = o.dom === 'R' ? L('Sağ baskın', 'Right dominant') : o.dom === 'L' ? L('Sol baskın', 'Left dominant') : L('Dengeli', 'Balanced');
    const zoneT = { uvr: L('<0,19: univentriküler bölge', '<0.19: univentricular zone'), gray: L('0,19–0,39: gri bölge', '0.19–0.39: grey zone'), bal: L('0,4–0,6: dengeli', '0.4–0.6: balanced'), lgray: L('0,6–0,8: sol baskın', '0.6–0.8: left dominant'), lsev: L('>0,8: belirgin sol baskın', '>0.8: marked left dominance') }[o.zone];
    const out = [T(L('Değerlendirme', 'Assessment'), o.verdict ? VTXT[o.verdict] : '—', o.verdict ? VERD[o.verdict] : null)];
    if (isN(o.avvi)) out.push(R('AVVI', o.avvi, '', 2, GR(domT + ' · ' + zoneT, o.zone === 'bal' ? 'ok' : o.zone === 'uvr' || o.zone === 'lsev' ? 'hi' : 'mid')));
    if (isN(o.ratio)) out.push(R(L('Sol/sağ AV kapak oranı (Cohen)', 'Left/right AV valve ratio (Cohen)'), o.ratio, '', 2, o.ratio < 0.67 ? GR('<0,67', 'mid') : null));
    if (isN(o.lvii)) out.push(R('LVII', o.lvii, '', 2, o.lvii < 0.5 ? GR('<0,5', 'hi') : GR('≥0,5', 'ok')));
    if (isN(o.ivsd)) out.push(R(L('İndekslenmiş VSD', 'Indexed VSD'), o.ivsd, '', 2, GR([L('<0,2: biventriküler önerilebilir', '<0.2: biventricular recommended'), L('0,2–0,35: muhtemelen biventriküler', '0.2–0.35: probably biventricular'), L('0,35–0,5: diğer stratejiler', '0.35–0.5: other strategies'), L('>0,5: univentriküler makul', '>0.5: univentricular reasonable')][o.iz - 1], ['ok', 'ok', 'mid', 'hi'][o.iz - 1])));
    if (isN(v.angle)) out.push(R(L('RV/LV giriş açısı', 'RV/LV inflow angle'), v.angle, '°', 0, GR(L('CHSS kohort ortalaması 90 ± 16°', 'CHSS cohort mean 90 ± 16°'), '')));
    if (isN(o.vi)) out.push(R(o.dom === 'L' ? L('Küçük RV hacim indeksi', 'Small RV volume index') : L('Küçük LV hacim indeksi', 'Small LV volume index'), o.vi, 'mL/m²', 0, o.vi > 30 ? GR(L('Hafif hipoplazi', 'Mild hypoplasia'), 'ok') : o.vi >= 15 ? GR(L('Orta hipoplazi', 'Moderate hypoplasia'), 'mid') : GR(L('Ağır hipoplazi', 'Severe hypoplasia'), 'hi')));
    const copy = o.R.filter(r => r.met).map(r => (r.neg ? '− ' : '+ ') + r.src + ': ' + r.t);
    return {
      out, below: decHTML(o.R, L('Lehte (+) ve aleyhte (−) ölçütler', 'Favourable (+) and unfavourable (−) criteria')), copy,
      notes: [L('Bu ölçütler birbiriyle zayıf ilişkilidir (Meza 2019, CHSS); tek bir indeksle karar verilmemeli.', 'These indices correlate weakly with each other (Meza 2019, CHSS); no single index should decide.'),
        L('Daha geniş RV/LV giriş açısı biventriküler onarım lehinedir (Cohen 2013); doğrulanmış kesme değeri yoktur.', 'A wider RV/LV inflow angle favours biventricular repair (Cohen 2013); no validated cut-off exists.'),
        L('İndekslenmiş VSD eşikleri orta derece unbalanced AVSD olgularında (AVVI 0,2–0,39) önerilmiştir (Lugones 2017).', 'Indexed VSD thresholds were proposed for moderate unbalance (AVVI 0.2–0.39) (Lugones 2017).'),
        L('Sol AV kapak darlığı/yetersizliği, LVOT darlığı, ark hipoplazisi ve küçük ventrikülün apeksi oluşturup oluşturmadığı kararı değiştirir.', 'Left AV valve stenosis/regurgitation, LVOT obstruction, arch hypoplasia and whether the small ventricle forms the apex all change the decision.')]
    };
  }
});

def({
  id: 'blv', g: 'biv', wide: true,
  t: L('Borderline sol ventrikül: kritik aort darlığı ve hipoplastik sol kalp kompleksi', 'Borderline left ventricle: critical aortic stenosis and hypoplastic left heart complex'),
  d: L('Rhodes skoru (1991), Colan diskriminant denklemi (2006) ve MV/TV oranı ile aort anulus z-skoru; yenidoğanda biventriküler onarım uygunluğu.', 'Rhodes score (1991), Colan discriminant equation (2006) and MV/TV ratio with aortic annulus z-score; suitability for biventricular repair in neonates.'),
  kw: 'borderline lv sol ventrikül kritik aort darlığı rhodes colan chss endokardiyal fibroelastozis efe norwood hlhc hipoplastik sol kalp critical aortic stenosis hypoplastic left heart',
  r: ['rhodes91', 'colan06', 'lofland01', 'ma19', 'lopez17'],
  f: [
    N('bsa', VYAH, 'm²', { v: 0.21, hn: NEO }),
    Hd(L('Sol kalp yapıları', 'Left heart structures')),
    N('root', L('Aort kökü (sinüs) çapı', 'Aortic root (sinus) diameter'), 'mm', { v: 10 }),
    N('ann', L('Aort anulusu', 'Aortic annulus'), 'mm', { v: 6, hn: L('PHN z-skoru buradan hesaplanır', 'PHN z-score is calculated from this') }),
    N('annZ', L('Aort anulus z-skoru (elle)', 'Aortic annulus z-score (manual)'), '', { hn: L('Boşsa PHN', 'Blank: PHN') }),
    N('lvL', L('LV uzun eksen uzunluğu', 'LV long-axis length'), 'mm', { v: 29 }),
    N('hL', L('Kalp uzun eksen uzunluğu', 'Heart long-axis length'), 'mm', { v: 34 }),
    N('mv1', L('Mitral anulus (lateral, 4 boşluk)', 'Mitral annulus (lateral, 4-chamber)'), 'mm', { v: 10 }),
    N('mv2', L('Mitral anulus (ön-arka, uzun eksen)', 'Mitral annulus (AP, long axis)'), 'mm', { v: 9 }),
    N('mva', L('Mitral kapak alanı (elle)', 'Mitral valve area (manual)'), 'cm²', { hn: L('Boşsa iki çaptan elips', 'Blank: ellipse from the two diameters') }),
    S('efe', L('Endokardiyal fibroelastozis', 'Endocardial fibroelastosis'), [['0', L('Yok', 'None')], ['1', L('Hafif (1)', 'Mild (1)')], ['2', L('Orta (2)', 'Moderate (2)')], ['3', L('Ağır (3)', 'Severe (3)')]]),
    N('tv', L('Triküspit anulus (MV/TV oranı için)', 'Tricuspid annulus (for MV/TV ratio)'), 'mm', { v: 12 })
  ],
  run(v) {
    if (!isN(v.bsa) || v.bsa <= 0) return {};
    const lar = K.all(v.lvL, v.hL) && v.hL > 0 ? v.lvL / v.hL : null;
    const mva = isN(v.mva) ? v.mva : (K.all(v.mv1, v.mv2) ? K.ellipseArea(v.mv1, v.mv2) : null);
    const annZ = isN(v.annZ) ? v.annZ : (isN(v.ann) ? K.phnZ('ANN', v.ann, v.bsa) : null);
    const mvZ = isN(v.mv1) ? K.phnZ('MVLAT', v.mv1, v.bsa) : null;
    const rh = K.all(v.root, lar, mva) ? K.rhodes(v.bsa, v.root / 10, lar, mva) : null;
    const co = K.all(annZ, lar) ? K.colan06(v.bsa, annZ, lar, +v.efe >= 2) : null;
    const mvtv = K.all(v.mv1, v.tv) && v.tv > 0 ? v.mv1 / v.tv : null;
    const votes = [rh != null ? rh >= -0.35 : null, co != null ? co >= -0.65 : null].filter(x => x !== null);
    if (!votes.length) return { empty: L('Kök, LV/kalp uzunlukları ve mitral ölçümlerini girin.', 'Enter root, LV/heart lengths and mitral measurements.') };
    const fail = isN(mvtv) && isN(annZ) && mvtv <= 0.66 && annZ <= -3;
    const verdict = fail ? 'uvr' : votes.every(Boolean) ? 'bvr' : votes.every(x => !x) ? 'uvr' : 'gray';
    const out = [T(L('Değerlendirme', 'Assessment'), VTXT[verdict], VERD[verdict]),
      R(L('Rhodes skoru', 'Rhodes score'), rh, '', 2, isN(rh) ? (rh >= -0.35 ? GR(L('≥ −0,35: biventriküler', '≥ −0.35: biventricular'), 'ok') : GR(L('< −0,35: biventriküler sonrası ölüm öngörülür', '< −0.35: death after biventricular repair predicted'), 'hi')) : null),
      R(L('Colan 2006 diskriminant', 'Colan 2006 discriminant'), co, '', 2, isN(co) ? (co >= -0.65 ? GR(L('≥ −0,65: biventriküler', '≥ −0.65: biventricular'), 'ok') : GR(L('< −0,65: tek ventrikül', '< −0.65: single ventricle'), 'hi')) : null),
      R(L('LV/kalp uzun eksen oranı', 'LV/heart long-axis ratio'), lar, '', 2),
      R(L('Mitral kapak alanı', 'Mitral valve area'), mva, 'cm²', 2), R(L('MVA indeksi', 'MVA index'), isN(mva) ? mva / v.bsa : null, 'cm²/m²', 2),
      R(L('Aort anulus z', 'Aortic annulus z'), annZ, '', 1, zG(annZ)), R(L('Mitral anulus z (PHN)', 'Mitral annulus z (PHN)'), mvZ, '', 1, zG(mvZ)),
      R(L('MV/TV oranı', 'MV/TV ratio'), mvtv, '', 2, fail ? GR(L('≤0,66 ve anulus z ≤ −3', '≤0.66 with annulus z ≤ −3'), 'hi') : null)];
    const warn = [];
    if (isN(mvZ) && mvZ <= -2) warn.push(L('Colan 2006 denklemi mitral kapak z-skoru > −2 olan yenidoğanlarda doğrulanmıştır.', 'The Colan 2006 equation was validated in neonates with a mitral valve z-score > −2.'));
    if (v.bsa > 0.4) warn.push(L('Bu denklemler yenidoğan kritik aort darlığından türetilmiştir.', 'These equations were derived in neonatal critical aortic stenosis.'));
    return {
      out, warn,
      notes: [L('Rhodes: 14,0·VYA + 0,943·(kök/VYA, cm/m²) + 4,78·(LV/kalp uzun eksen) + 0,157·(MVA/VYA, cm²/m²) − 12,03.', 'Rhodes: 14.0·BSA + 0.943·(root/BSA, cm/m²) + 4.78·(LV/heart long axis) + 0.157·(MVA/BSA, cm²/m²) − 12.03.'),
        L('Colan 2006: 10,98·VYA + 0,56·(anulus z) + 5,89·(LV/kalp uzun eksen) − 0,79·(EFE derece 2–3) − 6,78. Özgün z-skorları Boston verisidir; PHN z-skoru farklı olabilir.', 'Colan 2006: 10.98·BSA + 0.56·(annulus z) + 5.89·(LV/heart long axis) − 0.79·(EFE grade 2–3) − 6.78. Original z-scores were Boston-based; PHN z-scores may differ.'),
        L('CHSS 2001 denklemi (yaş, sinüs düzeyinde aort kapak z, EFE derecesi, çıkan aorta, ≥ orta TY, LV uzunluk z) özgün makaledeki katsayılarla hesaplanmalıdır.', 'The CHSS 2001 equation (age, aortic valve z at the sinuses, EFE grade, ascending aorta, ≥ moderate TR, LV length z) should be calculated with the coefficients in the original paper.'),
        L('MV/TV ≤0,66 ile anulus z ≤ −3 birlikteliği biventriküler başarısızlığı %71 duyarlılık ve %94 özgüllükle öngörmüştür (Ma 2019 derlemesi).', 'MV/TV ≤0.66 together with annulus z ≤ −3 predicted biventricular failure with 71% sensitivity and 94% specificity (Ma 2019 review).')]
    };
  }
});

def({
  id: 'rvb', g: 'biv',
  t: L('Borderline sağ ventrikül: PA/İVS ve kritik pulmoner darlık', 'Borderline right ventricle: PA/IVS and critical pulmonary stenosis'),
  d: L('TV/MV oranı, triküspit z-skoru, RV alan indeksi, RV morfolojisi ve koroner dolaşım; RV dekompresyonu sonrası iki ventrikül olasılığı.', 'TV/MV ratio, tricuspid z-score, RV area index, RV morphology and coronary circulation; likelihood of two ventricles after RV decompression.'),
  kw: 'pa ivs pulmoner atrezi intakt septum borderline rv triküspit z tv/mv rvdcc sinüzoid radyofrekans perforasyon pulmonary atresia intact septum tricuspid sinusoids',
  r: ['minich00', 'salvin06', 'maskatia18', 'cleuziou10', 'ma19', 'lopez17'],
  f: [
    N('bsa', VYAH, 'm²', { v: 0.21, hn: NEO }),
    N('tv', L('Triküspit anulus (lateral, 4 boşluk)', 'Tricuspid annulus (lateral, 4-chamber)'), 'mm', { v: 9 }),
    N('mv', L('Mitral anulus', 'Mitral annulus'), 'mm', { v: 12 }),
    N('tvzm', L('TV z-skoru (elle)', 'TV z-score (manual)'), '', { hn: L('Boşsa PHN', 'Blank: PHN') }),
    N('rva', L('RV diyastol sonu alanı', 'RV end-diastolic area'), 'cm²', { v: 1.5 }),
    S('morph', L('RV morfolojisi', 'RV morphology'), [['tri', L('Tripartit', 'Tripartite')], ['bi', L('Bipartit', 'Bipartite')], ['uni', L('Monopartit', 'Monopartite')]]),
    C('rvdcc', L('RV bağımlı koroner dolaşım (RVDCC)', 'RV-dependent coronary circulation (RVDCC)')),
    C('fist', L('Koroner fistül / sinüzoid', 'Coronary fistulae / sinusoids')),
    C('tr', L('≥ orta triküspit yetersizliği', '≥ moderate tricuspid regurgitation'), { v: true })
  ],
  run(v) {
    const tvz = isN(v.tvzm) ? v.tvzm : (K.all(v.tv, v.bsa) ? K.phnZ('TVLAT', v.tv, v.bsa) : null);
    const rvai = K.all(v.rva, v.bsa) && v.bsa > 0 ? v.rva / v.bsa : null;
    const o = K.rvb({ tv: v.tv, mv: v.mv, tvz, rva: rvai, morph: v.morph, rvdcc: v.rvdcc, fist: v.fist, tr: v.tr });
    const out = [T(L('Değerlendirme', 'Assessment'), VTXT[o.verdict], VERD[o.verdict]),
      R('TV/MV', o.tvmv, '', 2, isN(o.tvmv) ? (o.tvmv > 0.5 ? GR('>0,5', 'ok') : GR('≤0,5', 'hi')) : null),
      R(L('TV z-skoru', 'TV z-score'), tvz, '', 1, isN(tvz) ? (tvz > -3 ? GR('> −3', 'ok') : GR('≤ −3', 'hi')) : null),
      R(L('RV alan indeksi', 'RV area index'), rvai, 'cm²/m²', 1, isN(rvai) ? (rvai >= 6 ? GR('≥6', 'ok') : GR('<6', 'mid')) : null),
      R(L('Karşılanan ölçüt', 'Criteria met'), o.n + ' / ' + o.of, '', 0)];
    return {
      out, below: decHTML(o.R), warn: v.rvdcc ? [L('RV bağımlı koroner dolaşımda RV dekompresyonu koroner iskemiye yol açabilir.', 'In RV-dependent coronary circulation, RV decompression can cause coronary ischaemia.')] : [],
      notes: [L('Biventriküler onarım koşulları: RVDCC yok, TV z > −3 ve TV/MV >0,5 (Ma 2019 derlemesi). TV/MV >0,5, TV z > −3\'ten daha iyi gösterge bulunmuştur (Minich 2000).', 'Conditions for biventricular repair: no RVDCC, TV z > −3 and TV/MV >0.5 (Ma 2019 review). TV/MV >0.5 performed better than TV z > −3 (Minich 2000).'),
        L('Takipte RV alanı ≥8 cm²/m² olan tüm hastalar iki ventrikül dolaşımına ulaşmıştır (Maskatia 2018).', 'All patients with RV area ≥8 cm²/m² at follow-up reached a two-ventricle circulation (Maskatia 2018).'),
        L('Yetersiz RV büyümesinde 1,5 ventrikül onarımı (Glenn eklenmesi) seçenektir.', 'With inadequate RV growth, a 1.5-ventricle repair (adding a Glenn) is an option.')]
    };
  }
});

def({
  id: 'arch', g: ['biv', 'aort', 'girisim'],
  t: L('Aortik ark hipoplazisi', 'Aortic arch hypoplasia'),
  d: L('Moulaert oranları (çıkan aortaya göre), ağırlık + 1 mm kuralı ve PHN z-skorları; segment bazında hipoplazi.', 'Moulaert ratios (relative to the ascending aorta), the weight + 1 mm rule and PHN z-scores; hypoplasia by segment.'),
  kw: 'ark hipoplazisi transvers ark istmus koarktasyon moulaert ağırlık+1 karl arch hypoplasia transverse isthmus coarctation',
  r: ['moulaert76', 'karl92', 'lopez17', 'ma19'],
  f: [
    N('w', L('Kilo', 'Weight'), 'kg', { v: 3.2, hn: NEO }), N('bsa', VYAH, 'm²', { v: 0.21 }),
    N('asc', L('Çıkan aorta', 'Ascending aorta'), 'mm', { v: 8 }), N('prox', L('Proksimal transvers ark', 'Proximal transverse arch'), 'mm', { v: 4.4 }),
    N('dist', L('Distal transvers ark', 'Distal transverse arch'), 'mm', { v: 3.6 }), N('isth', L('İstmus', 'Isthmus'), 'mm', { v: 3.0 })
  ],
  run(v) {
    const a = K.arch(v);
    if (!a.R.length) return {};
    const out = [T(L('Hipoplazi ölçütü', 'Hypoplasia criteria'), a.n ? a.n + ' / ' + a.R.length + L(' karşılandı', ' met') : L('Karşılanmadı', 'None met'), a.n ? GR(L('Ark hipoplazisi', 'Arch hypoplasia'), 'hi') : GR(L('Normal ark', 'Normal arch'), 'ok')),
      R(L('Proksimal ark / çıkan aorta', 'Proximal arch / ascending'), isN(a.rp) ? a.rp * 100 : null, '%', 0, isN(a.rp) && a.rp < 0.6 ? GR('<60%', 'hi') : null),
      R(L('Distal ark / çıkan aorta', 'Distal arch / ascending'), isN(a.rd) ? a.rd * 100 : null, '%', 0, isN(a.rd) && a.rd < 0.5 ? GR('<50%', 'hi') : null),
      R(L('İstmus / çıkan aorta', 'Isthmus / ascending'), isN(a.ri) ? a.ri * 100 : null, '%', 0, isN(a.ri) && a.ri < 0.4 ? GR('<40%', 'hi') : null),
      R(L('Ağırlık + 1 sınırı', 'Weight + 1 limit'), a.wlim, 'mm', 1)];
    if (isN(v.bsa)) [['AAO', v.asc], ['ARCHPROX', v.prox], ['ARCHDIST', v.dist], ['ISTH', v.isth]].forEach(p => { if (isN(p[1])) { const z = K.phnZ(p[0], p[1], v.bsa); out.push(R(K.PHN[p[0]].l + ' z (PHN)', z, '', 1, zG(z))); } });
    return { out, below: decHTML(a.R.map(r => Object.assign({}, r, { neg: true }))), notes: [L('Hipoplazinin derecesi ve yaygınlığı, ark onarımının torakotomi ya da sternotomi ile yapılmasını ve biventriküler onarım planını etkiler; eşikler merkezlere göre değişir.', 'The degree and extent of hypoplasia influence whether the arch is repaired via thoracotomy or sternotomy and the biventricular plan; thresholds vary between centres.'), L('Ark hipoplazisinde Rhodes ve CHSS denklemleri uygun olmayabilir; LV boyutu, aort ve mitral anulus birlikte değerlendirilmelidir (Ma 2019).', 'In arch hypoplasia the Rhodes and CHSS equations may not apply; LV size and the aortic and mitral annuli should be assessed together (Ma 2019).')] };
  }
});

/* ---------- Konotrunkal onarım seçimi ve STAT 2020 ---------- */
const STAT = [
  ['ras', 'Rastelli', 0.9, 3], ['rev', 'REV', 1.1, 3], ['nik', L('Aort kök translokasyonu (Nikaidoh dahil)', 'Aortic root translocation (incl. Nikaidoh)'), 2.4, 4],
  ['aso', L('Arteriyel switch (ASO)', 'Arterial switch (ASO)'), 0.8, 3], ['asov', 'ASO + VSD', 1.4, 4], ['asoa', L('ASO + ark onarımı', 'ASO + arch repair'), 1.4, 4], ['asova', L('ASO + VSD + ark onarımı', 'ASO + VSD + arch repair'), 2.4, 4],
  ['ivt', L('DORV, intraventriküler tünel', 'DORV, intraventricular tunnel'), 1.4, 4], ['dsw', L('ccTGA: atriyal switch + ASO (double switch)', 'ccTGA: atrial switch + ASO (double switch)'), 3.4, 5], ['dswr', L('ccTGA: atriyal switch + Rastelli', 'ccTGA: atrial switch + Rastelli'), 3.2, 5],
  ['yasui', 'Yasui', 3.6, 5], ['nor', 'Norwood', 4.0, 5], ['dks', 'Damus-Kaye-Stansel', 2.9, 5], ['hyb', L('Hibrit evre 1 (PDA stenti)', 'Hybrid stage 1 (PDA stent)'), 2.5, 4],
  ['glenn', L('Çift yönlü Glenn', 'Bidirectional Glenn'), 0.5, 2], ['hemi', 'Hemi-Fontan', 0.8, 3], ['fecc', L('Fontan, ekstrakardiyak kondüit', 'Fontan, extracardiac conduit'), 0.6, 2], ['flt', L('Fontan, lateral tünel fenestrasyonlu', 'Fontan, fenestrated lateral tunnel'), 0.3, 1], ['frev', L('Fontan revizyonu / dönüşümü', 'Fontan revision / conversion'), 1.4, 4],
  ['onehalf', L('1,5 ventrikül onarımı', '1.5-ventricle repair'), 0.4, 2], ['cavsd', L('Komplet AVSD onarımı', 'Complete AVSD repair'), 0.8, 3], ['tofavc', L('Fallot + AVSD onarımı', 'TOF + AVSD repair'), 1.6, 4],
  ['arch', L('Aortik ark onarımı', 'Aortic arch repair'), 1.4, 4], ['iaa', L('Kesintili aortik ark onarımı', 'Interrupted aortic arch repair'), 2.1, 4], ['coa', L('Koarktasyon, genişletilmiş uç uca', 'Coarctation, extended end-to-end'), 0.5, 2],
  ['trunc', L('Trunkus onarımı', 'Truncus repair'), 2.4, 4], ['trunci', L('Trunkus + kesintili ark', 'Truncus + interrupted arch'), 5.0, 5], ['tapvc', L('TAPVD onarımı', 'TAPVC repair'), 1.9, 4],
  ['pab', L('PA bandı', 'PA banding'), 1.7, 4], ['mbts', L('Modifiye BT şant', 'Modified BT shunt'), 1.5, 4], ['rk', 'Ross-Konno', 1.6, 4], ['konno', 'Konno', 0.8, 3], ['ebs', L('Ebstein onarımı', 'Ebstein repair'), 1.6, 4],
  ['pvr', L('Pulmoner kapak replasmanı', 'Pulmonary valve replacement'), 0.3, 1], ['pfo', L('PFO, primer kapatma', 'PFO, primary closure'), 0.2, 1]
];
const statRow = id => STAT.find(s => s[0] === id);
const statTxt = c => fmt(K.STATR[c][0], 1) + '–' + fmt(K.STATR[c][1], 1) + '%';

def({
  id: 'conot', g: ['rn', 'konjenital'], wide: true,
  t: L('TGA-VSD-LVOTO ve DORV (TGA tipi): Rastelli, REV, Nikaidoh seçimi ve risk', 'TGA-VSD-LVOTO and DORV (TGA type): choosing Rastelli, REV or Nikaidoh, and risk'),
  d: L('Anatomik seçim ölçütleri (Seese 2024), STAT 2020 risk kategorileri ve STS veri tabanı erken sonuçları.', 'Anatomical selection criteria (Seese 2024), STAT 2020 risk categories and early outcomes from the STS database.'),
  kw: 'nikaidoh rastelli rev aort kök translokasyonu double root translocation drt dorv tga vsd lvoto konotrunkal stat risk aortic root translocation conotruncal',
  r: ['seese24', 'seese22', 'hazekamp18', 'murtuza25', 'yeh07', 'jacobs21', 'sts20'],
  f: [
    S('dx', L('Tanı', 'Diagnosis'), [['tga', 'TGA-VSD-LVOTO'], ['dorv', L('DORV, TGA tipi', 'DORV, TGA type')], ['cc', 'ccTGA-VSD-LVOTO']], { wide: true }),
    N('pa', L('Pulmoner anulus', 'Pulmonary annulus'), 'mm', { v: 7 }), N('ao', L('Aort anulusu', 'Aortic annulus'), 'mm', { v: 9 }), N('vsdD', L('VSD çapı', 'VSD diameter'), 'mm', { v: 10, hn: L('Aort anulusundan küçükse restriktif sayılır', 'Counted as restrictive if smaller than the aortic annulus') }),
    S('vsdr', L('VSD restriksiyonu', 'VSD restriction'), [['auto', L('Çapa göre', 'By diameter')], ['r', L('Restriktif', 'Restrictive')], ['nr', L('Restriktif değil', 'Non-restrictive')]]),
    S('rel', L('Büyük arter ilişkisi', 'Great-artery relationship'), [['ap', L('Ön-arka', 'Anteroposterior')], ['sbs', L('Yan yana', 'Side by side')]]),
    C('remote', L('Uzak (remote) VSD', 'Remote VSD'), { v: true }), C('rvh', L('RV hipoplazisi', 'RV hypoplasia')),
    Hd(L('Ek riskler', 'Additional risks')), C('coro', L('Anormal koroner düzen', 'Abnormal coronary pattern')), C('strad', L('AV kapak straddling', 'AV valve straddling')), C('multi', L('Çoklu VSD', 'Multiple VSDs'))
  ],
  run(v) {
    const byD = K.all(v.vsdD, v.ao) ? v.vsdD < v.ao : null;
    const restr = v.vsdr === 'r' ? true : v.vsdr === 'nr' ? false : byD;
    const rBasis = v.vsdr === 'r' || v.vsdr === 'nr' ? L('elle seçildi', 'set manually') : byD === null ? '' : fmt(v.vsdD, 1) + (byD ? ' < ' : ' ≥ ') + fmt(v.ao, 1) + ' mm';
    const F = [
      [L('Pulmoner anulus >5 mm', 'Pulmonary annulus >5 mm'), isN(v.pa) ? v.pa > 5 : null],
      [L('Ön-arka büyük arter ilişkisi', 'Anteroposterior great arteries'), v.rel === 'ap'],
      [L('Uzak VSD', 'Remote VSD'), !!v.remote],
      [L('Restriktif VSD', 'Restrictive VSD'), restr],
      [L('RV hipoplazisi', 'RV hypoplasia'), !!v.rvh]
    ];
    const n = F.filter(f => f[1] === true).length;
    const lean = n >= 3 ? 'nik' : n <= 1 ? 'ras' : 'mix';
    const head = { nik: GR(L('Anatomi aort kök translokasyonu (Nikaidoh) lehine', 'Anatomy favours aortic root translocation (Nikaidoh)'), 'mid'), ras: GR(L('Anatomi Rastelli / REV ile uyumlu', 'Anatomy compatible with Rastelli / REV'), 'ok'), mix: GR(L('Karma anatomi: bireysel değerlendirme', 'Mixed anatomy: individual assessment'), 'mid') }[lean];
    const out = [R(L('Nikaidoh lehine anatomik etken', 'Anatomical factors favouring Nikaidoh'), n + ' / 5', '', 0, head),
      R(L('Pulmoner / aort anulus oranı', 'Pulmonary / aortic annulus ratio'), K.all(v.pa, v.ao) && v.ao > 0 ? v.pa / v.ao : null, '', 2),
      T(L('VSD', 'VSD'), restr === null ? L('VSD çapını ve aort anulusunu girin', 'Enter VSD diameter and aortic annulus') : (restr ? L('Restriktif', 'Restrictive') : L('Restriktif değil', 'Non-restrictive')) + (rBasis ? ' (' + rBasis + ')' : ''))];
    const ops = v.dx === 'cc' ? ['ras', 'nik', 'dswr', 'dsw'] : v.dx === 'dorv' ? ['ras', 'rev', 'nik', 'ivt'] : ['ras', 'rev', 'nik', 'asov'];
    const stsMort = { ras: '3,1% (n=165)', nik: '4,4% (n=119)', rev: '11,1% (n=9)' };
    const tbl = `<p class="sub">${L('Seçeneklerin işlem riski', 'Procedural risk of the options')}</p><div class="fd dec">` + ops.map(id => { const s = statRow(id); return `<div class="fr"><span class="cl">${s[3]}</span><span class="ft">${s[1]}<small> · STAT 2020 ${L('skor', 'score')} ${fmt(s[2], 1)}, ${L('kategori', 'category')} ${s[3]} (${statTxt(s[3])})${stsMort[id] ? ' · STS 2010–2019 ' + L('operatif mortalite', 'operative mortality') + ' ' + (EN ? stsMort[id].replace(',', '.') : stsMort[id]) : ''}</small></span></div>`; }).join('') + '</div>';
    const risk = [[L('Anormal koroner düzen', 'Abnormal coronary pattern'), v.coro], [L('AV kapak straddling', 'AV valve straddling'), v.strad], [L('Çoklu VSD', 'Multiple VSDs'), v.multi]].filter(x => x[1]).map(x => x[0]);
    if (risk.length) out.push(T(L('Ek risk', 'Additional risk'), risk.join(', '), GR(L('Strateji etkilenir', 'Affects strategy'), 'mid')));
    const below = decHTML(F.map(f => ({ src: 'Seese 2024', t: f[0], met: f[1] === true, applies: f[1] !== null, info: true }))) + tbl;
    return {
      out, below, copy: [L('Nikaidoh lehine etken: ', 'Factors favouring Nikaidoh: ') + n + '/5'],
      notes: [L('Seese 2024 tek merkez serisinde (n=34) bu etkenler Nikaidoh seçilenlerde anlamlı olarak daha sıktı; doğrulanmış bir puanlama sistemi değildir.', 'In the single-centre series of Seese 2024 (n=34) these factors were significantly more common in patients chosen for Nikaidoh; this is not a validated scoring system.'),
        L('Pulmoner/aort kapak göreli boyutu, LVOT darlığının karmaşıklığı ve anormal koroner düzen strateji seçimini belirler (Murtuza 2025). Bazı anatomiler yalnız Nikaidoh ile düzeltilebilir, bazılarında kontrendikedir (Hazekamp 2018).', 'Relative pulmonary/aortic valve size, complexity of the LVOT obstruction and abnormal coronary patterns guide the choice (Murtuza 2025). Some anatomies can only be corrected by Nikaidoh, while in others it is contraindicated (Hazekamp 2018).'),
        L('STAT kategorisi işlem düzeyinde risktir; prematürite, kilo, preoperatif durum ve sendrom gibi hasta etkenlerini içermez.', 'The STAT category is procedure-level risk; it does not include patient factors such as prematurity, weight, preoperative state or syndromes.')]
    };
  }
});

def({
  id: 'stat', g: ['rn', 'konjenital'], t: L('STAT 2020 cerrahi risk kategorisi', 'STAT 2020 surgical risk category'),
  d: L('STS-EACTS mortalite skoru (0,1–5,0) ve kategori (1–5) ile kategoriye ait model tahmini mortalite aralığı.', 'STS-EACTS mortality score (0.1–5.0) and category (1–5), with the model-estimated mortality range for the category.'),
  kw: 'stat risk kategori mortalite cerrahi sts eacts rastelli nikaidoh norwood glenn fontan mortality category surgery',
  r: ['jacobs21', 'sts20'],
  f: [S('op', L('İşlem', 'Operation'), STAT.map(s => [s[0], s[1]]), { v: 'nik', wide: true })],
  run(v) {
    const s = statRow(v.op);
    if (!s) return {};
    return {
      out: [R(L('STAT 2020 kategori', 'STAT 2020 category'), s[3], '', 0, GR(L('Model tahmini mortalite ', 'Model-estimated mortality ') + statTxt(s[3]), s[3] >= 4 ? 'hi' : s[3] === 3 ? 'mid' : 'ok')), R(L('STAT 2020 skor', 'STAT 2020 score'), s[2], '', 1)],
      html: `<div class="fd dec">${[1, 2, 3, 4, 5].map(c => `<div class="fr${c === s[3] ? ' met' : ''}"><span class="cl${c === s[3] ? ' c-mid' : ''}">${c}</span><span class="ft">${L('Kategori ', 'Category ')}${c}<small> · ${statTxt(c)}</small></span></div>`).join('')}</div>`,
      notes: [L('Kaynak: STS Konjenital Kalp Cerrahisi Veri Tabanı Ek C (24 Haziran 2020); kategori aralıkları Jacobs 2021.', 'Source: STS Congenital Heart Surgery Database Appendix C (24 June 2020); category ranges from Jacobs 2021.'), L('Bu, merkezler arası olgu karışımı içindir; tek hastanın riski hasta etkenleriyle birlikte değerlendirilmelidir.', 'This describes case mix between centres; an individual patient\'s risk must be assessed together with patient factors.')]
    };
  }
});

/* ---------- PFO ---------- */
def({
  id: 'pfo', g: ['girisim', 'konjenital'], wide: true,
  t: L('PFO kapatma: RoPE, PASCAL ve SCAI 2022 önerileri', 'PFO closure: RoPE, PASCAL and SCAI 2022 recommendations'),
  d: L('PFO ilişkili inmede RoPE skoru ve PASCAL sınıfı; inme, migren, dekompresyon hastalığı, platipne-ortodeoksi ve diğer senaryolarda öneri.', 'RoPE score and PASCAL class in PFO-associated stroke; recommendations for stroke, migraine, decompression illness, platypnoea-orthodeoxia and other scenarios.'),
  kw: 'pfo patent foramen ovale rope pascal inme stroke migren dekompresyon dalgıç platipne ortodeoksi atriyal septal anevrizma kapatma closure scai',
  r: ['kavinsky22', 'kent13', 'kent21', 'elgendy20'],
  f: [
    S('sc', L('Klinik senaryo', 'Clinical scenario'), [['stroke', L('PFO ilişkili iskemik inme', 'PFO-associated ischaemic stroke')], ['emb', L('Sistemik emboli (başka neden yok)', 'Systemic embolism (no other cause)')], ['pos', L('Platipne-ortodeoksi sendromu', 'Platypnoea-orthodeoxia syndrome')], ['mig', L('Migren', 'Migraine')], ['dci', L('Dekompresyon hastalığı (dalgıç)', 'Decompression illness (diver)')], ['tia', L('Yalnız TİA öyküsü', 'TIA history only')], ['asa0', L('İnmesiz atriyal septal anevrizma', 'Atrial septal aneurysm without stroke')], ['thr0', L('İnmesiz trombofili', 'Thrombophilia without stroke')]], { wide: true }),
    N('age', L('Yaş', 'Age'), U.yr, { p: 'age' }),
    Hd(L('RoPE skoru', 'RoPE score'), { show: v => v.sc === 'stroke' }),
    C('htn', L('Hipertansiyon', 'Hypertension'), { show: v => v.sc === 'stroke' }), C('dm', L('Diyabet', 'Diabetes'), { show: v => v.sc === 'stroke' }),
    C('prior', L('Önceki inme / TİA', 'Prior stroke / TIA'), { show: v => v.sc === 'stroke' }), C('smoke', L('Sigara içiyor', 'Current smoker'), { show: v => v.sc === 'stroke' }),
    C('cortical', L('Görüntülemede kortikal infarkt', 'Cortical infarct on imaging'), { v: true, show: v => v.sc === 'stroke' }),
    Hd(L('Yüksek riskli PFO özellikleri', 'High-risk PFO features'), { show: v => v.sc === 'stroke' }),
    C('asa', L('Atriyal septal anevrizma (≥10 mm hareket)', 'Atrial septal aneurysm (≥10 mm excursion)'), { show: v => v.sc === 'stroke' }),
    C('large', L('Geniş şant (TEE\'de >20 baloncuk)', 'Large shunt (>20 bubbles on TEE)'), { v: true, show: v => v.sc === 'stroke' }),
    Hd(L('Eşlik eden durum', 'Coexisting condition'), { show: v => v.sc === 'stroke' }),
    C('af', L('Atriyal fibrilasyon', 'Atrial fibrillation'), { show: v => v.sc === 'stroke' }), C('thr', L('Trombofili (antiplatelet tedavide)', 'Thrombophilia (on antiplatelet therapy)'), { show: v => v.sc === 'stroke' }),
    C('lac', L('Ömür boyu antikoagülan gerektiren DVT / PE / trombofili', 'DVT / PE / thrombophilia needing lifelong anticoagulation'), { show: v => v.sc === 'stroke' })
  ],
  run(v) {
    const SC = { strong: L('Güçlü öneri', 'Strong recommendation'), cond: L('Koşullu öneri', 'Conditional recommendation') };
    const rec = (txt, pro, strength, cert) => T(L('SCAI 2022', 'SCAI 2022'), txt, GR(strength + ' · ' + cert, pro ? (strength === SC.strong ? 'hi' : 'mid') : ''));
    const VL = L('çok düşük kesinlik', 'very low certainty'), LO = L('düşük kesinlik', 'low certainty'), MO = L('orta kesinlik', 'moderate certainty');
    const out = [], notes = [];
    if (v.sc !== 'stroke') {
      const m = {
        emb: [L('Başka emboli nedeni dışlandıysa kapatma, yalnız ilaç tedavisine tercih edilir', 'Closure suggested over medical therapy alone when other embolic causes are excluded'), true, SC.cond, VL],
        pos: [L('Diğer hipoksi nedenleri dışlandıysa kapatma önerilir', 'Closure suggested when other causes of hypoxia are excluded'), true, SC.cond, VL],
        mig: [L('Migren için rutin kapatma önerilmez; konvansiyonel tedaviye dirençli, yaşamı kısıtlayan migrende makul olabilir', 'Routine closure for migraine not suggested; may be reasonable for debilitating migraine refractory to conventional therapy'), false, SC.cond, MO],
        dci: [L('Dekompresyon hastalığını önlemek için rutin kapatma önerilmez', 'Routine closure to prevent decompression illness not suggested'), false, SC.cond, VL],
        tia: [L('Yalnız TİA öyküsünde kapatma önerilmez', 'Closure not suggested for TIA history alone'), false, SC.cond, VL],
        asa0: [L('İnme olmadan atriyal septal anevrizma için kapatma önerilmez', 'Closure not suggested for atrial septal aneurysm without stroke'), false, SC.cond, VL],
        thr0: [L('İnme olmadan trombofilide antitrombotik tedaviye kapatma eklenmez', 'Adding closure to antithrombotic therapy not suggested in thrombophilia without stroke'), false, SC.cond, VL]
      }[v.sc];
      out.push(rec(m[0], m[1], m[2], m[3]));
      return { out, notes: [L('Öneriler SCAI 2022 PFO kılavuzundan (GRADE) özetlenmiştir.', 'Recommendations are summarised from the SCAI 2022 PFO guideline (GRADE).')] };
    }
    const rope = K.rope(v), hr = !!(v.asa || v.large), pc = K.pascal(rope, hr);
    const pcT = { unlikely: L('Olası değil', 'Unlikely'), possible: L('Olası', 'Possible'), probable: L('Muhtemel', 'Probable') }[pc];
    const age = v.age;
    if (v.af) out.push(rec(L('Atriyal fibrilasyon varlığında rutin kapatma önerilmez', 'Routine closure not suggested in the presence of atrial fibrillation'), false, SC.cond, VL));
    else if (v.lac) out.push(rec(L('Ömür boyu antikoagülasyona kapatma eklenmesi önerilir', 'Closure suggested in addition to lifelong anticoagulation'), true, SC.cond, VL));
    else if (isN(age) && age >= 18 && age <= 60) out.push(rec(L('Kapatma, yalnız antiplatelet tedaviye tercih edilir (anatomiden bağımsız)', 'Closure recommended over antiplatelet therapy alone (regardless of anatomy)'), true, SC.strong, MO));
    else if (isN(age) && age > 60) out.push(rec(L('Kapatma, uzun süreli antiplatelet tedaviye tercih edilir', 'Closure suggested over long-term antiplatelet therapy'), true, SC.cond, VL));
    else out.push(T('SCAI 2022', L('18 yaş altı için öneri yok; kararı bireysel verin', 'No recommendation under 18 years; decide individually'), GR(L('Kanıt yok', 'No evidence'), '')));
    if (v.thr && !v.lac && !v.af) out.push(T(L('Trombofili', 'Thrombophilia'), L('Antiplatelet tedavide kapatma önerilir (koşullu, çok düşük kesinlik)', 'Closure suggested while on antiplatelet therapy (conditional, very low certainty)')));
    out.push(R('RoPE', rope + ' / 10', '', 0, rope >= 7 ? GR(L('≥7: kapatmadan yarar daha olası', '≥7: benefit from closure more likely'), 'ok') : GR('<7', 'mid')));
    out.push(T('PASCAL', pcT, GR(hr ? L('Yüksek riskli özellik var', 'High-risk feature present') : L('Yüksek riskli özellik yok', 'No high-risk feature'), pc === 'probable' ? 'ok' : pc === 'possible' ? 'mid' : 'hi')));
    if (pc === 'unlikely') notes.push(L('PASCAL "olası değil" grubunda kapatmanın inme yinelemesine yararı gösterilmemiş (HR 1,14) ve 45. günden sonra AF mutlak riski %4,41 artmıştır (Kent 2021).', 'In the PASCAL "unlikely" group closure showed no benefit for recurrent stroke (HR 1.14) and the absolute risk of AF beyond day 45 rose by 4.41% (Kent 2021).'));
    if (pc === 'probable') notes.push(L('PASCAL "muhtemel" grubunda kapatma ile HR 0,10 ve 2 yılda mutlak risk azalması %2,1 (Kent 2021).', 'In the PASCAL "probable" group closure gave HR 0.10 and a 2-year absolute risk reduction of 2.1% (Kent 2021).'));
    if (isN(age) && age < 18) notes.push(L('RoPE ve randomize çalışmalar 18–60 yaş erişkinlerdendir.', 'RoPE and the randomised trials are from adults aged 18–60.'));
    notes.push(L('PFO ilişkili inme: kortikal, büyük beyaz cevher ya da retina infarktı, PFO var ve başka olası neden yok (SCAI 2022).', 'PFO-associated stroke: cortical, large white-matter or retinal infarct with a PFO and no other likely cause (SCAI 2022).'));
    notes.push(L('PASCAL: RoPE ≥7 ve yüksek riskli özellik "muhtemel", ikisinden biri "olası", hiçbiri "olası değil".', 'PASCAL: RoPE ≥7 with a high-risk feature is "probable", one of the two "possible", neither "unlikely".'));
    return { out, notes, copy: ['RoPE ' + rope + '/10', 'PASCAL: ' + pcT] };
  }
});
