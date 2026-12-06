/* defs1.js — Aort, kateter, girişim, konjenital modülleri (iki dilli) */
const zG = z => !isN(z) ? null : z >= 3 ? GR(L('Belirgin dilatasyon', 'Marked dilation'), 'hi') : z >= 2 ? GR(L('Dilatasyon', 'Dilation'), 'mid') : z <= -2 ? GR(L('Küçük', 'Small'), 'mid') : GR(L('Normal', 'Normal'), 'ok');
const RFK = ['symptom', 'fhDiss', 'fhSCD', 'growth2y', 'diffuse', 'vertTort', 'resHtn', 'vsrr', 'ldsHigh', 'extraAortic', 'smallBody', 'valveSurg', 'coa', 'bav', 'htn', 'rootPheno', 'ascLen', 'pregnancy', 'avSurgery', 'otherSurgery', 'lowRisk'];
const dxIn = (...a) => v => a.includes(v.dx);
const U = { yr: L('yıl', 'yr'), mo: L('ay', 'mo'), min: L('/dk', '/min'), lmin: L('L/dk', 'L/min'), lmin2: L('L/dk/m²', 'L/min/m²'), mlmin: L('mL/dk', 'mL/min'), mlmin2: L('mL/dk/m²', 'mL/min/m²'), s: L('s/vuru', 's/beat'), mmyr: L('mm/yıl', 'mm/yr') };
const ENDIKE = L('Endikasyon', 'Indicated');

/* ---------- Aort cetveli çizimi ---------- */
function rulerSVG(svg, W, H, A) {
  const th = A.R.filter(r => isN(r.thr) && !r.info && r.seg !== 'arch');
  const vals = [A.D, A.m.proj].concat(th.map(r => r.thr)).filter(isN);
  const lo = 20, hi = Math.max(60, Math.ceil((Math.max.apply(null, vals.concat([55])) + 6) / 5) * 5);
  const pl = 18, pr = 18, cw = W - pl - pr;
  const x = mm => pl + (Math.min(Math.max(mm, lo), hi) - lo) / (hi - lo) * cw;
  const yb = 92, bh = 16;
  let s = `<rect class="trk" x="${pl}" y="${yb - bh / 2}" width="${cw}" height="${bh}" rx="8"/>`;
  s += `<rect class="fil${A.top ? ' on' : ''}" x="${pl}" y="${yb - bh / 2}" width="${Math.max(x(A.D) - pl, 8)}" height="${bh}" rx="8"/>`;
  if (isN(A.m.proj) && A.m.proj > A.D) s += `<rect class="prj" x="${x(A.D)}" y="${yb - bh / 2}" width="${Math.max(x(A.m.proj) - x(A.D), 2)}" height="${bh}" rx="3"/>`;
  const step = W < 520 ? 10 : 5;
  for (let t = lo; t <= hi; t += step) {
    s += `<line class="tk" x1="${x(t)}" x2="${x(t)}" y1="${yb - bh / 2 + 3}" y2="${yb + bh / 2 - 3}"/>`;
    s += `<text class="tl" x="${x(t)}" y="174" text-anchor="middle">${t}</text>`;
  }
  s += `<text class="tl" x="${W - pr}" y="160" text-anchor="end">mm</text>`;
  const sides = { up: {}, dn: {} };
  th.forEach(r => {
    const side = r.src.indexOf('ACC') === 0 ? 'up' : 'dn';
    const g = sides[side][r.thr] = sides[side][r.thr] || { thr: r.thr, cls: [], applies: false, met: false };
    if (g.cls.indexOf(r.cls) < 0) g.cls.push(r.cls);
    g.applies = g.applies || r.applies; g.met = g.met || r.met;
  });
  ['up', 'dn'].forEach(side => {
    const list = Object.values(sides[side]).sort((a, b) => a.thr - b.thr);
    const rowEnd = [-1e9, -1e9];
    list.forEach(g => {
      const cx = x(g.thr);
      const st = g.met ? 'met' : g.applies ? 'ap' : 'na';
      const tip = side === 'up' ? yb - bh / 2 - 2 : yb + bh / 2 + 2, base = side === 'up' ? tip - 10 : tip + 10;
      s += `<path class="mkr ${st}" d="M${cx - 6},${base} L${cx + 6},${base} L${cx},${tip} Z"/>`;
      const label = g.thr + ' · ' + g.cls.map(c => c === '—' ? L('ö', 's') : c).join('/');
      const w = label.length * 7.4;
      let left = Math.max(pl - 6, Math.min(cx - w / 2, W - pr + 6 - w));
      const row = left > rowEnd[0] + 6 ? 0 : (left > rowEnd[1] + 6 ? 1 : -1);
      if (row < 0) return;
      rowEnd[row] = left + w;
      const y = side === 'up' ? (row === 0 ? 62 : 44) : (row === 0 ? 128 : 146);
      s += `<text class="ml ${st}" x="${left}" y="${y}">${label}</text>`;
    });
  });
  const pts = [];
  if (isN(A.rootV)) pts.push([L('Kök', 'Root'), A.rootV]);
  if (isN(A.ascV)) pts.push([L('Asendan', 'Ascending'), A.ascV]);
  pts.sort((a, b) => a[1] - b[1]);
  pts.forEach((p, i) => {
    const cx = x(p[1]);
    s += `<line class="pm" x1="${cx}" x2="${cx}" y1="24" y2="${yb + bh / 2}"/><circle class="pd" cx="${cx}" cy="${yb}" r="5"/>`;
    const anchor = pts.length === 2 ? (i === 0 ? 'end' : 'start') : (cx > W - 90 ? 'end' : cx < 90 ? 'start' : 'middle');
    const dx = anchor === 'end' ? -6 : anchor === 'start' ? 6 : 0;
    s += `<text class="pl" x="${cx + dx}" y="18" text-anchor="${anchor}">${p[0]} ${fmt(p[1], 0)}</text>`;
  });
  if (isN(A.m.proj) && A.m.proj > A.D && x(A.m.proj) - x(A.D) > 96) s += `<text class="pj" x="${x(A.m.proj)}" y="18" text-anchor="middle">${L('12 ay', '12 mo')} ≈ ${fmt(A.m.proj, 0)}</text>`;
  svg.innerHTML = s;
}

def({
  id: 'aorta', g: 'aort', wide: true, fig: 'ruler',
  t: L('Aort kökü ve asendan aorta: hastaya özel cerrahi eşik', 'Aortic root and ascending aorta: patient-specific surgical threshold'),
  d: L('Tanı, gen, ölçüm ve risk faktörlerini 2022 ACC/AHA, 2024 ESC ve ESC ACHD 2020 eşikleriyle karşılaştırır; ASI, AHI, kesit alanı/boy, büyüme hızı ve z-skorlarını hesaplar.', 'Compares diagnosis, gene, measurements and risk factors with 2022 ACC/AHA, 2024 ESC and ESC ACHD 2020 thresholds; calculates ASI, AHI, area/height, growth rate and z-scores.'),
  kw: 'aort kök asendan marfan loeys dietz turner biküspit bav cerrahi eşik asi ahi anevrizma htad acta2 fallot switch jatene truncus ross koarktasyon gebelik aortic root ascending bicuspid surgery threshold aneurysm pregnancy coarctation',
  r: ['isselbacher22', 'mazzolai24', 'baumgartner20', 'lopez17', 'devereux12'],
  f: [
    S('dx', L('Tanı / etiyoloji', 'Diagnosis / aetiology'), [['sporadic', L('Sporadik / dejeneratif (triküspit kapak)', 'Sporadic / degenerative (tricuspid valve)')], ['bav', L('Biküspit aort kapak', 'Bicuspid aortic valve')], ['marfan', L('Marfan sendromu (FBN1)', 'Marfan syndrome (FBN1)')], ['lds', L('Loeys–Dietz sendromu', 'Loeys–Dietz syndrome')], ['htad', L('Nonsendromik ailesel HTAD', 'Nonsyndromic familial HTAD')], ['turner', L('Turner sendromu', 'Turner syndrome')], ['veds', L('Vasküler Ehlers–Danlos', 'Vascular Ehlers–Danlos')], ['tof', L('Opere Fallot tetralojisi', 'Repaired tetralogy of Fallot')], ['aso', L('TGA – arteriyel switch (neo-aort)', 'TGA – arterial switch (neo-aorta)')], ['truncus', L('Trunkus arteriyozus (trunkal kök)', 'Truncus arteriosus (truncal root)')], ['coa', L('Aort koarktasyonu', 'Coarctation of the aorta')], ['ross', L('Ross (pulmoner otogreft)', 'Ross (pulmonary autograft)')]], { v: 'marfan', wide: true }),
    S('geneL', L('Gen (LDS)', 'Gene (LDS)'), [['TGFBR1', 'TGFBR1'], ['TGFBR2', 'TGFBR2'], ['SMAD3', 'SMAD3'], ['TGFB2', 'TGFB2'], ['TGFB3', 'TGFB3']], { show: dxIn('lds') }),
    S('geneH', L('Gen (HTAD)', 'Gene (HTAD)'), [['ACTA2', 'ACTA2'], ['PRKG1', 'PRKG1'], ['none', L('Saptanmadı / diğer', 'Not identified / other')]], { show: dxIn('htad') }),
    S('pheno', L('BAV fenotipi', 'BAV phenotype'), [['asc', L('Asendan fenotip', 'Ascending phenotype')], ['root', L('Kök fenotipi', 'Root phenotype')]], { show: v => v.dx === 'bav' || (v.dx === 'coa' && v.bav) }),
    Hd(L('Ölçümler (mm)', 'Measurements (mm)')),
    N('root', L('Aort kökü (Valsalva)', 'Aortic root (sinuses)'), 'mm', { v: 46 }),
    N('stj', L('Sinotübüler bileşke', 'Sinotubular junction'), 'mm', { v: 36 }),
    N('asc', L('Asendan aorta (tübüler)', 'Ascending aorta (tubular)'), 'mm', { v: 34 }),
    N('arch', L('Arkus / inen aorta', 'Arch / descending aorta'), 'mm', { hn: L('İsteğe bağlı; arkus eşikleri için', 'Optional; for arch thresholds') }),
    N('prev', L('Önceki maksimum çap', 'Previous maximum diameter'), 'mm', { v: 42 }),
    N('months', L('Ölçümler arası süre', 'Interval between scans'), U.mo, { v: 12 }),
    N('tz', L('Turner\'e özgü z-skoru', 'Turner-specific z-score'), '', { show: dxIn('turner'), hn: L('Varsa; ESC 2024 eşikleri için', 'If available; for ESC 2024 thresholds') }),
    Hd(L('Risk faktörleri ve klinik durum', 'Risk factors and clinical setting')),
    C('symptom', L('Anevrizmaya bağlı semptom', 'Symptoms attributable to the aneurysm'), { show: dxIn('sporadic', 'tof', 'aso', 'truncus', 'ross', 'coa') }),
    C('fhDiss', L('Ailede aort diseksiyonu (özellikle <50 mm)', 'Family history of aortic dissection (especially <50 mm)'), { show: v => v.dx !== 'veds' }),
    C('fhSCD', L('Ailede <50 yaşta açıklanamayan ani ölüm', 'Unexplained sudden death in family <50 y'), { show: dxIn('htad') }),
    C('growth2y', L('2 ardışık yıl ≥3 mm/yıl büyüme (BT/MR)', 'Growth ≥3 mm/yr in 2 consecutive years (CT/MRI)'), { show: v => v.dx !== 'veds' && v.dx !== 'turner' }),
    C('diffuse', L('Diffüz kök + asendan dilatasyonu', 'Diffuse root + ascending dilation'), { show: dxIn('marfan') }),
    C('vertTort', L('Belirgin vertebral arter tortiyozitesi', 'Marked vertebral arterial tortuosity'), { show: dxIn('marfan') }),
    C('resHtn', L('Dirençli hipertansiyon (>3 ilaç)', 'Resistant hypertension (>3 drugs)'), { show: dxIn('marfan') }),
    C('vsrr', L('VSRR adayı ve çok düşük cerrahi risk', 'VSRR candidate and very low surgical risk'), { show: dxIn('marfan') }),
    C('ldsHigh', L('Yüksek riskli spesifik varyant', 'High-risk specific variant'), { show: dxIn('lds') }),
    C('extraAortic', L('Ağır ekstra-aortik bulgular (kraniyosinostoz, yarık damak, hipertelorizm, belirgin arter tortiyozitesi)', 'Severe extra-aortic features (craniosynostosis, cleft palate, hypertelorism, marked arterial tortuosity)'), { show: dxIn('lds') }),
    C('smallBody', L('Kadın ve küçük beden (TGFBR2)', 'Female with small body size (TGFBR2)'), { show: v => v.dx === 'lds' && v.geneL === 'TGFBR2' }),
    C('valveSurg', L('Cerrahi gerektiren anlamlı kapak hastalığı', 'Significant valve disease requiring surgery'), { show: dxIn('htad') }),
    C('bav', L('Biküspit aort kapak', 'Bicuspid aortic valve'), { show: dxIn('turner', 'coa') }),
    C('coa', L('Aort koarktasyonu', 'Coarctation of the aorta'), { show: dxIn('bav', 'turner') }),
    C('htn', L('Hipertansiyon', 'Hypertension'), { show: dxIn('bav', 'turner') }),
    C('rootPheno', L('Kök fenotipi', 'Root phenotype'), { show: dxIn('sporadic', 'tof', 'aso', 'truncus', 'ross') }),
    C('ascLen', L('Asendan aorta uzunluğu >11 cm', 'Ascending aortic length >11 cm'), { show: dxIn('sporadic', 'tof', 'aso', 'truncus', 'ross') }),
    C('pregnancy', L('Gebelik planı', 'Planning pregnancy'), { show: (v, D) => D.sex === 'F' }),
    C('avSurgery', L('Planlanan aort kapak cerrahisi', 'Planned aortic valve surgery'), { show: dxIn('sporadic', 'bav', 'tof', 'aso', 'truncus', 'ross', 'coa') }),
    C('otherSurgery', L('Başka kardiyak cerrahi planı', 'Other planned cardiac surgery'), { show: dxIn('sporadic', 'tof', 'aso', 'truncus', 'ross') }),
    C('lowRisk', L('Düşük cerrahi risk / deneyimli aort ekibi', 'Low surgical risk / experienced aortic team'), { show: dxIn('sporadic', 'tof', 'aso', 'truncus', 'ross', 'coa') })
  ],
  run(v, D) {
    const rf = {};
    RFK.forEach(k => { rf[k] = !!v[k]; });
    const gene = v.dx === 'lds' ? v.geneL : v.dx === 'htad' ? v.geneH : null;
    const A = K.aorta({ dx: v.dx, gene, bavPheno: v.pheno, root: v.root, asc: v.asc, arch: v.arch, prev: v.prev, months: v.months, tz: v.tz, age: D.age, sex: D.sex, h: D.h, bsa: D.bsa, rf });
    if (!isN(A.D)) return { empty: L('Aort kökü veya asendan aorta çapını girin.', 'Enter the aortic root or ascending aortic diameter.') };
    A.rootV = v.root; A.ascV = v.asc;
    const top = A.top, rk = top ? K.RANK[top.cls] : 0;
    const sum = !top ? GR(L('Cerrahi eşiğinin altında', 'Below surgical threshold'), 'ok')
      : rk >= 4 ? GR(L('Cerrahi endikasyon eşiği · ', 'Surgical indication threshold · ') + top.src + ' ' + clsLbl(top.cls), 'hi')
        : rk === 3 ? GR(L('Cerrahi makul / düşünülmeli · ', 'Surgery reasonable / should be considered · ') + top.src + ' ' + clsLbl(top.cls), 'hi')
          : GR(L('Cerrahi düşünülebilir · ', 'Surgery may be considered · ') + top.src + ' ' + clsLbl(top.cls), 'mid');
    const m = A.m, out = [R(L('Maksimum çap', 'Maximum diameter'), A.D, 'mm', 0, sum)];
    if (A.next) out.push(T(L('En yakın eşik', 'Nearest threshold'), A.next.thr + ' mm · ' + A.next.src + ' ' + clsLbl(A.next.cls) + ' (' + fmt(A.next.gap, 0) + L(' mm kaldı)', ' mm to go)')));
    out.push(R(L('ASI (çap / VYA)', 'ASI (diameter / BSA)'), m.ASI, 'cm/m²', 2));
    out.push(R(L('AHI (çap / boy)', 'AHI (diameter / height)'), m.AHI, 'cm/m', 2));
    out.push(R(L('Kesit alanı / boy', 'Cross-sectional area / height'), m.CSAh, 'cm²/m', 1, isN(m.CSAh) && m.CSAh >= 10 ? GR('≥10', 'hi') : null));
    if (isN(m.growth)) out.push(R(L('Büyüme hızı', 'Growth rate'), m.growth, U.mmyr, 1, m.growth >= 5 ? GR(L('Hızlı (≥5)', 'Rapid (≥5)'), 'hi') : m.growth >= 3 ? GR('≥3 ' + U.mmyr, 'hi') : null));
    if (isN(m.proj)) out.push(R(L('12 ay sonrası öngörü', 'Projected at 12 months'), m.proj, 'mm', 0));
    if (isN(D.bsaH) && isN(D.age) && D.age < 19) {
      if (isN(v.root)) { const z = K.phnZ('ROOT', v.root, D.bsaH); out.push(R(L('Kök z-skoru (PHN)', 'Root z-score (PHN)'), z, '', 1, zG(z))); }
      if (isN(v.stj)) { const z = K.phnZ('STJ', v.stj, D.bsaH); out.push(R(L('STJ z-skoru (PHN)', 'STJ z-score (PHN)'), z, '', 1, zG(z))); }
      if (isN(v.asc)) { const z = K.phnZ('AAO', v.asc, D.bsaH); out.push(R(L('Asendan z-skoru (PHN)', 'Ascending z-score (PHN)'), z, '', 1, zG(z))); }
    }
    if (isN(D.bsaD) && isN(D.age) && D.age >= 15 && isN(v.root)) { const dv = K.devRoot(v.root, D.age, D.bsaD, D.sex); out.push(R(L('Kök z-skoru (Devereux)', 'Root z-score (Devereux)'), dv.z, '', 1, zG(dv.z))); }
    let html = `<p class="lg"><span><i class="mk up"></i>${L('ACC/AHA 2022 (cetvelin üstü)', 'ACC/AHA 2022 (above the ruler)')}</span><span><i class="mk dn"></i>${L('ESC 2024 · ESC ACHD 2020 (altı)', 'ESC 2024 · ESC ACHD 2020 (below)')}</span><span><i class="mk ho"></i>${L('Risk faktörüne bağlı, bu hastada koşul yok', 'Depends on a risk factor not present here')}</span><span><i class="mk rd"></i>${L('Eşik aşıldı', 'Threshold met')}</span></p>`;
    html += findingsHTML(A.R);
    if (A.preg.length) html += `<div class="fd"><p class="fds">${L('Gebelik öncesi profilaktik cerrahi', 'Prophylactic surgery before pregnancy')}</p>` + A.preg.map(p => `<div class="fr${p.met ? ' met' : ''}"><span class="cl c-mid">${L('G', 'P')}</span><span class="ft">${p.src}: ${p.t}</span><span class="st ${p.met ? 'ok-hi' : 'no'}">${p.met ? L('Karşılandı', 'Met') : L('Karşılanmadı', 'Not met')}</span></div>`).join('') + '</div>';
    const copy = A.R.filter(r => r.met && !r.info).map(r => r.src + ' ' + clsLbl(r.cls) + ': ' + r.t + L(' — karşılandı', ' — met'));
    return { out, below: html, notes: A.notes, copy, draw: (svg, W, H) => rulerSVG(svg, W, H, A) };
  }
});

def({
  id: 'devroot', g: ['aort', 'zskor'], t: L('Aort kökü z-skoru (erişkin, ≥15 yaş)', 'Aortic root z-score (adult, ≥15 y)'),
  d: L('Devereux 2012: yaş, cinsiyet ve VYA (DuBois) ya da boy modeli; Marfan Ghent ölçütü için z ≥2.', 'Devereux 2012: age, sex and BSA (DuBois) or height model; z ≥2 for the Marfan Ghent criterion.'),
  kw: 'devereux marfan z kök sinüs erişkin aortic root adult',
  r: ['devereux12', 'loeys10'],
  f: [N('root', L('Aort kökü (Valsalva, diyastol)', 'Aortic root (sinuses, diastole)'), 'mm', { v: 46 }), N('age', L('Yaş', 'Age'), U.yr, { p: 'age' }), N('h', L('Boy', 'Height'), 'cm', { p: 'h' }), N('w', L('Kilo', 'Weight'), 'kg', { p: 'w' })],
  run(v, D) {
    if (!K.all(v.root, v.age, v.h, v.w)) return {};
    const b = K.bsa.dubois(v.w, v.h), a = K.devRoot(v.root, v.age, b, D.sex), c = K.devRootH(v.root, v.age, v.h, D.sex);
    const warn = v.age < 15 ? [L('Devereux denklemi ≥15 yaş için türetilmiştir; çocukta PHN z-skorunu kullanın.', 'The Devereux equation was derived for ≥15 years; use the PHN z-score in children.')] : [];
    return {
      out: [R(L('z-skoru (VYA modeli)', 'z-score (BSA model)'), a.z, '', 2, zG(a.z)), R(L('Beklenen çap (VYA)', 'Predicted diameter (BSA)'), a.pred, 'mm', 1), R(L('Üst sınır z = +2 (VYA)', 'Upper limit z = +2 (BSA)'), a.ul, 'mm', 1), R(L('z-skoru (boy modeli)', 'z-score (height model)'), c.z, '', 2, zG(c.z)), R(L('Beklenen çap (boy)', 'Predicted diameter (height)'), c.pred, 'mm', 1), R(L('VYA (DuBois)', 'BSA (DuBois)'), b, 'm²', 2)],
      warn, notes: [L('Ölçüm: diyastol sonu, Valsalva sinüsü, öncü kenardan öncü kenara (marfan.org uygulamasıyla uyumlu).', 'Measurement: end-diastole, sinuses of Valsalva, leading edge to leading edge (consistent with the marfan.org implementation).')]
    };
  }
});

def({
  id: 'ghent', g: 'aort', t: L('Marfan sendromu: revize Ghent (2010)', 'Marfan syndrome: revised Ghent (2010)'),
  d: L('Sistemik skor ve tanı mantığı; aort z-skorunu yukarıdaki kartlardan girin.', 'Systemic score and diagnostic logic; take the aortic z-score from the cards above.'),
  kw: 'ghent marfan sistemik skor ektopia lentis fbn1 systemic score',
  r: ['loeys10'],
  f: [
    N('z', L('Aort kökü z-skoru', 'Aortic root z-score'), '', { v: 5.5 }), C('el', L('Ektopia lentis', 'Ectopia lentis')), C('fbn1', L('Nedensel FBN1 varyantı', 'Causal FBN1 variant')), C('fbn1Ao', L('Aort tutulumuyla ilişkili bilinen FBN1 varyantı', 'FBN1 variant known to be associated with aortic disease')), C('fh', L('Aile öyküsü (birinci derece, bağımsız tanılı)', 'Family history (first degree, independently diagnosed)')),
    Hd(L('Sistemik bulgular', 'Systemic features')),
    S('wrist', L('El bileği / başparmak işareti', 'Wrist / thumb sign'), [['0', L('Yok', 'None')], ['1', L('Biri var (1)', 'One (1)')], ['3', L('İkisi de var (3)', 'Both (3)')]], { v: '3' }),
    S('pectus', L('Göğüs ön duvarı', 'Anterior chest wall'), [['0', L('Normal', 'Normal')], ['1', L('Ekskavatum veya asimetri (1)', 'Excavatum or asymmetry (1)')], ['2', L('Karinatum (2)', 'Carinatum (2)')]], { v: '1' }),
    S('foot', L('Ayak', 'Foot'), [['0', L('Normal', 'Normal')], ['1', L('Düz taban (1)', 'Plain flat foot (1)')], ['2', L('Arka ayak deformitesi (2)', 'Hindfoot deformity (2)')]]),
    C('ptx2', L('Pnömotoraks (2)', 'Pneumothorax (2)')), C('dural2', L('Dural ektazi (2)', 'Dural ectasia (2)')), C('protr2', L('Protrüzyo asetabuli (2)', 'Protrusio acetabuli (2)')),
    C('segm', L('Azalmış ÜS/AS + artmış kulaç/boy, ağır skolyoz yok (1)', 'Reduced US/LS + increased arm span/height, no severe scoliosis (1)'), { v: true }), C('scol', L('Skolyoz veya torakolomber kifoz (1)', 'Scoliosis or thoracolumbar kyphosis (1)')), C('elbow', L('Dirsek ekstansiyon kısıtlılığı (1)', 'Reduced elbow extension (1)')),
    C('face', L('Yüz bulguları, 5\'te 3 (1)', 'Facial features, 3 of 5 (1)')), C('striae', L('Cilt striaları (1)', 'Skin striae (1)'), { v: true }), C('myopia', L('Miyopi >3 diyoptri (1)', 'Myopia >3 dioptres (1)')), C('mvp', L('Mitral kapak prolapsusu (1)', 'Mitral valve prolapse (1)'), { v: true })
  ],
  run(v, D) {
    const g = K.ghent(Object.assign({}, v, { age: D.age }));
    const out = [R(L('Sistemik skor', 'Systemic score'), g.s + ' / 20', '', 0, g.sys ? GR(L('Sistemik tutulum (≥7)', 'Systemic involvement (≥7)'), 'hi') : GR('<7', 'ok')),
      T(L('Revize Ghent', 'Revised Ghent'), g.dx ? L('Ölçütler karşılanıyor', 'Criteria met') : L('Ölçütler karşılanmıyor', 'Criteria not met'), g.dx ? GR(g.why, 'hi') : null),
      T(L('Aort ölçütü', 'Aortic criterion'), g.ao ? L('Var', 'Present') : L('Yok', 'Absent'), g.ao ? GR(v.fh ? (D.age < 20 ? L('z ≥3 (<20 yaş, aile öyküsü)', 'z ≥3 (<20 y, family history)') : 'z ≥2') : 'z ≥2', 'hi') : null)];
    const notes = [L('Tanıdan önce Loeys–Dietz, Shprintzen–Goldberg, vasküler EDS ve homosistinüri dışlanmalı; genetik test önerilir.', 'Exclude Loeys–Dietz, Shprintzen–Goldberg, vascular EDS and homocystinuria before diagnosis; genetic testing is recommended.')];
    if (isN(D.age) && D.age < 20 && !g.dx) notes.push(L('<20 yaşta ölçütler karşılanmıyorsa: "nonspesifik bağ dokusu hastalığı" ya da FBN1 varyantı varsa "potansiyel Marfan" olarak izlem.', 'Under 20 years without full criteria: follow as "non-specific connective tissue disorder", or "potential Marfan" if an FBN1 variant is present.'));
    return { out, notes };
  }
});

/* ---------- Kateter ---------- */
const satColor = s => {
  if (!isN(s)) return '';
  const t = Math.pow(Math.min(Math.max((s - 60) / 40, 0), 1), 1.6), a = [59, 71, 168], b = [200, 16, 46];
  return 'rgb(' + a.map((x, i) => Math.round(x + (b[i] - x) * t)).join(',') + ')';
};
const oxBox = (lbl, sat, pr, su) => `<div class="ox${isN(sat) ? '' : ' em'}${su ? ' su' : ''}"${isN(sat) ? ` style="--c:${satColor(sat)}"` : ''}><b>${lbl}</b><span class="sv">${isN(sat) ? fmt(sat, 0) + '%' : '—'}</span>${pr ? `<small>${pr}</small>` : ''}${su ? `<em>+${fmt(su, 0)}</em>` : ''}</div>`;
const pTxt = x => isN(x) ? L('ort ', 'mean ') + fmt(x, 0) : '';

def({
  id: 'hemo', g: 'kateter', wide: true,
  t: L('Hemodinami paneli: oksimetri, Fick, şant ve dirençler', 'Haemodynamic panel: oximetry, Fick, shunts and resistances'),
  d: L('VO2 tahmini (LaFarge, Seckeler), O2 içerikleri, Qp, Qs, Qep, şant fraksiyonları, TPG/DPG, PVR/PVRi, SVR, Rp/Rs, PH sınıfı ve kapatılabilirlik.', 'VO2 estimation (LaFarge, Seckeler), O2 contents, Qp, Qs, Qep, shunt fractions, TPG/DPG, PVR/PVRi, SVR, Rp/Rs, PH class and operability.'),
  kw: 'fick qp qs şant oksimetri satürasyon pvr pvri svr rp rs tpg dpg glenn fontan vo2 lafarge seckeler basamak artışı step-up shunt oximetry saturation resistance',
  r: ['lafarge70', 'seckeler15', 'flamm69', 'humbert22', 'ivy24', 'abman15', 'antman80'],
  f: [
    S('circ', L('Dolaşım', 'Circulation'), [['biv', L('Biventriküler', 'Biventricular')], ['glenn', L('Glenn (PA kanı = SVC)', 'Glenn (PA blood = SVC)')], ['fontan', 'Fontan / TCPC'], ['mix', L('Tek ventrikül, şantlı / karışım', 'Single ventricle, shunted / mixing')]]),
    S('vm', L('VO2 kaynağı', 'VO2 source'), [['lafarge', 'LaFarge'], ['seckeler', 'Seckeler 2015'], ['assumed', L('Varsayılan', 'Assumed')], ['measured', L('Ölçülen', 'Measured')]]),
    N('hr', L('Nabız', 'Heart rate'), U.min, { p: 'hr', show: v => v.vm === 'lafarge' }),
    C('svx', L('Tek ventrikül anatomisi', 'Single-ventricle anatomy'), { show: v => v.vm === 'seckeler' }), C('crit', L('Kritik hastalık', 'Critical illness'), { show: v => v.vm === 'seckeler' }),
    N('vo2a', L('Varsayılan VO2', 'Assumed VO2'), U.mlmin2, { v: 150, show: v => v.vm === 'assumed' }),
    N('vo2m', L('Ölçülen VO2', 'Measured VO2'), U.mlmin, { show: v => v.vm === 'measured' }),
    N('hb', L('Hemoglobin', 'Haemoglobin'), 'g/dL', { p: 'hb' }),
    Hd(L('Satürasyonlar (%)', 'Saturations (%)')),
    N('svc', 'SVC', '%', { v: 68 }), N('ivc', 'IVC', '%', { v: 74 }), N('mv', L('Miks venöz', 'Mixed venous'), '%', { ph: 'Flamm', hn: L('Boş: (3·SVC + IVC)/4', 'Blank: (3·SVC + IVC)/4') }),
    N('ra', 'RA', '%', { v: 84 }), N('rv', 'RV', '%', { v: 85 }), N('pa', 'PA', '%', { v: 85 }),
    N('pv', L('Pulmoner ven', 'Pulmonary vein'), '%', { v: 98, hn: L('Ölçülmediyse ~%98 (sağdan sola şant yoksa)', 'If not measured ~98% (no right-to-left shunt)') }), N('la', 'LA', '%', { v: 97 }), N('lv', 'LV', '%'), N('ao', L('Aort / sistemik arter', 'Aorta / systemic artery'), '%', { v: 97 }),
    Hd(L('Basınçlar (mmHg)', 'Pressures (mmHg)')),
    N('mpap', L('PA ortalama', 'PA mean'), 'mmHg', { v: 22, hn: L('Fontan: Fontan yolu / PA ortalama', 'Fontan: Fontan pathway / PA mean') }), N('dpap', L('PA diyastolik', 'PA diastolic'), 'mmHg', { v: 12 }),
    N('pawp', L('PAWP / LA ortalama', 'PAWP / LA mean'), 'mmHg', { v: 9, hn: L('Fontan: ortak atriyum ortalama', 'Fontan: common atrial mean') }), N('mrap', L('RA ortalama', 'RA mean'), 'mmHg', { v: 5 }), N('mao', L('Aort ortalama', 'Aortic mean'), 'mmHg', { v: 78 }),
    Hd(L('Çözünmüş O2 (isteğe bağlı, yüksek FiO2)', 'Dissolved O2 (optional, high FiO2)')),
    N('po2ao', L('PaO2 (aort)', 'PaO2 (aorta)'), 'mmHg'), N('po2pv', L('PO2 (pulmoner ven)', 'PO2 (pulmonary vein)'), 'mmHg'), N('po2pa', 'PO2 (PA)', 'mmHg')
  ],
  run(v, D) {
    const warn = [], notes = [];
    let vo2i = null, vo2 = null;
    if (v.vm === 'lafarge' && isN(D.age) && D.age > 0 && isN(v.hr)) {
      vo2i = K.vo2LaFarge(D.age, D.sex, v.hr);
      if (D.age < 3 || D.age > 40) warn.push(L('LaFarge denklemi 3–40 yaş için türetilmiştir; bu yaşta hata payı büyüktür (Seckeler veya ölçülen VO2 tercih edilebilir).', 'The LaFarge equation was derived for 3–40 years; error is large at this age (consider Seckeler or measured VO2).'));
    } else if (v.vm === 'seckeler' && isN(D.age) && D.age > 0 && isN(D.w)) vo2i = K.vo2Seckeler(D.age, D.w, v.svx, v.crit);
    else if (v.vm === 'assumed') vo2i = v.vo2a;
    else if (v.vm === 'measured') vo2 = v.vo2m;
    if (isN(vo2i) && isN(D.bsa)) vo2 = vo2i * D.bsa;
    const sat = { svc: v.svc, ivc: v.ivc, mv: v.mv, ra: v.ra, rv: v.rv, pa: v.pa, pv: v.pv, la: v.la, lv: v.lv, ao: v.ao };
    const h = K.hemo({ hb: v.hb, vo2, bsa: D.bsa, circ: v.circ, sat, po2: { ao: v.po2ao, pv: v.po2pv, pa: v.po2pa }, p: { mpap: v.mpap, dpap: v.dpap, pawp: v.pawp, mrap: v.mrap, mao: v.mao } });
    warn.push.apply(warn, h.warn);
    const su = v.circ === 'biv' ? K.stepUp(sat) : [];
    const suAt = k => { const x = su.find(s => s.at === k); return x ? x.d : null; };
    const q = isN(h.QpQs) ? h.QpQs : h.QpQsSat;
    const qg = !isN(q) ? null : q >= 1.5 ? GR(L('Anlamlı soldan sağa şant', 'Significant left-to-right shunt'), 'hi') : q > 1.05 ? GR(L('Küçük soldan sağa şant', 'Small left-to-right shunt'), 'mid') : q >= 0.95 ? GR(L('Net şant yok', 'No net shunt'), 'ok') : GR(L('Net sağdan sola şant', 'Net right-to-left shunt'), 'mid');
    const paL = v.circ === 'fontan' ? 'Fontan' : 'PA';
    const mvl = L('Miks venöz', 'Mixed venous');
    const pre = `<div class="oxi"><div class="oxc"><div class="oxp">${oxBox('SVC', v.svc)}${oxBox('IVC', v.ivc)}</div><p class="mvl">${mvl} ${isN(h.mv) ? fmt(h.mv, 1) + '%' : '—'}${isN(v.mv) ? '' : ' (Flamm)'}</p><i class="ar"></i>${oxBox('RA', v.ra, pTxt(v.mrap), suAt('ra'))}<i class="ar"></i>${oxBox('RV', v.rv, '', suAt('rv'))}<i class="ar"></i>${oxBox(paL, isN(v.pa) ? v.pa : (v.circ === 'glenn' ? v.svc : null), pTxt(v.mpap), suAt('pa'))}</div>
      <div class="oxm"><span class="bl">Qp/Qs</span><span class="qv">${fmt(q, 2)}</span>${qg ? `<span class="tag ${qg.f}">${qg.g}</span>` : ''}<dl><div><dt>Qp</dt><dd>${fmt(h.Qp, 2)} <small>${U.lmin}</small></dd></div><div><dt>Qs</dt><dd>${fmt(h.Qs, 2)} <small>${U.lmin}</small></dd></div><div><dt>PVR</dt><dd>${fmt(h.PVR, 2)} <small>WU</small></dd></div><div><dt>PVRi</dt><dd>${fmt(h.PVRi, 2)} <small>WU·m²</small></dd></div></dl></div>
      <div class="oxc art">${oxBox('PV', v.pv)}<i class="ar"></i>${oxBox('LA', v.la, pTxt(v.pawp))}<i class="ar"></i>${oxBox('LV', v.lv)}<i class="ar"></i>${oxBox('Ao', v.ao, pTxt(v.mao))}</div></div>`;
    const out = [
      R(L('Qp indeksi', 'Qp index'), h.Qpi, U.lmin2, 2), R(L('Kardiyak indeks (Qs/VYA)', 'Cardiac index (Qs/BSA)'), h.Qsi, U.lmin2, 2),
      R(L('Efektif pulmoner akım (Qep)', 'Effective pulmonary flow (Qep)'), h.Qep, U.lmin, 2),
      R(L('Soldan sağa şant (Qp − Qep)', 'Left-to-right shunt (Qp − Qep)'), h.LR, U.lmin, 2), R(L('Sağdan sola şant (Qs − Qep)', 'Right-to-left shunt (Qs − Qep)'), h.RL, U.lmin, 2),
      R('VO2', vo2, U.mlmin, 0), R(L('VO2 indeksi', 'VO2 index'), isN(vo2i) ? vo2i : h.vo2i, U.mlmin2, 0),
      R(L('Transpulmoner gradyan (TPG)', 'Transpulmonary gradient (TPG)'), h.TPG, 'mmHg', 0), R(L('Diyastolik gradyan (DPG)', 'Diastolic gradient (DPG)'), h.DPG, 'mmHg', 0),
      R('SVR', h.SVR, 'WU', 1), R('SVRi', h.SVRi, 'WU·m²', 1), R('Rp/Rs', h.RpRs, '', 2),
      R(L('CaO2 / CvO2 (miks)', 'CaO2 / CvO2 (mixed)'), isN(h.cAo) && isN(h.cMv) ? fmt(h.cAo, 2) + ' / ' + fmt(h.cMv, 2) : '—', 'mL/dL')
    ];
    const ph = K.phClass({ mpap: v.mpap, pawp: v.pawp, pvr: h.PVR, pvri: h.PVRi, ped: D.ped });
    let html = '';
    if (ph) html += `<p class="sub">${L('Hemodinamik PH sınıfı', 'Haemodynamic PH class')} (${D.ped ? L('7. WSPH 2024, pediatrik', '7th WSPH 2024, paediatric') : 'ESC/ERS 2022'})</p><p class="pill ${ph.f}">${ph.c}</p>`;
    if (su.length) html += `<p class="sub">${L('Oksimetrik basamak artışı', 'Oximetric step-up')}</p>` + su.map(s => `<p class="pill hi">${s.l}: +${fmt(s.d, 0)}%</p>`).join('');
    if (v.circ === 'biv') html += findingsHTML(K.shunt({ pvr: h.PVR, pvri: h.PVRi, rprs: h.RpRs, qpqs: q, lesion: 'any' }), L('Şant kapatılabilirlik (genel)', 'Shunt operability (general)'));
    if (v.circ === 'glenn') notes.push(L('Glenn: Qp = SVC dönüşü; PA satürasyonu boşsa SVC değeri kullanıldı. Qs − Qp ≈ IVC dönüşü.', 'Glenn: Qp = SVC return; if PA saturation is blank the SVC value is used. Qs − Qp ≈ IVC return.'));
    if (v.circ === 'fontan') notes.push(L('Fontan: fenestrasyon/kollateral yoksa Qp ≈ Qs. TPG = Fontan ortalama − ortak atriyum basıncı.', 'Fontan: without fenestration/collaterals Qp ≈ Qs. TPG = Fontan mean − common atrial pressure.'));
    if (v.circ === 'mix') notes.push(L('Karışım lezyonlarında pulmoner ven satürasyonunu ölçün; varsayım Qp/Qs\'yi belirgin değiştirir.', 'In mixing lesions measure the pulmonary venous saturation; assumptions change Qp/Qs markedly.'));
    notes.push(L('Basamak artışı ölçütleri ortalama örnekler içindir (atriyal ≥%7, ventriküler ≥%5, büyük arter ≥%5); tek örnekte daha yüksek fark gerekir.', 'Step-up criteria apply to mean samples (atrial ≥7%, ventricular ≥5%, great artery ≥5%); single samples need larger differences.'));
    notes.push(L('Varsayılan VO2 ±%25 hata taşıyabilir; mümkünse ölçülen VO2 veya termodilüsyonla doğrulayın.', 'Assumed VO2 may carry ±25% error; confirm with measured VO2 or thermodilution when possible.'));
    const copy = ['Qp/Qs: ' + fmt(q, 2), 'Qp: ' + fmt(h.Qp, 2) + ' ' + U.lmin, 'Qs: ' + fmt(h.Qs, 2) + ' ' + U.lmin, 'PVR: ' + fmt(h.PVR, 2) + ' WU', 'PVRi: ' + fmt(h.PVRi, 2) + ' WU·m²'];
    if (ph) copy.push(L('PH sınıfı: ', 'PH class: ') + ph.c);
    su.forEach(s => copy.push(L('Basamak artışı: ', 'Step-up: ') + s.l + ' +' + fmt(s.d, 0) + '%'));
    return { pre, out, below: html, warn, notes, nobig: true, copy };
  }
});

def({
  id: 'vo2', g: 'kateter', t: L('VO2 tahmini', 'VO2 estimation'),
  d: L('LaFarge–Miettinen (1970) ve konjenital kalp hastalığına özgü Seckeler (2015) denklemleri.', 'LaFarge–Miettinen (1970) and the congenital-specific Seckeler (2015) equations.'),
  kw: 'oksijen tüketimi vo2 lafarge seckeler fick oxygen consumption',
  r: ['lafarge70', 'seckeler15'],
  f: [N('age', L('Yaş', 'Age'), U.yr, { p: 'age' }), N('w', L('Kilo', 'Weight'), 'kg', { p: 'w' }), N('hr', L('Nabız', 'Heart rate'), U.min, { p: 'hr' }), N('bsa', L('VYA', 'BSA'), 'm²', { p: 'bsa' }), C('svx', L('Tek ventrikül anatomisi', 'Single-ventricle anatomy')), C('crit', L('Kritik hastalık', 'Critical illness'))],
  run(v, D) {
    if (!isN(v.age) || v.age <= 0) return {};
    const lf = isN(v.hr) ? K.vo2LaFarge(v.age, D.sex, v.hr) : null;
    const sk = isN(v.w) ? K.vo2Seckeler(v.age, v.w, v.svx, v.crit) : null;
    const warn = (v.age < 3 || v.age > 40) ? [L('LaFarge 3–40 yaş için geçerlidir.', 'LaFarge is valid for 3–40 years.')] : [];
    return {
      out: [R('Seckeler VO2i', sk, U.mlmin2, 0), R('Seckeler VO2', isN(sk) && isN(v.bsa) ? sk * v.bsa : null, U.mlmin, 0), R('LaFarge VO2i', lf, U.mlmin2, 0), R('LaFarge VO2', isN(lf) && isN(v.bsa) ? lf * v.bsa : null, U.mlmin, 0)],
      warn, notes: [L('Seckeler: 242,1 + 9,7·ln(yaş) − 34·ln(kilo) − 9,6·(tek ventrikül) − 11,2·(kritik hastalık).', 'Seckeler: 242.1 + 9.7·ln(age) − 34·ln(weight) − 9.6·(single ventricle) − 11.2·(critical illness).'), L('LaFarge erkek: 138,1 − 11,49·ln(yaş) + 0,378·nabız; kadın: 138,1 − 17,04·ln(yaş) + 0,378·nabız.', 'LaFarge male: 138.1 − 11.49·ln(age) + 0.378·HR; female: 138.1 − 17.04·ln(age) + 0.378·HR.')]
    };
  }
});

def({
  id: 'qpqs', g: 'kateter', t: L('Hızlı Qp/Qs (satürasyonlarla)', 'Quick Qp/Qs (from saturations)'),
  d: L('Qp/Qs = (SaO2 − SmvO2) / (SpvO2 − SpaO2). Hb ve VO2 gerektirmez.', 'Qp/Qs = (SaO2 − SmvO2) / (SpvO2 − SpaO2). Needs no Hb or VO2.'),
  kw: 'qp qs oran satürasyon şant hızlı ratio saturation shunt quick',
  r: ['flamm69'],
  f: [N('ao', L('Sistemik arter', 'Systemic artery'), '%', { v: 97 }), N('svc', 'SVC', '%', { v: 68 }), N('ivc', 'IVC', '%', { v: 74 }), N('mv', L('Miks venöz (boş: Flamm)', 'Mixed venous (blank: Flamm)'), '%'), N('pa', 'PA', '%', { v: 85 }), N('pv', L('Pulmoner ven', 'Pulmonary vein'), '%', { v: 98 })],
  run(v) {
    const mv = isN(v.mv) ? v.mv : (isN(v.svc) && isN(v.ivc) ? K.flamm(v.svc, v.ivc) : v.svc);
    if (!K.all(v.ao, mv, v.pa, v.pv) || v.pv - v.pa <= 0) return {};
    const q = (v.ao - mv) / (v.pv - v.pa);
    return { out: [R('Qp/Qs', q, '', 2, q >= 1.5 ? GR(L('Anlamlı soldan sağa', 'Significant left-to-right'), 'hi') : q >= 0.95 ? GR(L('Küçük / yok', 'Small / none'), 'ok') : GR(L('Net sağdan sola', 'Net right-to-left'), 'mid')), R(L('Miks venöz', 'Mixed venous'), mv, '%', 1)] };
  }
});

def({
  id: 'phclass', g: ['kateter', 'basinc'], t: L('Hemodinamik PH sınıflaması', 'Haemodynamic PH classification'),
  d: L('Erişkin: ESC/ERS 2022 (PVR >2 WU). Çocuk: 7. WSPH 2024 (PVRi >3 WU·m²). oPAB >20 mmHg.', 'Adult: ESC/ERS 2022 (PVR >2 WU). Child: 7th WSPH 2024 (PVRi >3 WU·m²). mPAP >20 mmHg.'),
  kw: 'pulmoner hipertansiyon tanım prekapiller postkapiller pvr pvri wsph pulmonary hypertension definition',
  r: ['humbert22', 'ivy24'],
  f: [N('mpap', L('PA ortalama', 'PA mean'), 'mmHg', { v: 34 }), N('dpap', L('PA diyastolik', 'PA diastolic'), 'mmHg', { v: 20 }), N('pawp', 'PAWP / LA', 'mmHg', { v: 10 }), N('co', L('Kardiyak debi (Qp)', 'Cardiac output (Qp)'), U.lmin, { v: 4.5 }), N('bsa', L('VYA', 'BSA'), 'm²', { p: 'bsa' })],
  run(v, D) {
    const tpg = K.all(v.mpap, v.pawp) ? v.mpap - v.pawp : null;
    const pvr = K.all(tpg, v.co) && v.co > 0 ? tpg / v.co : null;
    const pvri = K.all(tpg, v.co, v.bsa) && v.co > 0 ? tpg / (v.co / v.bsa) : null;
    const ph = K.phClass({ mpap: v.mpap, pawp: v.pawp, pvr, pvri, ped: D.ped });
    if (!ph) return {};
    return { out: [T(L('Sınıf', 'Class'), ph.c, GR(D.ped ? L('Pediatrik ölçüt', 'Paediatric criterion') : L('Erişkin ölçüt', 'Adult criterion'), ph.f)), R('TPG', tpg, 'mmHg', 0), R('DPG', K.all(v.dpap, v.pawp) ? v.dpap - v.pawp : null, 'mmHg', 0), R('PVR', pvr, 'WU', 2), R('PVRi', pvri, 'WU·m²', 2)] };
  }
});

def({
  id: 'avt', g: 'kateter', t: L('Akut vazoreaktivite testi', 'Acute vasoreactivity test'),
  d: L('Sitbon ölçütü (oPAB ≥10 mmHg düşüp ≤40 mmHg, debi korunmuş), pediatrik Barst ölçütü ve şantlı hastada işlerlik.', 'Sitbon criterion (mPAP falls ≥10 mmHg to ≤40 mmHg with preserved output), paediatric Barst criterion and operability in shunts.'),
  kw: 'vazoreaktivite ino nitrik oksit sitbon barst operabilite vasoreactivity nitric oxide operability',
  r: ['humbert22', 'abman15', 'ivy24'],
  f: [Hd(L('Bazal', 'Baseline')), N('bm', L('oPAB', 'mPAP'), 'mmHg', { v: 52 }), N('bco', L('Debi', 'Output'), U.lmin, { v: 3.2 }), N('brr', 'Rp/Rs', '', { v: 0.55 }),
    Hd(L('Test (iNO ± O2)', 'Test (iNO ± O2)')), N('tm', L('oPAB', 'mPAP'), 'mmHg', { v: 38 }), N('tco', L('Debi', 'Output'), U.lmin, { v: 3.4 }), N('trr', 'Rp/Rs', '', { v: 0.28 }), N('tpi', 'PVRi', 'WU·m²', { v: 5.4 })],
  run(v) {
    const a = K.avt({ mpap: v.bm, co: v.bco, rprs: v.brr }, { mpap: v.tm, co: v.tco, rprs: v.trr, pvri: v.tpi });
    if (!isN(a.dMpap) && a.oper === undefined) return {};
    const pos = L('Pozitif', 'Positive'), neg = L('Negatif', 'Negative');
    const out = [T(L('Sitbon (IPAH/erişkin)', 'Sitbon (IPAH/adult)'), a.sitbon === undefined ? '—' : a.sitbon ? pos : neg, a.sitbon ? GR(L('Yanıtlı', 'Responder'), 'hi') : null), R(L('oPAB düşüşü', 'mPAP fall'), a.dMpap, 'mmHg', 0), R(L('Debi değişimi', 'Change in output'), a.dCO, '%', 0)];
    if (a.barst !== undefined) out.push(T(L('Barst (pediatrik)', 'Barst (paediatric)'), a.barst ? pos : neg, a.barst ? GR(L('≥%20 düşüş', '≥20% fall'), 'hi') : null));
    if (a.oper !== undefined) out.push(T(L('Şantlı hastada test sonrası', 'Shunt patient after testing'), a.oper ? L('PVRi <6 ve Rp/Rs <0,3', 'PVRi <6 and Rp/Rs <0.3') : L('Ölçüt karşılanmıyor', 'Criterion not met'), a.oper ? GR(L('Onarım lehine', 'Favours repair'), 'ok') : GR(L('Bireysel değerlendirme', 'Individual assessment'), 'mid')));
    return { out, notes: [L('7. WSPH pediatrik görev grubu çocuklarda da Sitbon ölçütünü önerir; KKH\'ye bağlı PAH\'ta vazoreaktivite testi kalsiyum kanal blokeri seçimi için değil işlerlik değerlendirmesi içindir.', 'The 7th WSPH paediatric task force recommends the Sitbon criterion in children as well; in CHD-associated PAH, vasoreactivity testing assesses operability, not calcium channel blocker eligibility.')] };
  }
});

def({
  id: 'gorlin', g: ['kateter', 'darlik'], t: L('Kapak alanı: Gorlin ve Hakki', 'Valve area: Gorlin and Hakki'),
  d: L('Aort: AVA = Debi / (Nabız × SEP × 44,3 × √oG). Mitral: sabit 37,7 ve DFP. Hakki: Debi / √gradyan.', 'Aortic: AVA = CO / (HR × SEP × 44.3 × √MG). Mitral: constant 37.7 and DFP. Hakki: CO / √gradient.'),
  kw: 'gorlin hakki kapak alanı kateter aort mitral darlık sep dfp valve area cath stenosis',
  r: ['gorlin51', 'hakki81'],
  f: [S('vlv', L('Kapak', 'Valve'), [['av', L('Aort (SEP)', 'Aortic (SEP)')], ['mv', L('Mitral (DFP)', 'Mitral (DFP)')]]), N('co', L('Kardiyak debi', 'Cardiac output'), U.lmin, { v: 4.8 }), N('hr', L('Nabız', 'Heart rate'), U.min, { p: 'hr' }), N('per', 'SEP / DFP', U.s, { v: 0.30 }), N('mg', L('Ortalama gradyan', 'Mean gradient'), 'mmHg', { v: 45 }), N('p2p', L('Tepe-tepe gradyan', 'Peak-to-peak gradient'), 'mmHg', { v: 52, show: v => v.vlv === 'av' }), N('bsa', L('VYA', 'BSA'), 'm²', { p: 'bsa' })],
  run(v) {
    if (!K.all(v.co, v.hr, v.per, v.mg) || v.mg <= 0) return {};
    const a = v.vlv === 'mv' ? K.gorlinMV(v.co, v.hr, v.per, v.mg) : K.gorlinAV(v.co, v.hr, v.per, v.mg);
    const hk = K.hakki(v.co, v.vlv === 'av' && isN(v.p2p) ? v.p2p : v.mg);
    const gr = v.vlv === 'mv' ? K.gr.msMVA(a) : K.gr.asAVA(a);
    return { out: [R(L('Gorlin alanı', 'Gorlin area'), a, 'cm²', 2, gr), R(L('Hakki alanı', 'Hakki area'), hk, 'cm²', 2), R(L('İndeks (Gorlin)', 'Index (Gorlin)'), isN(v.bsa) ? a / v.bsa : null, 'cm²/m²', 2)], notes: [L('Düşük debide Gorlin alanı olduğundan küçük hesaplanabilir; SEP ve DFP vuru başına saniye cinsindendir.', 'At low output the Gorlin area may be underestimated; SEP and DFP are in seconds per beat.')] };
  }
});

def({
  id: 'wu', g: ['kateter', 'temel'], t: L('Direnç ve basınç birimleri', 'Resistance and pressure units'),
  d: L('1 Wood ünitesi = 80 dyn·s·cm⁻⁵; 1 kPa = 7,50 mmHg.', '1 Wood unit = 80 dyn·s·cm⁻⁵; 1 kPa = 7.50 mmHg.'),
  kw: 'wood dyn dönüşüm birim kpa conversion unit',
  r: [],
  f: [N('wu', L('Direnç', 'Resistance'), 'WU', { v: 3 }), N('dyn', L('Direnç', 'Resistance'), 'dyn·s·cm⁻⁵'), N('mm', L('Basınç', 'Pressure'), 'mmHg', { v: 25 }), N('kpa', L('Basınç', 'Pressure'), 'kPa')],
  run(v) {
    return { out: [R('WU → dyn·s·cm⁻⁵', isN(v.wu) ? v.wu * 80 : null, '', 0), R('dyn·s·cm⁻⁵ → WU', isN(v.dyn) ? v.dyn / 80 : null, 'WU', 2), R('mmHg → kPa', isN(v.mm) ? v.mm * 0.133322 : null, 'kPa', 2), R('kPa → mmHg', isN(v.kpa) ? v.kpa / 0.133322 : null, 'mmHg', 1)] };
  }
});

/* ---------- Girişim ---------- */
def({
  id: 'paidx', g: 'girisim', t: L('Pulmoner arter indeksleri: Nakata ve McGoon', 'Pulmonary artery indices: Nakata and McGoon'),
  d: L('Nakata = (RPA + LPA kesit alanı) / VYA; McGoon = (RPA + LPA) / diyafram düzeyinde inen aorta. Çaplar ilk dallanma öncesi.', 'Nakata = (RPA + LPA cross-sectional area) / BSA; McGoon = (RPA + LPA) / descending aorta at the diaphragm. Diameters just before the first branching.'),
  kw: 'nakata mcgoon pa indeksi fontan glenn pulmoner atrezi fallot pa index pulmonary atresia',
  r: ['nakata84', 'lopez17'],
  f: [N('r', L('RPA çapı', 'RPA diameter'), 'mm', { v: 9 }), N('l', L('LPA çapı', 'LPA diameter'), 'mm', { v: 8 }), N('dao', L('İnen aorta (diyafram)', 'Descending aorta (diaphragm)'), 'mm', { v: 11 }), N('bsa', L('VYA', 'BSA'), 'm²', { p: 'bsa' })],
  run(v, D) {
    if (!K.all(v.r, v.l)) return {};
    const nk = isN(v.bsa) ? K.nakata(v.r, v.l, v.bsa) : null, mg = isN(v.dao) ? K.mcgoon(v.r, v.l, v.dao) : null;
    const out = [R(L('Nakata indeksi', 'Nakata index'), nk, 'mm²/m²', 0, isN(nk) ? (nk >= 300 ? GR(L('Normale yakın', 'Near normal'), 'ok') : nk >= 200 ? GR(L('Hafif küçük', 'Mildly small'), 'mid') : GR(L('Küçük', 'Small'), 'hi')) : null), R(L('McGoon oranı', 'McGoon ratio'), mg, '', 2)];
    if (isN(D.bsaH)) { const zr = K.phnZ('RPA', v.r, D.bsaH), zl = K.phnZ('LPA', v.l, D.bsaH); out.push(R('RPA z (PHN)', zr, '', 1, zG(zr)), R('LPA z (PHN)', zl, '', 1, zG(zl))); }
    return { out, notes: [L('Nakata 1984 normal: 330 ± 30 mm²/m². McGoon normali yaklaşık 2,0–2,5. Fontan ve tam düzeltme için eşikler merkezlere göre değişir.', 'Nakata 1984 normal: 330 ± 30 mm²/m². McGoon normal is about 2.0–2.5. Thresholds for Fontan and complete repair vary between centres.')] };
  }
});

def({
  id: 'pbpv', g: 'girisim', t: L('Pulmoner balon valvüloplasti: balon seçimi', 'Pulmonary balloon valvuloplasty: balloon sizing'),
  d: L('Balon/anulus oranı 1,2–1,25 (displastik kapakta en fazla ~1,4). Anulus sistolde, menteşe noktaları arası.', 'Balloon/annulus ratio 1.2–1.25 (up to ~1.4 for dysplastic valves). Annulus in systole, hinge point to hinge point.'),
  kw: 'pulmoner valvüloplasti pbpv balon anulus oranı ps pulmonary valvuloplasty balloon',
  r: ['feltes11', 'lopez17'],
  f: [N('ann', L('Pulmoner anulus', 'Pulmonary annulus'), 'mm', { v: 16 }), N('pg', L('Pik gradyan (eko veya kateter)', 'Peak gradient (echo or cath)'), 'mmHg', { v: 62 })],
  run(v, D) {
    if (!isN(v.ann)) return {};
    const out = [T(L('Önerilen balon', 'Suggested balloon'), fmt(v.ann * 1.2, 1) + '–' + fmt(v.ann * 1.25, 1) + ' mm'), R(L('Üst sınır (×1,4)', 'Upper limit (×1.4)'), v.ann * 1.4, 'mm', 1), R(L('1,2 × anulus', '1.2 × annulus'), v.ann * 1.2, 'mm', 1), R(L('1,25 × anulus', '1.25 × annulus'), v.ann * 1.25, 'mm', 1)];
    if (isN(D.bsaH)) { const z = K.phnZ('PVSAX', v.ann, D.bsaH); out.push(R(L('Anulus z (PHN, PSAX)', 'Annulus z (PHN, PSAX)'), z, '', 1, zG(z))); }
    if (isN(v.pg)) out.push(T(L('AHA 2011 (pediatrik)', 'AHA 2011 (paediatric)'), v.pg > 40 ? L('Gradyan >40 mmHg: PBPV endike (Sınıf I)', 'Gradient >40 mmHg: PBPV indicated (Class I)') : L('Gradyan ≤40 mmHg', 'Gradient ≤40 mmHg'), v.pg > 40 ? GR(ENDIKE, 'hi') : null));
    return { out, notes: [L('RV disfonksiyonu varsa daha düşük gradyanda da girişim düşünülür. Erişkinde ESC 2020: Doppler pik gradyan >64 mmHg (Sınıf I).', 'With RV dysfunction intervention is considered at lower gradients. Adults (ESC 2020): Doppler peak gradient >64 mmHg (Class I).')] };
  }
});

def({
  id: 'bavp', g: 'girisim', t: L('Aort balon valvüloplasti: balon seçimi', 'Aortic balloon valvuloplasty: balloon sizing'),
  d: L('Balon/anulus oranı 0,8–1,0; küçükten başlanır, ≥1,0 aşılmaz. Anulus sistolde, menteşe noktaları arası.', 'Balloon/annulus ratio 0.8–1.0; start small and do not exceed 1.0. Annulus in systole, hinge point to hinge point.'),
  kw: 'aort valvüloplasti balon anulus bav as aortic valvuloplasty balloon',
  r: ['feltes11', 'lopez17'],
  f: [N('ann', L('Aort anulusu', 'Aortic annulus'), 'mm', { v: 9 }), N('p2p', L('Tepe-tepe gradyan (kateter)', 'Peak-to-peak gradient (cath)'), 'mmHg', { v: 55 })],
  run(v, D) {
    if (!isN(v.ann)) return {};
    const out = [T(L('Önerilen balon', 'Suggested balloon'), fmt(v.ann * 0.8, 1) + '–' + fmt(v.ann * 0.9, 1) + L(' mm ile başla', ' mm to start')), R(L('0,8 × anulus', '0.8 × annulus'), v.ann * 0.8, 'mm', 1), R(L('0,9 × anulus', '0.9 × annulus'), v.ann * 0.9, 'mm', 1), R(L('1,0 × anulus (üst sınır)', '1.0 × annulus (upper limit)'), v.ann, 'mm', 1)];
    if (isN(D.bsaH)) { const z = K.phnZ('ANN', v.ann, D.bsaH); out.push(R(L('Anulus z (PHN)', 'Annulus z (PHN)'), z, '', 1, zG(z))); }
    if (isN(v.p2p)) out.push(T(L('AHA 2011 (pediatrik)', 'AHA 2011 (paediatric)'), v.p2p >= 50 ? L('İstirahat tepe-tepe ≥50 mmHg: balon valvüloplasti (Sınıf I)', 'Resting peak-to-peak ≥50 mmHg: balloon valvuloplasty (Class I)') : v.p2p >= 40 ? L('≥40 mmHg: semptom veya iskemik EKG değişikliği varsa endike', '≥40 mmHg: indicated with symptoms or ischaemic ECG changes') : '<40 mmHg', v.p2p >= 50 ? GR(ENDIKE, 'hi') : v.p2p >= 40 ? GR(L('Koşullu', 'Conditional'), 'mid') : null));
    return { out, notes: [L('Her 1 mm\'lik artıştan önce aort yetersizliği değerlendirilmelidir.', 'Reassess aortic regurgitation before each 1 mm increment.')] };
  }
});

def({
  id: 'dbl', g: 'girisim', t: L('Çift balon: efektif çap', 'Double balloon: effective diameter'),
  d: L('Yeager (1987): D = [D1 + D2 + π(D1/2 + D2/2)] / π.', 'Yeager (1987): D = [D1 + D2 + π(D1/2 + D2/2)] / π.'),
  kw: 'çift balon efektif çap yeager valvüloplasti double balloon effective diameter',
  r: ['yeager87'],
  f: [N('d1', L('Balon 1', 'Balloon 1'), 'mm', { v: 12 }), N('d2', L('Balon 2', 'Balloon 2'), 'mm', { v: 10 }), N('ann', L('Anulus (isteğe bağlı)', 'Annulus (optional)'), 'mm', { v: 18 })],
  run(v) {
    if (!K.all(v.d1, v.d2)) return {};
    const e = K.dblBalloon(v.d1, v.d2);
    return { out: [R(L('Efektif çap', 'Effective diameter'), e, 'mm', 1), R(L('Balon/anulus oranı', 'Balloon/annulus ratio'), isN(v.ann) ? e / v.ann : null, '', 2)] };
  }
});

def({
  id: 'inoue', g: 'girisim', t: L('Inoue balonu: boyut seçimi (PTMK)', 'Inoue balloon: sizing (PTMC)'),
  d: L('Lau–Hung: en yakın 10 cm\'ye yuvarlanmış boy / 10 + 10 mm.', 'Lau–Hung: height rounded to the nearest 10 cm / 10 + 10 mm.'),
  kw: 'inoue mitral komissurotomi ptmk balon boy commissurotomy',
  r: ['lau94'],
  f: [N('h', L('Boy', 'Height'), 'cm', { p: 'h' })],
  run(v) { return isN(v.h) ? { out: [R(L('Inoue balon boyutu', 'Inoue balloon size'), K.inoue(v.h), 'mm', 0)], notes: [L('Kademeli dilatasyonla referans boyutun 2–4 mm altından başlanması yaygındır.', 'Stepwise dilation commonly starts 2–4 mm below the reference size.')] } : {}; }
});

def({
  id: 'wilkins', g: ['girisim', 'darlik'], t: L('Wilkins ekokardiyografik skoru', 'Wilkins echocardiographic score'),
  d: L('Hareketlilik, kalınlaşma, kalsifikasyon, subvalvüler tutulum; her biri 1–4. ≤8 PTMK için uygun.', 'Mobility, thickening, calcification, subvalvular involvement; each 1–4. ≤8 is favourable for PTMC.'),
  kw: 'wilkins mitral darlık ptmk skor mitral stenosis score',
  r: ['wilkins88'],
  f: [['mob', L('Hareketlilik', 'Mobility')], ['thk', L('Kapakçık kalınlaşması', 'Leaflet thickening')], ['cal', L('Kalsifikasyon', 'Calcification')], ['sub', L('Subvalvüler kalınlaşma', 'Subvalvular thickening')]].map((p, i) => S(p[0], p[1], [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4']], { v: String([2, 2, 1, 2][i]) })),
  run(v) {
    const s = (+v.mob) + (+v.thk) + (+v.cal) + (+v.sub);
    return { out: [R(L('Wilkins skoru', 'Wilkins score'), s + ' / 16', '', 0, s <= 8 ? GR(L('PTMK için uygun (≤8)', 'Favourable for PTMC (≤8)'), 'ok') : GR(L('Sonuç olumsuz olabilir (>8)', 'Outcome may be less favourable (>8)'), 'mid'))] };
  }
});

def({
  id: 'coa', g: ['girisim', 'konjenital'], t: L('Aort koarktasyonu: girişim kriteri ve stent hedefi', 'Coarctation of the aorta: intervention criteria and stent target'),
  d: L('ESC 2024 ve AHA 2011 ölçütleri; hedef çap = distal transvers arkus/istmus ile diyafram düzeyi inen aortanın küçüğü.', 'ESC 2024 and AHA 2011 criteria; target diameter = the smaller of the distal transverse arch/isthmus and the descending aorta at the diaphragm.'),
  kw: 'koarktasyon coa stent balon anjiyoplasti istmus gradyan coarctation angioplasty isthmus gradient',
  r: ['mazzolai24', 'baumgartner20', 'feltes11'],
  f: [C('htn', L('Hipertansiyon', 'Hypertension'), { v: true }), N('p2p', L('Tepe-tepe gradyan (kateter)', 'Peak-to-peak gradient (cath)'), 'mmHg', { v: 18 }), N('al', L('Kol–bacak sistolik farkı', 'Arm–leg systolic difference'), 'mmHg', { v: 24 }), N('dc', L('Koarktasyon en dar çap', 'Narrowest coarctation diameter'), 'mm', { v: 7 }), N('dta', L('Distal transvers arkus / istmus', 'Distal transverse arch / isthmus'), 'mm', { v: 15 }), N('dd', L('İnen aorta (diyafram)', 'Descending aorta (diaphragm)'), 'mm', { v: 16 }), C('collat', L('Belirgin kollateraller', 'Significant collaterals'))],
  run(v) {
    const c = K.coa({ htn: v.htn, p2p: v.p2p, dCoA: v.dc, dDAo: v.dd, collat: v.collat });
    const tgt = K.all(v.dta, v.dd) ? Math.min(v.dta, v.dd) : (isN(v.dta) ? v.dta : v.dd);
    const best = c.R.filter(r => r.met).sort((a, b) => K.RANK[b.cls] - K.RANK[a.cls])[0];
    const out = [T(L('En güçlü öneri', 'Strongest recommendation'), best ? best.src + ' ' + clsLbl(best.cls) : L('Ölçüt karşılanmıyor', 'No criterion met'), best ? GR(L('Girişim endikasyonu', 'Intervention indicated'), flagCls(best.cls)) : GR(L('İzlem', 'Follow-up'), 'ok')),
      R(L('Daralma (diyafram aortasına göre)', 'Narrowing (vs aorta at diaphragm)'), c.narrow, '%', 0, isN(c.narrow) ? (c.narrow >= 50 ? GR('≥50%', 'hi') : GR('<50%', 'ok')) : null),
      R(L('Hedef stent / balon çapı', 'Target stent / balloon diameter'), tgt, 'mm', 0), R(L('Hedef / koarktasyon oranı', 'Target / coarctation ratio'), K.all(tgt, v.dc) ? tgt / v.dc : null, '', 1)];
    return { out, below: findingsHTML(c.R), notes: [L('Ciddi darlıkta (yüksek hedef/koarktasyon oranı) aşamalı genişletme ve kaplı stent seçeneği bireysel değerlendirilir.', 'In severe narrowing (high target/coarctation ratio), staged dilation and covered stents are considered individually.'), L('Kol–bacak farkı ve dinamik görüntüleme invaziv gradyanı destekler; anestezi altında gradyan düşük ölçülebilir.', 'Arm–leg difference and dynamic imaging support the invasive gradient; gradients may read low under anaesthesia.')] };
  }
});

def({
  id: 'asddev', g: 'girisim', t: L('Sekundum ASD: cihaz boyutu ve kenarlar', 'Secundum ASD: device size and rims'),
  d: L('Cihaz beli ≈ balon "stop-flow" çapı + 0–2 mm. Kenar <5 mm yetersiz (aortik kenar eksikliği çoğu zaman kabul edilebilir).', 'Device waist ≈ balloon stop-flow diameter + 0–2 mm. Rim <5 mm is deficient (aortic rim deficiency is often acceptable).'),
  kw: 'asd cihaz okluder stop-flow kenar rim amplatzer septal device occluder',
  r: ['feltes11'],
  f: [N('sf', L('Balon stop-flow çapı', 'Balloon stop-flow diameter'), 'mm', { v: 18 }), N('tee', L('TEE en geniş çap', 'TEE maximal diameter'), 'mm', { v: 16 }), N('sep', L('Toplam septum uzunluğu', 'Total septal length'), 'mm', { v: 38 }), Hd(L('Kenarlar (mm)', 'Rims (mm)')), N('ra', L('Aortik', 'Aortic'), 'mm', { v: 3 }), N('rs', 'SVC', 'mm', { v: 9 }), N('ri', 'IVC', 'mm', { v: 12 }), N('rp', L('Posterior', 'Posterior'), 'mm', { v: 10 }), N('rav', L('AV kapak', 'AV valve'), 'mm', { v: 8 })],
  run(v) {
    if (!isN(v.sf) && !isN(v.tee)) return {};
    const base = isN(v.sf) ? v.sf : null;
    const lad = w => w <= 10 ? 12 : w <= 34 ? 14 : 16;
    const out = [];
    if (isN(base)) out.push(T(L('Önerilen bel', 'Suggested waist'), fmt(base, 0) + '–' + fmt(base + 2, 0) + ' mm'), R(L('Yaklaşık sol disk (ASO tipi)', 'Approximate left disc (ASO type)'), base + 2 + lad(base + 2), 'mm', 0));
    else out.push(T(L('Önerilen bel', 'Suggested waist'), L('Balon ölçümü önerilir', 'Balloon sizing recommended')));
    const rims = [[L('Aortik', 'Aortic'), v.ra, true], ['SVC', v.rs], ['IVC', v.ri], [L('Posterior', 'Posterior'), v.rp], [L('AV kapak', 'AV valve'), v.rav]].filter(x => isN(x[1]));
    const def5 = rims.filter(x => x[1] < 5);
    out.push(T(L('Yetersiz kenar (<5 mm)', 'Deficient rim (<5 mm)'), def5.length ? def5.map(x => x[0]).join(', ') : L('Yok', 'None'), def5.some(x => !x[2]) ? GR(L('Aortik dışı kenar eksik', 'Non-aortic rim deficient'), 'hi') : def5.length ? GR(L('Yalnız aortik', 'Aortic only'), 'mid') : GR(L('Uygun', 'Adequate'), 'ok')));
    if (isN(v.sep) && isN(base)) { const ld = base + 2 + lad(base + 2); out.push(T(L('Septum uzunluğu / sol disk', 'Septal length / left disc'), v.sep >= ld ? L('Yeterli', 'Adequate') : L('Yetersiz olabilir', 'May be insufficient'), v.sep >= ld ? GR(L('≥ disk', '≥ disc'), 'ok') : GR(L('< disk', '< disc'), 'hi'))); }
    if (isN(v.sf) && isN(v.tee)) out.push(R(L('Stop-flow / TEE oranı', 'Stop-flow / TEE ratio'), v.sf / v.tee, '', 2));
    return { out, notes: [L('Disk çapları cihaz tipine göre değişir; üretici tablosundan doğrulayın. Aortik ve posterior kenar birlikte eksikse erozyon ve embolizasyon riski artar.', 'Disc diameters vary by device; confirm with the manufacturer table. Combined aortic and posterior rim deficiency increases erosion and embolisation risk.')] };
  }
});

def({
  id: 'pdadev', g: 'girisim', t: L('PDA: cihaz seçimi', 'PDA: device selection'),
  d: L('En dar (pulmoner uç) çap, uzunluk ve ampulla; plug tipi cihazlarda bel en dar çaptan 1–2 mm büyük.', 'Narrowest (pulmonary end) diameter, length and ampulla; for plug-type devices the waist is 1–2 mm larger than the narrowest diameter.'),
  kw: 'pda duktus cihaz ado piccolo krichenko prematüre ductus device premature',
  r: ['feltes11'],
  f: [N('nd', L('En dar çap (pulmoner uç)', 'Narrowest diameter (pulmonary end)'), 'mm', { v: 2.8 }), N('len', L('Duktus uzunluğu', 'Ductal length'), 'mm', { v: 9 }), N('amp', L('Aortik ampulla', 'Aortic ampulla'), 'mm', { v: 7 }), N('w', L('Kilo', 'Weight'), 'kg', { p: 'w' })],
  run(v) {
    if (!isN(v.nd)) return {};
    const out = [T(L('Plug tipi cihaz beli (ADO II / Piccolo)', 'Plug-type device waist (ADO II / Piccolo)'), fmt(v.nd + 1, 1) + '–' + fmt(v.nd + 2, 1) + ' mm'), T(L('ADO I (pulmoner uç)', 'ADO I (pulmonary end)'), '≥ ' + fmt(v.nd + 2, 1) + ' mm'), R(L('Uzunluk / en dar çap', 'Length / narrowest diameter'), isN(v.len) ? v.len / v.nd : null, '', 1)];
    return { out, notes: [L('Amplatzer Piccolo ≥700 g bebeklerde onaylıdır; prematürede cihaz uzunluğu duktus uzunluğunu aşmamalı, aort ve LPA protrüzyonu kontrol edilmeli.', 'Amplatzer Piccolo is approved for infants ≥700 g; in prematures the device should not exceed ductal length, and aortic and LPA protrusion must be checked.'), L('Seçim duktus morfolojisine (Krichenko tipi) göre bireyselleştirilir.', 'Selection is individualised to ductal morphology (Krichenko type).')] };
  }
});

def({
  id: 'contrast', g: 'girisim', t: L('Kontrast madde ve böbrek', 'Contrast medium and kidney'),
  d: L('eGFR (çocukta Schwartz, erişkinde CKD-EPI 2021), Cigarroa maksimum dozu, mL/kg ve kontrast/eGFR oranı.', 'eGFR (Schwartz in children, CKD-EPI 2021 in adults), Cigarroa maximum dose, mL/kg and contrast/eGFR ratio.'),
  kw: 'kontrast nefropati egfr schwartz cigarroa doz ml/kg contrast nephropathy dose',
  r: ['schwartz09', 'inker21', 'cigarroa89', 'laskey07'],
  f: [N('w', L('Kilo', 'Weight'), 'kg', { p: 'w' }), N('h', L('Boy', 'Height'), 'cm', { p: 'h' }), N('age', L('Yaş', 'Age'), U.yr, { p: 'age' }), N('cr', L('Kreatinin', 'Creatinine'), 'mg/dL', { p: 'cr' }), N('vol', L('Kullanılan kontrast', 'Contrast used'), 'mL', { v: 90 })],
  run(v, D) {
    if (!K.all(v.w, v.cr) || v.cr <= 0) return {};
    const child = isN(v.age) && v.age < 18;
    const egfr = child ? (isN(v.h) ? K.schwartz(v.h, v.cr) : null) : (isN(v.age) ? K.ckdepi21(v.cr, v.age, D.sex) : null);
    const mk = isN(v.vol) ? v.vol / v.w : null;
    const ratio = K.all(v.vol, egfr) ? v.vol / egfr : null;
    const u = L('mL/dk/1,73 m²', 'mL/min/1.73 m²');
    return {
      out: [R(L('Kontrast', 'Contrast'), mk, 'mL/kg', 1, isN(mk) ? (mk > 6 ? GR('>6 mL/kg', 'hi') : mk > 4 ? GR('4–6 mL/kg', 'mid') : GR('≤4 mL/kg', 'ok')) : null),
        R('eGFR (' + (child ? 'Schwartz' : 'CKD-EPI 2021') + ')', egfr, u, 0),
        R(L('Kontrast / eGFR', 'Contrast / eGFR'), ratio, '', 2, isN(ratio) ? (ratio > 3.7 ? GR(L('>3,7', '>3.7'), 'hi') : GR(L('≤3,7', '≤3.7'), 'ok')) : null),
        R(L('Cigarroa üst sınırı (erişkin)', 'Cigarroa limit (adult)'), K.cigarroa(v.w, v.cr), 'mL', 0)],
      notes: [L('Pediatrik pratikte toplam kontrast için 4–6 mL/kg sıklıkla izlenir; kurum protokolünü esas alın.', 'In paediatric practice 4–6 mL/kg total contrast is commonly monitored; follow your institutional protocol.'), L('Kontrast/eGFR >3,7 erişkinde nefropati riskiyle ilişkilidir (Laskey 2007, kreatinin klirensiyle).', 'Contrast/eGFR >3.7 is associated with nephropathy risk in adults (Laskey 2007, using creatinine clearance).')]
    };
  }
});

def({
  id: 'heparin', g: 'girisim', t: L('Heparin: arteriyel girişim profilaksisi', 'Heparin: prophylaxis for arterial access'),
  d: L('CHEST 2012 pediatrik öneri: arteriyel kateterizasyonda 100 U/kg bolus UFH.', 'CHEST 2012 paediatric recommendation: 100 U/kg bolus of UFH for arterial catheterisation.'),
  kw: 'heparin act antikoagülasyon doz anticoagulation dose',
  r: ['monagle12'],
  f: [N('w', L('Kilo', 'Weight'), 'kg', { p: 'w' }), N('mx', L('Maksimum bolus', 'Maximum bolus'), 'U', { v: 5000 })],
  run(v) {
    if (!isN(v.w)) return {};
    const d100 = isN(v.mx) ? Math.min(100 * v.w, v.mx) : 100 * v.w, d50 = isN(v.mx) ? Math.min(50 * v.w, v.mx) : 50 * v.w;
    return { out: [R(L('100 U/kg bolus', '100 U/kg bolus'), d100, 'U', 0), R(L('50 U/kg bolus', '50 U/kg bolus'), d50, 'U', 0)], notes: [L('Girişim süresince ACT hedefi ve tekrar dozları kurum protokolüne göre belirlenir.', 'ACT targets and repeat doses during the procedure follow your institutional protocol.')] };
  }
});

/* ---------- Konjenital ---------- */
def({
  id: 'rtof', g: 'konjenital', t: L('Opere Fallot: pulmoner kapak replasmanı (PVR) endikasyonu', 'Repaired tetralogy: pulmonary valve replacement (PVR) indication'),
  d: L('2025 ACC/AHA ACHD (RVESVi >80 mL/m² ve diğer ölçütler) ve 2020 ESC ACHD ölçütleri.', '2025 ACC/AHA ACHD (RVESVi >80 mL/m² and other criteria) and 2020 ESC ACHD criteria.'),
  kw: 'fallot tof pvr pulmoner kapak replasmanı rvesvi rvedvi pulmoner yetersizlik tpvi tetralogy pulmonary valve replacement regurgitation',
  r: ['gurvitz25', 'baumgartner20'],
  f: [C('sym', L('Semptomatik', 'Symptomatic')), N('rf', L('PY regürjitan fraksiyonu (MR)', 'PR regurgitant fraction (CMR)'), '%', { v: 42 }), C('prMod', L('En az orta PY (MR yoksa)', 'At least moderate PR (if no CMR)')), C('prSev', L('Ağır PY', 'Severe PR')),
    N('rvsp', L('RV sistolik basınç', 'RV systolic pressure'), 'mmHg', { v: 38 }), N('ssp', L('Sistemik sistolik basınç', 'Systemic systolic pressure'), 'mmHg', { p: 'sbp' }), N('trv', L('TY hızı', 'TR velocity'), 'm/s', { v: 2.9 }),
    Hd(L('MR hacimleri', 'CMR volumes')), N('rvedvi', 'RVEDVi', 'mL/m²', { v: 168 }), N('rvesvi', 'RVESVi', 'mL/m²', { v: 86 }), N('rvef', 'RVEF', '%', { v: 49 }), N('lvef', 'LVEF', '%', { v: 58 }), N('rvedv', L('RVEDV (mutlak)', 'RVEDV (absolute)'), 'mL'), N('lvedv', L('LVEDV (mutlak)', 'LVEDV (absolute)'), 'mL'),
    Hd(L('Seyir', 'Course')), C('exDecl', L('Egzersiz kapasitesinde ilerleyici/objektif azalma', 'Progressive/objective decline in exercise capacity')), C('vfProg', L('Ventrikül fonksiyonunda ilerleyici azalma', 'Progressive decline in ventricular function')), C('trProg', L('TY\'de en az orta düzeye ilerleme', 'Progression of TR to at least moderate'))],
  run(v) {
    const t = K.rtof(v);
    const best = t.R.filter(r => r.met).sort((a, b) => K.RANK[b.cls] - K.RANK[a.cls])[0];
    const out = [T(L('Öneri', 'Recommendation'), best ? 'PVR ' + (K.RANK[best.cls] >= 4 ? L('endike', 'indicated') : L('makul / düşünülmeli', 'reasonable / should be considered')) : L('Ölçüt karşılanmıyor', 'No criterion met'), best ? GR(best.src + ' ' + clsLbl(best.cls), flagCls(best.cls)) : GR(L('İzlem', 'Follow-up'), 'ok')),
      T(L('Pulmoner kapak disfonksiyonu', 'Pulmonary valve dysfunction'), t.dys ? L('Var (≥ orta PY ya da RVSB >2/3 sistemik)', 'Present (≥ moderate PR or RVSP >2/3 systemic)') : L('Yok / belirsiz', 'Absent / unclear')),
      R(L('RVSB / sistemik', 'RVSP / systemic'), t.ratio, '', 2), R('RVEDV / LVEDV', t.lrv, '', 2),
      T(L('ACC/AHA ölçüt sayısı', 'ACC/AHA criteria count'), t.n + ' / 5: ' + (t.crit.filter(c => c[1]).map(c => c[0]).join('; ') || L('yok', 'none')))];
    return { out, below: findingsHTML(t.R), notes: [L('Ağır PY için MR regürjitan fraksiyonu ≥%40 kabul edildi (kurum ölçütünüze göre değiştirin).', 'Severe PR is taken as CMR regurgitant fraction ≥40% (adjust to your institutional criterion).'), L('ACC/AHA 2025 ölçüt listesi kılavuz algoritmasından özetlendi; listede ek maddeler olabilir, tam algoritmayı kılavuzdan doğrulayın.', 'The ACC/AHA 2025 criteria list is summarised from the guideline algorithm; it may contain further items, so confirm against the full algorithm.'), L('Uygun anatomide transkateter pulmoner kapak (TPVI) cerrahiye alternatiftir; koroner kompresyon testi zorunludur.', 'In suitable anatomy transcatheter pulmonary valve implantation (TPVI) is an alternative to surgery; coronary compression testing is mandatory.')] };
  }
});

def({
  id: 'shunt', g: 'konjenital', t: L('Şant lezyonlarında kapatılabilirlik (ASD, VSD, PDA)', 'Operability of shunt lesions (ASD, VSD, PDA)'),
  d: L('ESC/ERS 2022 PVR eşikleri, 2025 ACC/AHA ACHD (ASD) ve AHA/ATS 2015 pediatrik PVRi–Rp/Rs ölçütleri.', 'ESC/ERS 2022 PVR thresholds, 2025 ACC/AHA ACHD (ASD) and AHA/ATS 2015 paediatric PVRi–Rp/Rs criteria.'),
  kw: 'asd vsd pda kapatma operabilite eisenmenger pvr pvri rp/rs closure operability',
  r: ['humbert22', 'gurvitz25', 'abman15', 'baumgartner20'],
  f: [S('lesion', L('Lezyon', 'Lesion'), [['asd', 'ASD'], ['vsd', 'VSD'], ['pda', 'PDA']]), N('qpqs', 'Qp/Qs', '', { v: 2.1 }), N('pvr', 'PVR', 'WU', { v: 2.6 }), N('pvri', 'PVRi', 'WU·m²', { v: 4.6 }), N('rprs', 'Rp/Rs', '', { v: 0.17 }), C('eis', L('Eisenmenger fizyolojisi / efor desatürasyonu', 'Eisenmenger physiology / exercise desaturation')), C('tx', L('PAH tedavisiyle PVR <5 WU\'ye indi', 'PVR fell to <5 WU on PAH therapy'))],
  run(v) {
    const Lst = K.shunt({ pvr: v.pvr, pvri: v.pvri, rprs: v.rprs, qpqs: v.qpqs, lesion: v.lesion, eis: v.eis, txDrop: v.tx });
    if (!Lst.length) return {};
    const best = Lst.filter(r => r.met).sort((a, b) => K.RANK[b.cls] - K.RANK[a.cls])[0];
    const neg = Lst.some(r => r.met && r.cls === 'III');
    const out = [T(L('Değerlendirme', 'Assessment'), neg ? L('Kapatma önerilmez', 'Closure not recommended') : best ? L('Kapatma lehine', 'Favours closure') : L('Bireysel değerlendirme', 'Individual assessment'), neg ? GR(L('Sınıf III', 'Class III'), 'hi') : best ? GR(best.src + ' ' + clsLbl(best.cls), 'ok') : GR(L('Ek test (AVT)', 'Further testing (AVT)'), 'mid'))];
    return { out, below: findingsHTML(Lst), notes: [L('Yüksek akımda PVR düşük hesaplanabilir; kararı Qp/Qs, Rp/Rs, AVT yanıtı ve klinikle birlikte verin.', 'At high flow PVR may be underestimated; decide together with Qp/Qs, Rp/Rs, AVT response and the clinical picture.')] };
  }
});

def({
  id: 'vsdpda', g: ['konjenital', 'basinc'], t: L('VSD / PDA gradyanından RV ve PA basıncı', 'RV and PA pressure from VSD / PDA gradients'),
  d: L('RVSB = sistolik KB − 4·V²(VSD). PASB = sistolik KB − 4·V²(PDA sistolik); PADB = diyastolik KB − 4·V²(PDA diyastol sonu).', 'RVSP = systolic BP − 4·V²(VSD). PASP = systolic BP − 4·V²(PDA systolic); PADP = diastolic BP − 4·V²(PDA end-diastolic).'),
  kw: 'vsd pda gradyan rv basıncı pa basıncı restriktif gradient rv pressure pa pressure restrictive',
  r: ['lopez10'],
  f: [N('sbp', L('Sistolik KB', 'Systolic BP'), 'mmHg', { p: 'sbp' }), N('dbp', L('Diyastolik KB', 'Diastolic BP'), 'mmHg', { p: 'dbp' }), N('vv', L('VSD pik hızı (soldan sağa)', 'VSD peak velocity (left-to-right)'), 'm/s', { v: 4.6 }), N('pv', L('PDA sistolik pik hızı', 'PDA systolic peak velocity'), 'm/s'), N('pd', L('PDA diyastol sonu hızı', 'PDA end-diastolic velocity'), 'm/s')],
  run(v) {
    const out = [];
    if (K.all(v.sbp, v.vv)) { const r = v.sbp - K.bern(v.vv); out.push(R(L('RV sistolik basıncı', 'RV systolic pressure'), r, 'mmHg', 0, r / v.sbp < 0.5 ? GR(L('<%50 sistemik', '<50% systemic'), 'ok') : GR(L('≥%50 sistemik', '≥50% systemic'), 'hi')), R(L('VSD gradyanı', 'VSD gradient'), K.bern(v.vv), 'mmHg', 0)); }
    if (K.all(v.sbp, v.pv)) out.push(R(L('PA sistolik basıncı (PDA)', 'PA systolic pressure (PDA)'), v.sbp - K.bern(v.pv), 'mmHg', 0));
    if (K.all(v.dbp, v.pd)) out.push(R(L('PA diyastolik basıncı (PDA)', 'PA diastolic pressure (PDA)'), v.dbp - K.bern(v.pd), 'mmHg', 0));
    return { out, notes: [L('LVOT ya da aort darlığı varsa kol KB yerine LV sistolik basıncı kullanılmalıdır.', 'With LVOT or aortic obstruction, use the LV systolic pressure instead of arm BP.')] };
  }
});

def({
  id: 'fontan', g: 'konjenital', t: L('Glenn / Fontan adaylığı: hemodinamik kontrol listesi', 'Glenn / Fontan candidacy: haemodynamic checklist'),
  d: L('Tarihsel Choussat ölçütlerinin hemodinamik bileşenleri; güncel pratikte daha esnek uygulanır.', 'Haemodynamic components of the historical Choussat criteria; applied more flexibly in current practice.'),
  kw: 'fontan glenn tcpc choussat tek ventrikül pa basıncı pvri single ventricle',
  r: ['nakata84', 'choussat77'],
  f: [N('mpap', L('PA ortalama', 'PA mean'), 'mmHg', { v: 13 }), N('pvri', 'PVRi', 'WU·m²', { v: 2.1 }), N('edp', L('Ventrikül diyastol sonu basıncı', 'Ventricular end-diastolic pressure'), 'mmHg', { v: 9 }), N('nk', L('Nakata indeksi', 'Nakata index'), 'mm²/m²', { v: 260 }), N('ef', L('Sistemik ventrikül EF', 'Systemic ventricular EF'), '%', { v: 58 }), C('avvr', L('Orta–ağır AV kapak yetersizliği', 'Moderate–severe AV valve regurgitation'))],
  run(v) {
    const Lc = [[L('oPAB ≤15 mmHg', 'mPAP ≤15 mmHg'), v.mpap, x => x <= 15], [L('PVRi <4 WU·m² (Choussat)', 'PVRi <4 WU·m² (Choussat)'), v.pvri, x => x < 4], [L('Ventrikül EDP ≤12 mmHg', 'Ventricular EDP ≤12 mmHg'), v.edp, x => x <= 12], ['Nakata ≥250 mm²/m²', v.nk, x => x >= 250], [L('EF ≥%55 (Choussat: >%60)', 'EF ≥55% (Choussat: >60%)'), v.ef, x => x >= 55]];
    const ok = Lc.filter(x => isN(x[1]) && x[2](x[1])).length, all = Lc.filter(x => isN(x[1])).length;
    const out = [R(L('Karşılanan ölçüt', 'Criteria met'), ok + ' / ' + all, '', 0, ok === all && !v.avvr ? GR(L('Uygun profil', 'Favourable profile'), 'ok') : GR(L('Risk faktörü var', 'Risk factor present'), 'mid'))];
    Lc.forEach(x => { if (isN(x[1])) out.push(T(x[0], x[2](x[1]) ? L('Evet', 'Yes') : L('Hayır', 'No'), x[2](x[1]) ? null : GR(L('Dikkat', 'Caution'), 'mid'))); });
    if (v.avvr) out.push(T(L('AV kapak yetersizliği', 'AV valve regurgitation'), L('Orta–ağır', 'Moderate–severe'), GR(L('Risk', 'Risk'), 'hi')));
    return { out, notes: [L('EDP ≤12 mmHg ve Nakata ≥250 mm²/m² sık kullanılan pratik eşiklerdir; kılavuz düzeyinde kesin değerler değildir.', 'EDP ≤12 mmHg and Nakata ≥250 mm²/m² are commonly used practical thresholds, not guideline-level values.')] };
  }
});
