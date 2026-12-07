/* EkoKat — hesap çekirdeği (saf fonksiyonlar, DOM yok). İki dilli: sayfa dili 'en' ise İngilizce.
   Tüm eşikler ve denklemler kaynaklarıyla birlikte arayüzde gösterilir. */
(function (root) {
  'use strict';
  const K = {};
  K.EN = typeof document !== 'undefined' && !!document.documentElement && document.documentElement.lang === 'en';
  const L = (tr, en) => K.EN ? en : tr;
  K.L = L;
  const PI = Math.PI, ln = Math.log;
  const sq = x => x * x;
  const isN = x => typeof x === 'number' && isFinite(x);
  K.isN = isN;
  K.all = (...a) => a.every(isN);

  /* ---------------- Vücut ölçüleri ---------------- */
  K.bsa = {
    haycock: (w, h) => 0.024265 * Math.pow(w, 0.5378) * Math.pow(h, 0.3964),
    mosteller: (w, h) => Math.sqrt(w * h / 3600),
    dubois: (w, h) => 0.007184 * Math.pow(w, 0.425) * Math.pow(h, 0.725)
  };
  K.bmi = (w, h) => w / sq(h / 100);
  K.csa = dmm => PI * sq(dmm / 20);          // çap mm → alan cm²
  K.csaMM = dmm => PI * sq(dmm / 2);         // çap mm → alan mm²

  /* ---------------- Temel akım / basınç ---------------- */
  K.bern = v => 4 * v * v;
  K.bernMod = (v2, v1) => 4 * (v2 * v2 - v1 * v1);
  K.o2ct = (hb, sat, po2) => 1.36 * hb * sat / 100 + (isN(po2) ? 0.0031 * po2 : 0);   // mL O2/dL
  K.flamm = (svc, ivc) => (3 * svc + ivc) / 4;
  // LaFarge & Miettinen 1970 — mL/dk/m², 3–40 yaş
  K.vo2LaFarge = (age, sex, hr) => 138.1 - (sex === 'F' ? 17.04 : 11.49) * ln(age) + 0.378 * hr;
  // Seckeler 2015 — mL/dk/m²; yaş (yıl), ağırlık (kg), tek ventrikül ve kritik hastalık 0/1
  K.vo2Seckeler = (age, w, sv, crit) => 242.1 + 9.7 * ln(age) - 34 * ln(w) - (sv ? 9.6 : 0) - (crit ? 11.2 : 0);
  K.fick = (vo2, ca, cv) => vo2 / ((ca - cv) * 10);                                 // L/dk

  /* ---------------- PHN z-skorları (Lopez 2017) ----------------
     z = (X / VYA^α − ortalama) / SD ; VYA Haycock. f: girişi model birimine çeviren katsayı. */
  const ph = (tr, en, u, a, m, s, f) => ({ l: L(tr, en), u, a, m, s, f });
  K.PHN = {
    MVAP: ph('Mitral anulus (AP, PLAX)', 'Mitral annulus (AP, PLAX)', 'mm', 0.50, 2.31, 0.24, 0.1),
    MVLAT: ph('Mitral anulus (lateral, A4C)', 'Mitral annulus (lateral, A4C)', 'mm', 0.50, 2.23, 0.22, 0.1),
    TVAP: ph('Triküspit anulus (AP)', 'Tricuspid annulus (AP)', 'mm', 0.50, 2.36, 0.28, 0.1),
    TVLAT: ph('Triküspit anulus (lateral, A4C)', 'Tricuspid annulus (lateral, A4C)', 'mm', 0.50, 2.36, 0.29, 0.1),
    ANN: ph('Aort anulusu', 'Aortic annulus', 'mm', 0.50, 1.48, 0.14, 0.1),
    ROOT: ph('Aort kökü (Valsalva sinüsü)', 'Aortic root (sinuses of Valsalva)', 'mm', 0.50, 2.06, 0.18, 0.1),
    STJ: ph('Sinotübüler bileşke', 'Sinotubular junction', 'mm', 0.50, 1.69, 0.16, 0.1),
    AAO: ph('Asendan aorta', 'Ascending aorta', 'mm', 0.50, 1.79, 0.18, 0.1),
    ARCHPROX: ph('Transvers arkus, proksimal', 'Transverse arch, proximal', 'mm', 0.50, 1.53, 0.23, 0.1),
    ARCHDIST: ph('Transvers arkus, distal', 'Transverse arch, distal', 'mm', 0.50, 1.36, 0.19, 0.1),
    ISTH: ph('Aort istmusu', 'Aortic isthmus', 'mm', 0.50, 1.25, 0.18, 0.1),
    MPA: ph('Ana pulmoner arter', 'Main pulmonary artery', 'mm', 0.50, 1.82, 0.24, 0.1),
    RPA: ph('Sağ pulmoner arter', 'Right pulmonary artery', 'mm', 0.50, 1.07, 0.18, 0.1),
    LPA: ph('Sol pulmoner arter', 'Left pulmonary artery', 'mm', 0.50, 1.10, 0.18, 0.1),
    PVSAX: ph('Pulmoner anulus (PSAX)', 'Pulmonary annulus (PSAX)', 'mm', 0.50, 1.91, 0.24, 0.1),
    PVLAX: ph('Pulmoner anulus (PLAX)', 'Pulmonary annulus (PLAX)', 'mm', 0.50, 2.01, 0.28, 0.1),
    LVEDD: ph('LV diyastol sonu çapı', 'LV end-diastolic diameter', 'mm', 0.45, 3.89, 0.33, 0.1),
    LVST: ph('İVS kalınlığı (diyastol)', 'IVS thickness (diastole)', 'mm', 0.40, 0.58, 0.09, 0.1),
    LVPWT: ph('LV arka duvar (diyastol)', 'LV posterior wall (diastole)', 'mm', 0.40, 0.57, 0.09, 0.1),
    MVA: ph('Mitral kapak alanı', 'Mitral valve area', 'cm²', 1.00, 4.06, 0.68, 1),
    TVA: ph('Triküspit kapak alanı', 'Tricuspid valve area', 'cm²', 1.00, 4.39, 0.83, 1),
    LVEDV: ph('LV diyastol sonu hacmi (5/6·A·L)', 'LV end-diastolic volume (5/6·A·L)', 'mL', 1.30, 62.02, 11.94, 1),
    LVM: ph('LV kitlesi (5/6·A·L yöntemi)', 'LV mass (5/6·A·L method)', 'g', 1.25, 53.02, 9.06, 1),
    LMCA: ph('Sol ana koroner', 'Left main coronary', 'mm', 0.45, 2.95, 0.57, 1),
    LAD: ph('LAD (proksimal)', 'LAD (proximal)', 'mm', 0.45, 1.90, 0.34, 1),
    RCA: ph('RCA (proksimal)', 'RCA (proximal)', 'mm', 0.45, 2.32, 0.55, 1)
  };
  K.phnZ = (key, x, bsa) => { const p = K.PHN[key]; return (x * p.f / Math.pow(bsa, p.a) - p.m) / p.s; };
  K.phnAt = (key, z, bsa) => { const p = K.PHN[key]; return (p.m + z * p.s) * Math.pow(bsa, p.a) / p.f; };

  /* ---------------- Detroit z-skorları (Pettersen 2008, Tablo 2) ----------------
     ln(ŷ, cm) = b0 + b1·VYA + b2·VYA² + b3·VYA³ ; z = (ln(ölçüm, cm) − ln ŷ) / √MSE. Anahtarlar PHN panel anahtarlarıyla eşlenir.
     Katsayılar iki bağımsız açık kaynak uygulamayla (Echo-Z, Clinica) çapraz kontrol edildi. */
  K.DET = {
    MVLAT: [-0.271, 2.446, -1.700, 0.425, 0.022], TVLAT: [-0.164, 2.341, -1.596, 0.387, 0.036],
    ANN: [-0.874, 2.708, -1.841, 0.452, 0.010], ROOT: [-0.500, 2.537, -1.707, 0.420, 0.012], STJ: [-0.759, 2.643, -1.797, 0.442, 0.018],
    ARCHPROX: [-0.790, 3.020, -2.484, 0.712, 0.023], ARCHDIST: [-0.976, 2.469, -1.746, 0.445, 0.026], ISTH: [-1.072, 2.539, -1.627, 0.368, 0.027],
    PVSAX: [-0.761, 2.774, -1.808, 0.436, 0.023], MPA: [-0.707, 2.746, -1.807, 0.424, 0.024], RPA: [-1.360, 3.394, -2.508, 0.660, 0.027], LPA: [-1.348, 2.884, -1.954, 0.466, 0.028],
    LVEDD: [0.105, 2.859, -2.119, 0.552, 0.010], LVST: [-1.242, 1.272, -0.762, 0.208, 0.046], LVPWT: [-1.586, 1.849, -1.188, 0.313, 0.037]
  };
  const detLn = (c, b) => c[0] + c[1] * b + c[2] * b * b + c[3] * b * b * b;
  K.detZ = (key, mm, bsa) => { const c = K.DET[key]; return c && mm > 0 ? (Math.log(mm / 10) - detLn(c, bsa)) / Math.sqrt(c[4]) : null; };
  K.detAt = (key, z, bsa) => { const c = K.DET[key]; return c ? 10 * Math.exp(detLn(c, bsa) + z * Math.sqrt(c[4])) : null; };

  /* ---------------- Kampmann 2000 (Heart 83:667) — M-mod, Tablo 1 (2–4 kg, kiloya göre) ve Tablo 2 (VYA DuBois 0,25–2,0) ----------------
     Her satır [ortalama − 2SD, ortalama, ortalama + 2SD] mm; satırlar arası doğrusal ara değer. z ortalamanın altında ve üstünde ayrı SD ile. */
  K.KAMP = {
    bsa: [0.25, 0.275, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7, 0.8, 0.9, 1.0, 1.1, 1.2, 1.3, 1.4, 1.5, 1.75, 2.0], wt: [2.0, 2.5, 3.0, 3.5, 4.0],
    LVEDD: { b: [[16.4, 20.0, 23.6], [17.0, 21.2, 25.4], [18.0, 22.9, 25.8], [19.0, 23.6, 27.2], [21.0, 26.0, 31.0], [22.0, 27.1, 32.1], [23.4, 29.0, 34.6], [25.6, 31.0, 36.4], [26.0, 31.6, 37.2], [27.2, 33.2, 39.2], [27.4, 33.9, 40.4], [29.6, 35.8, 42.0], [31.0, 37.1, 43.2], [31.7, 38.5, 45.3], [32.5, 39.4, 46.3], [35.5, 41.7, 47.9], [35.8, 42.4, 49.0], [37.3, 43.3, 49.3], [39.0, 45.4, 51.8], [36.8, 46.8, 54.8], [45.4, 53.4, 61.4]],
      w: [[15.0, 17.1, 19.2], [15.0, 18.1, 21.1], [15.1, 18.2, 21.3], [15.4, 18.8, 22.2], [16.5, 19.9, 23.3]] },
    LVST: { b: [[2.4, 3.8, 5.2], [2.4, 3.8, 5.2], [2.5, 3.9, 5.3], [2.5, 3.9, 5.3], [2.6, 4.1, 5.6], [2.6, 4.2, 5.8], [2.7, 4.3, 5.9], [3.1, 4.6, 6.1], [3.3, 4.8, 6.3], [3.3, 4.8, 6.3], [3.5, 5.0, 6.5], [3.6, 5.2, 6.8], [3.8, 5.6, 7.4], [4.0, 5.8, 7.6], [4.3, 6.2, 8.1], [4.7, 6.5, 8.3], [4.8, 6.6, 8.4], [4.9, 6.7, 8.5], [5.2, 7.4, 9.6], [5.6, 8.0, 10.4], [6.8, 9.3, 11.8]],
      w: [[2.1, 3.5, 4.7], [2.1, 3.5, 4.7], [2.3, 3.6, 4.9], [2.3, 3.7, 5.1], [2.4, 3.8, 5.2]] },
    LVPWT: { b: [[2.6, 3.6, 4.6], [2.7, 3.8, 4.9], [2.8, 4.1, 5.4], [2.8, 4.1, 5.4], [2.9, 4.2, 5.5], [3.1, 4.6, 6.1], [3.1, 4.6, 6.1], [3.3, 4.8, 6.3], [3.3, 4.8, 6.3], [3.4, 4.9, 6.4], [3.5, 5.2, 6.9], [3.6, 5.7, 7.8], [3.7, 5.9, 8.1], [3.7, 5.9, 8.1], [3.9, 6.3, 8.7], [4.0, 6.6, 9.2], [4.3, 6.9, 9.5], [4.3, 6.9, 9.5], [4.9, 7.7, 10.5], [5.1, 8.1, 11.1], [5.1, 8.1, 11.1]],
      w: [[1.9, 2.7, 3.5], [2.2, 3.2, 4.2], [2.4, 3.5, 4.6], [2.5, 3.6, 4.7], [2.6, 3.7, 4.8]] },
    ROOT: { b: [[8.0, 10.4, 12.8], [8.6, 11.1, 13.6], [9.0, 11.3, 13.6], [10.0, 12.0, 14.0], [10.9, 12.9, 14.9], [11.9, 14.1, 16.3], [12.2, 14.9, 17.7], [12.6, 15.2, 17.8], [12.8, 15.6, 18.4], [13.2, 16.2, 19.2], [13.5, 16.9, 20.3], [14.5, 17.9, 21.3], [15.1, 18.7, 22.3], [16.3, 19.9, 23.5], [17.5, 20.9, 24.3], [17.5, 21.0, 24.5], [17.5, 21.7, 25.9], [17.9, 22.7, 27.5], [18.2, 23.6, 29.0], [18.2, 24.4, 30.6], [23.0, 27.4, 31.8]],
      w: [[6.9, 8.2, 9.5], [7.4, 8.8, 10.2], [7.5, 9.1, 10.7], [7.5, 9.3, 11.1], [7.6, 9.6, 11.6]] },
  };
  const kInt = (xs, rows, x) => {
    if (x < xs[0] || x > xs[xs.length - 1]) return null;
    let i = 0; while (i < xs.length - 2 && x > xs[i + 1]) i++;
    const t = (x - xs[i]) / (xs[i + 1] - xs[i]);
    return [0, 1, 2].map(j => rows[i][j] + t * (rows[i + 1][j] - rows[i][j]));
  };
  /* bsaD: DuBois VYA; w: kilo. VYA <0,25 ve kilo 2–4 kg ise Tablo 1 kullanılır. */
  K.kampRow = (key, bsaD, w) => {
    const T = K.KAMP[key]; if (!T || !isFinite(bsaD)) return null;
    if (bsaD < 0.25 && isFinite(w) && w >= 2 && w <= 4) { const r = kInt(K.KAMP.wt, T.w, w); return r && { r, by: 'w' }; }
    const r = kInt(K.KAMP.bsa, T.b, bsaD); return r && { r, by: 'bsa' };
  };
  K.kampZ = (key, mm, bsaD, w) => { const o = K.kampRow(key, bsaD, w); if (!o || !(mm > 0)) return null; const [lo, m, hi] = o.r; return mm >= m ? (mm - m) / ((hi - m) / 2) : (mm - m) / ((m - lo) / 2); };
  K.kampAt = (key, z, bsaD, w) => { const o = K.kampRow(key, bsaD, w); if (!o) return null; const [lo, m, hi] = o.r; return z >= 0 ? m + z * (hi - m) / 2 : m + z * (m - lo) / 2; };

  /* ---------------- Cantinotti 2017 (J Cardiol 69:208), Tablo 4 ----------------
     ln(y, mm) = a + b·ln(VYA Haycock); z = (ln ölçüm − (a + b·ln VYA)) / SEE. 0–17 yaş, VYA 0,12–2,12 m². */
  K.CAN = {
    TVLAT: [3.187, 0.466, 0.140], MVLAT: [3.161, 0.471, 0.087], ANN: [2.750, 0.515, 0.088], ROOT: [3.051, 0.481, 0.092], STJ: [2.797, 0.512, 0.098],
    AAO: [2.949, 0.486, 0.096], ARCHPROX: [2.742, 0.515, 0.121], ARCHDIST: [2.572, 0.521, 0.124], ISTH: [2.356, 0.550, 0.146],
    PVLAX: [2.908, 0.538, 0.113], MPA: [2.945, 0.489, 0.112], RPA: [2.397, 0.558, 0.145], LPA: [2.383, 0.569, 0.159]
  };
  K.canZ = (key, mm, bsa) => { const c = K.CAN[key]; return c && mm > 0 && bsa > 0 ? (Math.log(mm) - (c[0] + c[1] * Math.log(bsa))) / c[2] : null; };
  K.canAt = (key, z, bsa) => { const c = K.CAN[key]; return c && bsa > 0 ? Math.exp(c[0] + c[1] * Math.log(bsa) + z * c[2]) : null; };

  /* ---------------- Boston koroner z (McCrindle 2007), cm ---------------- */
  K.BOS = {
    LMCA: [0.31747, 0.36008, -0.02887, 0.03040, 0.01514],
    LAD: [0.26108, 0.37893, -0.02852, 0.01465, 0.01996],
    RCA: [0.26117, 0.39992, -0.02756, 0.02407, 0.01597]
  };
  K.bosMean = (key, bsa) => { const c = K.BOS[key]; return c[0] * Math.pow(bsa, c[1]) + c[2]; };
  K.bosSD = (key, bsa) => { const c = K.BOS[key]; return c[3] + c[4] * bsa; };
  K.bosZ = (key, dmm, bsa) => (dmm / 10 - K.bosMean(key, bsa)) / K.bosSD(key, bsa);

  // AHA 2017 Kawasaki sınıflaması (z ve mutlak çap)
  K.kawasaki = (z, dmm) => {
    if (!isN(z)) return null;
    if ((isN(dmm) && dmm >= 8) || z >= 10) return { c: L('Büyük / dev anevrizma', 'Large / giant aneurysm'), f: 'hi' };
    if (z >= 5) return { c: L('Orta anevrizma', 'Medium aneurysm'), f: 'hi' };
    if (z >= 2.5) return { c: L('Küçük anevrizma', 'Small aneurysm'), f: 'hi' };
    if (z >= 2) return { c: L('Yalnız dilatasyon', 'Dilation only'), f: 'mid' };
    return { c: L('Tutulum yok', 'No involvement'), f: 'ok' };
  };

  /* ---------------- Aort kökü z (Devereux 2012, ≥15 yaş) ---------------- */
  K.devRoot = (dmm, age, bsaDB, sex) => {
    const pred = 2.423 + 0.009 * age + 0.461 * bsaDB - 0.267 * (sex === 'F' ? 2 : 1);
    return { pred: pred * 10, z: (dmm / 10 - pred) / 0.261, ul: (pred + 2 * 0.261) * 10 };
  };
  K.devRootH = (dmm, age, hcm, sex) => {
    const pred = 1.519 + 0.010 * age + 0.010 * hcm - 0.247 * (sex === 'F' ? 2 : 1);
    return { pred: pred * 10, z: (dmm / 10 - pred) / 0.215, ul: (pred + 2 * 0.215) * 10 };
  };

  /* ---------------- Kapak şiddet derecelendirme ---------------- */
  const G = (g, f) => ({ g, f });
  const MILD = G(L('Hafif', 'Mild'), 'ok'), MOD = G(L('Orta', 'Moderate'), 'mid'), SEV = G(L('Ağır', 'Severe'), 'hi');
  const SIG = (t, e) => G(L('Anlamlı ' + t, 'Significant ' + e), 'hi'), NSIG = G(L('Anlamlı değil', 'Not significant'), 'ok');
  K.gr = {
    asV: v => v >= 4 ? SEV : v >= 3 ? MOD : v >= 2.6 ? MILD : G(L('Skleroz / normal', 'Sclerosis / normal'), 'ok'),
    asMG: g => g >= 40 ? SEV : g >= 20 ? MOD : MILD,
    asAVA: a => a < 1 ? SEV : a <= 1.5 ? MOD : MILD,
    asAVAi: a => a < 0.6 ? SEV : a <= 0.85 ? MOD : MILD,
    asDVI: d => d < 0.25 ? SEV : d <= 0.5 ? MOD : MILD,
    msMVA: a => a <= 1 ? G(L('Çok ağır (≤1,0)', 'Very severe (≤1.0)'), 'hi') : a <= 1.5 ? G(L('Ağır / klinik anlamlı (≤1,5)', 'Severe / clinically significant (≤1.5)'), 'hi') : G(L('Hafif–orta (>1,5)', 'Mild–moderate (>1.5)'), 'ok'),
    msMG: g => g > 10 ? SEV : g >= 5 ? MOD : MILD,
    msPHT: t => t >= 220 ? G(L('Çok ağır (≥220 ms)', 'Very severe (≥220 ms)'), 'hi') : t >= 150 ? G(L('Ağır (≥150 ms)', 'Severe (≥150 ms)'), 'hi') : MILD,
    psV: v => v > 4 ? SEV : v >= 3 ? MOD : MILD,
    tsMG: g => g >= 5 ? SIG('(≥5)', '(≥5)') : NSIG,
    tsA: a => a <= 1 ? SIG('(≤1,0)', '(≤1.0)') : NSIG,
    tsPHT: t => t >= 190 ? SIG('(≥190 ms)', '(≥190 ms)') : NSIG
  };
  // ASE 2017 yetersizlik eşikleri: [orta alt sınır, ağır alt sınır]
  K.RG = {
    AR: { eroa: [0.10, 0.30], rvol: [30, 60], rf: [30, 50], vc: [0.3, 0.61] },
    MR: { eroa: [0.20, 0.40], rvol: [30, 60], rf: [30, 50], vc: [0.3, 0.7] },
    TR: { eroa: [0.20, 0.40], rvol: [30, 45], vc: [0.3, 0.7] },
    PR: { rf: [20, 40.01] }
  };
  K.rgGrade = (les, key, x) => {
    const t = K.RG[les] && K.RG[les][key];
    if (!t || !isN(x)) return null;
    return x >= t[1] ? SEV : x >= t[0] ? MOD : MILD;
  };

  /* ---------------- LV ---------------- */
  K.teich = D => 7 / (2.4 + D) * D * D * D;
  K.lvMass = (ivs, lvid, pw) => 0.8 * 1.04 * (Math.pow(ivs + lvid + pw, 3) - Math.pow(lvid, 3)) + 0.6;
  K.alSingle = (a, l) => 0.85 * a * a / l;
  K.alBullet = (a, l) => 5 / 6 * a * l;

  /* ---------------- Basınç tahminleri ---------------- */
  K.rapIVC = (dmm, col) => (dmm <= 21 && col > 50) ? { v: 3, r: '0–5' } : (dmm > 21 && col < 50) ? { v: 15, r: '10–20' } : { v: 8, r: '5–10' };
  K.pvrAbbas = (trv, vti) => 10 * trv / vti + 0.16;
  K.mpapChemla = s => 0.61 * s + 2;
  K.mpapMahan = at => 79 - 0.45 * at;
  K.pcwpEe = r => 1.24 * r + 1.9;
  K.pcwpCMM = (E, vp) => 5.27 * E / vp + 4.6;
  K.phProb = (trv, cats) => {
    const other = cats >= 2;
    const lo = { c: L('Düşük', 'Low'), f: 'ok' }, mid = { c: L('Orta', 'Intermediate'), f: 'mid' }, hi = { c: L('Yüksek', 'High'), f: 'hi' };
    if (!isN(trv) || trv <= 2.8) return other ? mid : lo;
    if (trv <= 3.4) return other ? hi : mid;
    return hi;
  };

  /* ---------------- Böbrek / kontrast ---------------- */
  K.schwartz = (hcm, scr) => 0.413 * hcm / scr;
  K.ckdepi21 = (scr, age, sex) => {
    const f = sex === 'F', k = f ? 0.7 : 0.9, a = f ? -0.241 : -0.302;
    return 142 * Math.pow(Math.min(scr / k, 1), a) * Math.pow(Math.max(scr / k, 1), -1.2) * Math.pow(0.9938, age) * (f ? 1.012 : 1);
  };
  K.cigarroa = (w, scr) => Math.min(5 * w / scr, 300);

  /* ---------------- Girişim ---------------- */
  K.nakata = (r, l, bsa) => (K.csaMM(r) + K.csaMM(l)) / bsa;
  K.mcgoon = (r, l, dao) => (r + l) / dao;
  K.dblBalloon = (d1, d2) => (d1 + d2 + PI * (d1 / 2 + d2 / 2)) / PI;
  K.inoue = hcm => Math.round(hcm / 10) + 10;
  K.gorlinAV = (coL, hr, sep, mg) => coL * 1000 / (hr * sep * 44.3 * Math.sqrt(mg));
  K.gorlinMV = (coL, hr, dfp, mg) => coL * 1000 / (hr * dfp * 37.7 * Math.sqrt(mg));
  K.hakki = (coL, g) => coL / Math.sqrt(g);

  /* ---------------- Kateter hemodinami paneli ---------------- */
  K.hemo = function (I) {
    const o = { warn: [] };
    const S = I.sat || {}, Po = I.po2 || {}, P = I.p || {}, hb = I.hb;
    const ct = (s, p) => (isN(s) && isN(hb)) ? K.o2ct(hb, s, p) : null;
    let mv = S.mv;
    if (!isN(mv)) mv = (isN(S.svc) && isN(S.ivc)) ? K.flamm(S.svc, S.ivc) : (isN(S.svc) ? S.svc : null);
    let pa = S.pa;
    if (I.circ === 'glenn' && !isN(pa)) pa = S.svc;
    o.mv = mv; o.pa = pa;
    o.cAo = ct(S.ao, Po.ao); o.cMv = ct(mv); o.cPa = ct(pa, Po.pa); o.cPv = ct(S.pv, Po.pv);
    const vo2 = I.vo2;
    const q = (ca, cv) => (isN(vo2) && isN(ca) && isN(cv) && ca - cv > 0) ? vo2 / ((ca - cv) * 10) : null;
    o.Qp = q(o.cPv, o.cPa); o.Qs = q(o.cAo, o.cMv); o.Qep = q(o.cPv, o.cMv);
    if (isN(o.cPv) && isN(o.cPa) && o.cPv - o.cPa <= 0) o.warn.push(L('PV ile PA içerik farkı ≤0: Qp hesaplanamaz; PV satürasyonunu kontrol edin.', 'PV–PA content difference ≤0: Qp cannot be calculated; check the PV saturation.'));
    if (isN(o.cAo) && isN(o.cMv) && o.cAo - o.cMv <= 0) o.warn.push(L('Sistemik arter ile miks venöz içerik farkı ≤0: Qs hesaplanamaz.', 'Systemic arterial–mixed venous content difference ≤0: Qs cannot be calculated.'));
    if (isN(S.ao) && isN(mv) && isN(S.pv) && isN(pa) && S.pv - pa > 0) o.QpQsSat = (S.ao - mv) / (S.pv - pa);
    o.QpQs = (isN(o.Qp) && isN(o.Qs)) ? o.Qp / o.Qs : null;
    if (isN(o.Qp) && isN(o.Qep)) o.LR = o.Qp - o.Qep;
    if (isN(o.Qs) && isN(o.Qep)) o.RL = o.Qs - o.Qep;
    const b = I.bsa;
    if (isN(b) && b > 0) {
      if (isN(o.Qp)) o.Qpi = o.Qp / b;
      if (isN(o.Qs)) o.Qsi = o.Qs / b;
      if (isN(vo2)) o.vo2i = vo2 / b;
    }
    if (isN(P.mpap) && isN(P.pawp)) o.TPG = P.mpap - P.pawp;
    if (isN(P.dpap) && isN(P.pawp)) o.DPG = P.dpap - P.pawp;
    if (isN(o.TPG) && isN(o.Qp)) o.PVR = o.TPG / o.Qp;
    if (isN(o.TPG) && isN(o.Qpi)) o.PVRi = o.TPG / o.Qpi;
    if (isN(P.mao) && isN(P.mrap) && isN(o.Qs)) {
      o.SVR = (P.mao - P.mrap) / o.Qs;
      if (isN(o.Qsi)) o.SVRi = (P.mao - P.mrap) / o.Qsi;
    }
    if (isN(o.PVR) && isN(o.SVR) && o.SVR > 0) o.RpRs = o.PVR / o.SVR;
    return o;
  };

  // Oksimetrik basamak artışı (ortalama örnek ölçütleri: atriyal ≥7, ventriküler ≥5, büyük arter ≥5)
  K.stepUp = S => {
    const r = [];
    if (isN(S.ra) && isN(S.svc) && S.ra - S.svc >= 7) r.push({ at: 'ra', l: L('Atriyal düzey (SVC→RA)', 'Atrial level (SVC→RA)'), d: S.ra - S.svc });
    if (isN(S.rv) && isN(S.ra) && S.rv - S.ra >= 5) r.push({ at: 'rv', l: L('Ventriküler düzey (RA→RV)', 'Ventricular level (RA→RV)'), d: S.rv - S.ra });
    if (isN(S.pa) && isN(S.rv) && S.pa - S.rv >= 5) r.push({ at: 'pa', l: L('Büyük arter düzeyi (RV→PA)', 'Great artery level (RV→PA)'), d: S.pa - S.rv });
    return r;
  };

  // Hemodinamik PH sınıflaması: erişkin ESC/ERS 2022, pediatrik 7. WSPH 2024
  K.phClass = ({ mpap, pawp, pvr, pvri, ped }) => {
    if (!isN(mpap)) return null;
    if (mpap <= 20) return { c: L('İstirahatte PH yok (oPAB ≤20 mmHg)', 'No PH at rest (mPAP ≤20 mmHg)'), f: 'ok' };
    if (!isN(pawp)) return { c: L('PH var (oPAB >20); sınıflama için PAWP/LAP gerekli', 'PH present (mPAP >20); PAWP/LAP needed for classification'), f: 'hi' };
    const R = ped ? pvri : pvr, thr = ped ? 3 : 2, u = ped ? 'PVRi' : 'PVR', uu = ped ? ' WU·m²' : ' WU';
    if (!isN(R)) return { c: L('PH var; sınıflama için ' + u + ' gerekli', 'PH present; ' + u + ' needed for classification'), f: 'hi' };
    if (pawp <= 15) return R > thr ? { c: L('Prekapiller PH (', 'Pre-capillary PH (') + u + ' >' + thr + uu + ')', f: 'hi' } : { c: L('oPAB >20, ', 'mPAP >20, ') + u + ' ≤' + thr + uu + L(': artmış akım / sınıflanamayan', ': increased flow / unclassified'), f: 'mid' };
    return R > thr ? { c: L('Kombine pre- ve postkapiller PH', 'Combined pre- and post-capillary PH'), f: 'hi' } : { c: L('İzole postkapiller PH', 'Isolated post-capillary PH'), f: 'hi' };
  };

  // Akut vazoreaktivite
  K.avt = (b, t) => {
    const r = {};
    if (isN(b.mpap) && isN(t.mpap) && isN(b.co) && isN(t.co)) {
      r.dMpap = b.mpap - t.mpap; r.dCO = (t.co - b.co) / b.co * 100;
      r.sitbon = r.dMpap >= 10 && t.mpap <= 40 && t.co >= b.co;
    }
    if (isN(b.mpap) && isN(t.mpap) && isN(b.rprs) && isN(t.rprs) && isN(b.co) && isN(t.co)) {
      r.dMpapPct = (b.mpap - t.mpap) / b.mpap * 100; r.dRpRsPct = (b.rprs - t.rprs) / b.rprs * 100;
      r.barst = r.dMpapPct >= 20 && r.dRpRsPct >= 20 && t.co >= b.co;
    }
    if (isN(t.pvri) && isN(t.rprs)) r.oper = t.pvri < 6 && t.rprs < 0.3;
    return r;
  };

  // Şant kapatılabilirlik — kılavuz bulguları
  K.shunt = I => {
    const R = [], { pvr, pvri, rprs, qpqs, lesion, eis, txDrop } = I;
    const sig = isN(qpqs) ? qpqs >= 1.5 : null;
    if (eis) R.push({ src: 'ESC/ERS 2022', cls: 'III', t: L('Eisenmenger fizyolojisi / efor desatürasyonu: kapatma önerilmez', 'Eisenmenger physiology / exercise desaturation: closure not recommended'), met: true });
    if (isN(pvr)) {
      R.push({ src: 'ESC/ERS 2022', cls: 'I', t: L('PVR <3 WU ve Qp:Qs >1,5: kapatma önerilir', 'PVR <3 WU and Qp:Qs >1.5: closure recommended'), met: pvr < 3 && sig !== false });
      R.push({ src: 'ESC/ERS 2022', cls: 'IIa', t: L('PVR 3–5 WU: kapatma düşünülmeli (anlamlı soldan sağa şant varsa)', 'PVR 3–5 WU: closure should be considered (if significant left-to-right shunt)'), met: pvr >= 3 && pvr <= 5 && sig !== false });
      R.push({ src: 'ESC/ERS 2022', cls: 'IIb', t: L('PVR >5 WU: yalnız PAH tedavisiyle <5 WU\'ye iner ve Qp:Qs >1,5 kalırsa (ASD\'de fenestre) düşünülebilir', 'PVR >5 WU: may be considered only if it falls to <5 WU on PAH therapy and Qp:Qs stays >1.5 (fenestrated in ASD)'), met: pvr > 5 && !!txDrop });
      R.push({ src: 'ESC/ERS 2022', cls: 'III', t: L('PVR tedaviye rağmen >5 WU (ASD): kapatma önerilmez', 'PVR >5 WU despite therapy (ASD): closure not recommended'), met: pvr > 5 && !txDrop && lesion === 'asd' });
      if (lesion === 'asd') {
        R.push({ src: 'ACC/AHA 2025 ACHD', cls: '1', t: L('ASD: Qp:Qs ≥1,5 + RV dilatasyonu, PVR ≤2 WU, anlamlı LV hastalığı yok: kapatma önerilir', 'ASD: Qp:Qs ≥1.5 + RV dilation, PVR ≤2 WU, no significant LV disease: closure recommended'), met: pvr <= 2 && sig !== false });
        R.push({ src: 'ACC/AHA 2025 ACHD', cls: '—', t: L('ASD: PVR >2 ile <5 WU arası: ayrı öneri (deneyimli merkez, paylaşılan karar); sınıf için tam metne bakın', 'ASD: PVR >2 to <5 WU: separate recommendation (expert centre, shared decision); see full text for class'), met: pvr > 2 && pvr < 5 });
      }
    }
    if (isN(pvri) || isN(rprs)) {
      const ok = (isN(pvri) && pvri < 6) || (isN(rprs) && rprs < 0.3);
      R.push({ src: L('AHA/ATS 2015 (pediatrik)', 'AHA/ATS 2015 (paediatric)'), cls: '—', t: L('PVRi <6 WU·m² veya Rp/Rs <0,3: onarım önerilir; değilse AVT ve bireysel değerlendirme', 'PVRi <6 WU·m² or Rp/Rs <0.3: repair suggested; otherwise AVT and individual assessment'), met: ok });
    }
    return R;
  };

  // Koarktasyon
  K.coa = I => {
    const R = [], { htn, p2p, dCoA, dDAo } = I;
    const narrow = (isN(dCoA) && isN(dDAo) && dDAo > 0) ? (1 - dCoA / dDAo) * 100 : null;
    R.push({ src: 'ESC 2024', cls: 'I', t: L('Hipertansiyon + invaziv tepe-tepe gradyan ≥20 mmHg: onarım (tercihen endovasküler)', 'Hypertension + invasive peak-to-peak gradient ≥20 mmHg: repair (preferably endovascular)'), met: !!htn && isN(p2p) && p2p >= 20 });
    R.push({ src: 'ESC 2024', cls: 'IIa', t: L('Hipertansiyon + diyafram düzeyi aortaya göre ≥%50 daralma (gradyan <20 olsa da): endovasküler tedavi', 'Hypertension + ≥50% narrowing relative to the aorta at the diaphragm (even if gradient <20): endovascular treatment'), met: !!htn && isN(narrow) && narrow >= 50 });
    R.push({ src: 'ESC 2024', cls: 'IIa', t: L('Normotansif + tepe-tepe gradyan ≥20 mmHg: endovasküler tedavi', 'Normotensive + peak-to-peak gradient ≥20 mmHg: endovascular treatment'), met: !htn && isN(p2p) && p2p >= 20 });
    R.push({ src: L('AHA 2011 (pediatrik)', 'AHA 2011 (paediatric)'), cls: '—', t: L('Tepe-tepe gradyan >20 mmHg ya da daha düşük gradyanda belirgin kollateral, anlamlı anatomik darlık veya LV disfonksiyonu: transkateter girişim makul', 'Peak-to-peak gradient >20 mmHg, or a lower gradient with significant collaterals, significant anatomic narrowing or LV dysfunction: transcatheter intervention reasonable'), met: (isN(p2p) && p2p > 20) || !!I.collat });
    return { R, narrow };
  };

  // Opere Fallot — pulmoner kapak replasmanı
  K.rtof = I => {
    const R = [];
    const ratio = (isN(I.rvsp) && isN(I.ssp) && I.ssp > 0) ? I.rvsp / I.ssp : null;
    const dys = (isN(I.rf) && I.rf >= 25) || !!I.prMod || (isN(ratio) && ratio > 2 / 3);
    const lrv = (isN(I.rvedv) && isN(I.lvedv) && I.lvedv > 0) ? I.rvedv / I.lvedv : null;
    const crit = [
      ['RVESVi >80 mL/m²', isN(I.rvesvi) && I.rvesvi > 80],
      ['RVEDV ≥2 × LVEDV', isN(lrv) && lrv >= 2],
      [L('RVEF ≤%46', 'RVEF ≤46%'), isN(I.rvef) && I.rvef <= 46],
      [L('LVEF ≤%50', 'LVEF ≤50%'), isN(I.lvef) && I.lvef <= 50],
      [L('Egzersiz kapasitesinde ilerleyici azalma', 'Progressive decline in exercise capacity'), !!I.exDecl]
    ];
    const n = crit.filter(c => c[1]).length;
    R.push({ src: 'ACC/AHA 2025 ACHD', cls: '1', t: L('Semptomatik + en az orta pulmoner kapak disfonksiyonu: PVR', 'Symptomatic + at least moderate pulmonary valve dysfunction: PVR'), met: dys && !!I.sym });
    R.push({ src: 'ACC/AHA 2025 ACHD', cls: '2a', t: L('Asemptomatik + disfonksiyon + ventrikül fonksiyonunda ilerleyici azalma: PVR', 'Asymptomatic + dysfunction + progressive decline in ventricular function: PVR'), met: dys && !I.sym && !!I.vfProg });
    R.push({ src: 'ACC/AHA 2025 ACHD', cls: '2a', t: L('Asemptomatik + disfonksiyon + ≥2 kriter (' + n + '/5 karşılandı): PVR', 'Asymptomatic + dysfunction + ≥2 criteria (' + n + '/5 met): PVR'), met: dys && !I.sym && n >= 2 });
    const sevPR = !!I.prSev || (isN(I.rf) && I.rf >= 40);
    const modRVOTO = (isN(I.rvsp) && I.rvsp > 60) || (isN(I.trv) && I.trv > 3.5);
    R.push({ src: 'ESC 2020 ACHD', cls: 'I', t: L('Semptomatik + ağır PY ve/veya en az orta RVOTO (RVSB >60 mmHg, TY hızı >3,5 m/s): PVR', 'Symptomatic + severe PR and/or at least moderate RVOTO (RVSP >60 mmHg, TR velocity >3.5 m/s): PVR'), met: !!I.sym && (sevPR || modRVOTO) });
    const esc = (!!I.exDecl) || (isN(I.rvesvi) && I.rvesvi >= 80) || (isN(I.rvedvi) && I.rvedvi >= 160) || !!I.trProg || !!I.vfProg || (isN(I.rvsp) && I.rvsp > 80);
    R.push({ src: 'ESC 2020 ACHD', cls: 'IIa', t: L('Asemptomatik + ağır PY ve/veya RVOTO + bir kriter (objektif egzersiz düşüşü; RVESVi ≥80 veya RVEDVi ≥160 mL/m²; TY\'de en az orta ilerleme; ilerleyici RV disfonksiyonu; RVSB >80 mmHg)', 'Asymptomatic + severe PR and/or RVOTO + one criterion (objective decline in exercise capacity; RVESVi ≥80 or RVEDVi ≥160 mL/m²; progression of TR to at least moderate; progressive RV dysfunction; RVSP >80 mmHg)'), met: !I.sym && (sevPR || modRVOTO) && esc });
    return { R, dys, crit, n, ratio, lrv };
  };

  /* ---------------- Marfan — revize Ghent 2010 ---------------- */
  K.ghent = I => {
    let s = (+I.wrist || 0) + (+I.pectus || 0) + (+I.foot || 0);
    ['ptx2', 'dural2', 'protr2'].forEach(k => { if (I[k]) s += 2; });
    ['segm', 'scol', 'elbow', 'face', 'striae', 'myopia', 'mvp'].forEach(k => { if (I[k]) s += 1; });
    s = Math.min(s, 20);
    const sys = s >= 7;
    const ao = isN(I.z) ? (I.fh ? I.z >= (I.age < 20 ? 3 : 2) : I.z >= 2) : false;
    let dx = null, why = '';
    if (!I.fh) {
      if (ao && I.el) { dx = true; why = L('Ao (z ≥2) + ektopia lentis', 'Ao (z ≥2) + ectopia lentis'); }
      else if (ao && I.fbn1) { dx = true; why = L('Ao (z ≥2) + nedensel FBN1 varyantı', 'Ao (z ≥2) + causal FBN1 variant'); }
      else if (ao && sys) { dx = true; why = L('Ao (z ≥2) + sistemik skor ≥7', 'Ao (z ≥2) + systemic score ≥7'); }
      else if (I.el && I.fbn1Ao) { dx = true; why = L('Ektopia lentis + aort tutulumuyla ilişkili bilinen FBN1 varyantı', 'Ectopia lentis + FBN1 variant known to be associated with aortic disease'); }
    } else {
      if (I.el) { dx = true; why = L('Ektopia lentis + aile öyküsü', 'Ectopia lentis + family history'); }
      else if (sys) { dx = true; why = L('Sistemik skor ≥7 + aile öyküsü', 'Systemic score ≥7 + family history'); }
      else if (ao) { dx = true; why = L('Ao (z ≥2, <20 yaşta ≥3) + aile öyküsü', 'Ao (z ≥2, ≥3 if <20 y) + family history'); }
    }
    return { s, sys, ao, dx: !!dx, why };
  };

  /* ---------------- Aort: hasta bazlı cerrahi eşik motoru ---------------- */
  const RANK = { '1': 4, 'I': 4, '2a': 3, 'IIa': 3, '2b': 2, 'IIb': 2, '—': 1, '': 1, 'III': 0 };
  K.RANK = RANK;
  K.aorta = function (I) {
    const R = [], notes = [], preg = [], rf = I.rf || {};
    const root = I.root, asc = I.asc;
    const D = Math.max(isN(root) ? root : 0, isN(asc) ? asc : 0) || null;
    const h = I.h, bsa = I.bsa;
    const m = { D };
    if (isN(D) && isN(bsa) && bsa > 0) m.ASI = D / 10 / bsa;
    if (isN(D) && isN(h) && h > 0) { m.AHI = D / 10 / (h / 100); m.CSAh = K.csa(D) / (h / 100); }
    if (isN(I.prev) && isN(D) && isN(I.months) && I.months > 0) m.growth = (D - I.prev) / (I.months / 12);
    const g = m.growth;
    const rapidSpor = (isN(g) && g >= 5) || !!rf.growth2y || (isN(g) && g >= 3 && I.months >= 22);
    const rapid3 = (isN(g) && g >= 3) || !!rf.growth2y;
    m.rapidSpor = rapidSpor; m.rapid3 = rapid3;
    const short = isN(h) && I.age >= 16 && h < 169;
    m.short = short;
    const val = seg => seg === 'asc' ? asc : seg === 'root' ? root : seg === 'arch' ? I.arch : D;
    const add = (src, cls, t, o) => {
      o = o || {};
      const r = { src, cls, t, thr: o.thr, seg: o.seg || 'max', q: o.q || '', strict: !!o.strict, info: !!o.info };
      const ok = o.ok === undefined ? true : !!o.ok;
      r.applies = ok;
      if (isN(o.thr)) {
        const v = val(r.seg);
        r.v = v;
        const pass = isN(v) && (o.strict ? v > o.thr : v >= o.thr);
        r.met = ok && pass;
        if (!isN(v)) r.noval = true;
        if (ok && isN(v) && !pass) r.gap = o.thr - v;
      } else r.met = ok && (o.met === undefined ? true : !!o.met);
      R.push(r);
      return r;
    };
    const ACC = 'ACC/AHA 2022', ESC = 'ESC 2024', ACHD = 'ESC ACHD 2020';
    const qExp = L('deneyimli multidisipliner aort ekibi', 'experienced multidisciplinary aortic team');
    const qTeam = L('deneyimli ekip', 'experienced team');
    const qLow = L('düşük öngörülen cerrahi risk', 'low predicted surgical risk');
    const dx = I.dx;

    const sporadic = () => {
      add(ACC, '1', L('Anevrizmaya bağlı semptom', 'Symptoms attributable to the aneurysm'), { met: !!rf.symptom });
      add(ACC, '1', L('Maksimum çap ≥55 mm', 'Maximum diameter ≥55 mm'), { thr: 55 });
      add(ACC, '1', L('Hızlı büyüme: 1 yılda ≥5 mm ya da 2 ardışık yıl ≥3 mm/yıl (BT/MR ile doğrulanmış)', 'Rapid growth: ≥5 mm in 1 year or ≥3 mm/yr in 2 consecutive years (confirmed by CT/MRI)'), { met: rapidSpor });
      add(ACC, '2a', L('Maksimum çap ≥50 mm', 'Maximum diameter ≥50 mm'), { thr: 50, q: qExp });
      add(ACC, '2a', L('Aort kapak onarımı/replasmanı sırasında asendan ≥45 mm', 'Ascending ≥45 mm at the time of aortic valve repair/replacement'), { thr: 45, ok: !!rf.avSurgery });
      add(ACC, '2b', L('Başka kardiyak cerrahi sırasında asendan ≥50 mm', 'Ascending ≥50 mm at the time of other cardiac surgery'), { thr: 50, ok: !!rf.otherSurgery });
      add(ACC, '2a', L('Kesit alanı / boy ≥10 cm²/m', 'Cross-sectional area / height ≥10 cm²/m'), { met: isN(m.CSAh) && m.CSAh >= 10, q: L('boyu ortalamadan >1 SD sapan (çok kısa/uzun) hastada', 'in patients whose height deviates >1 SD from the mean (very short/tall)') });
      add(ACC, '2b', L('ASI ≥3,08 cm/m² veya AHI ≥3,21 cm/m', 'ASI ≥3.08 cm/m² or AHI ≥3.21 cm/m'), { met: (isN(m.ASI) && m.ASI >= 3.08) || (isN(m.AHI) && m.AHI >= 3.21), q: qTeam });
      add(ESC, 'I', L('Maksimum çap ≥55 mm', 'Maximum diameter ≥55 mm'), { thr: 55 });
      add(ESC, 'IIa', L('Tübüler asendan aorta >52 mm', 'Tubular ascending aorta >52 mm'), { thr: 52, seg: 'asc', strict: true, q: qLow });
      const escF = rapid3 || short || !!rf.rootPheno || !!rf.pregnancy || !!rf.fhDiss || !!rf.ascLen;
      add(ESC, 'IIb', L('≥50 mm + ek faktör (büyüme ≥3 mm/yıl, kısa boy, kök fenotipi, gebelik isteği, aile öyküsü, asendan uzunluğu >11 cm)', '≥50 mm + additional factor (growth ≥3 mm/yr, short stature, root phenotype, desire for pregnancy, family history, ascending length >11 cm)'), { thr: 50, ok: escF, q: L('düşük cerrahi risk', 'low surgical risk') });
      add(ESC, 'IIa', L('Aort kapak cerrahisi sırasında ≥45 mm (düşük risk) / ≥50 mm', '≥45 mm (low risk) / ≥50 mm at the time of aortic valve surgery'), { thr: rf.lowRisk ? 45 : 50, ok: !!rf.avSurgery });
    };
    const bav = () => {
      const accRF = !!rf.fhDiss || rapid3 || !!rf.coa || I.bavPheno === 'root';
      add(ACC, '1', L('Maksimum çap ≥55 mm', 'Maximum diameter ≥55 mm'), { thr: 55 });
      add(ACC, '2a', L('Kesit alanı / boy ≥10 cm²/m', 'Cross-sectional area / height ≥10 cm²/m'), { met: isN(m.CSAh) && m.CSAh >= 10, q: qTeam });
      add(ACC, '2a', L('50–54 mm + risk faktörü (aile öyküsü, büyüme ≥3 mm/yıl, koarktasyon, kök fenotipi)', '50–54 mm + risk factor (family history, growth ≥3 mm/yr, coarctation, root phenotype)'), { thr: 50, ok: accRF, q: qTeam });
      add(ACC, '2a', L('Aort kapak cerrahisi sırasında ≥45 mm', '≥45 mm at the time of aortic valve surgery'), { thr: 45, ok: !!rf.avSurgery });
      add(ACC, '2b', L('50–54 mm, risk faktörü yok, düşük cerrahi risk', '50–54 mm, no risk factor, low surgical risk'), { thr: 50, ok: !accRF, q: L('düşük cerrahi risk, deneyimli ekip', 'low surgical risk, experienced team') });
      add(ESC, 'I', L('Maksimum çap ≥55 mm', 'Maximum diameter ≥55 mm'), { thr: 55 });
      add(ESC, 'I', L('Kök fenotipi: ≥50 mm', 'Root phenotype: ≥50 mm'), { thr: 50, ok: I.bavPheno === 'root' });
      add(ESC, 'IIa', L('Asendan fenotip: >52 mm', 'Ascending phenotype: >52 mm'), { thr: 52, seg: 'asc', strict: true, ok: I.bavPheno !== 'root', q: L('düşük cerrahi risk', 'low surgical risk') });
      const escRF = !!rf.coa || !!rf.htn || !!rf.fhDiss || (isN(g) && g > 3);
      add(ESC, 'IIa', L('Asendan fenotip ≥50 mm + risk faktörü (koarktasyon, hipertansiyon, aile öyküsü, büyüme >3 mm/yıl)', 'Ascending phenotype ≥50 mm + risk factor (coarctation, hypertension, family history, growth >3 mm/yr)'), { thr: 50, ok: I.bavPheno !== 'root' && escRF });
      add(ESC, 'IIa', L('Aort kapak cerrahisi sırasında ≥45 mm', '≥45 mm at the time of aortic valve surgery'), { thr: 45, ok: !!rf.avSurgery });
    };
    const marfan = () => {
      const accRF = !!rf.fhDiss || rapid3 || !!rf.diffuse || !!rf.vertTort;
      add(ACC, '1', L('Aort kökü ≥50 mm', 'Aortic root ≥50 mm'), { thr: 50 });
      add(ACC, '2a', L('≥45 mm + risk özelliği (aile öyküsü, büyüme ≥3 mm/yıl, diffüz kök + asendan dilatasyonu, belirgin vertebral arter tortiyozitesi)', '≥45 mm + risk feature (family history, growth ≥3 mm/yr, diffuse root + ascending dilation, marked vertebral arterial tortuosity)'), { thr: 45, ok: accRF, q: qTeam });
      add(ACC, '2a', L('Maksimum kök kesit alanı / boy ≥10 cm²/m', 'Maximal root cross-sectional area / height ≥10 cm²/m'), { met: isN(m.CSAh) && m.CSAh >= 10, q: qTeam });
      add(ACC, '2b', L('Eşiğe yaklaşan çap + kapak koruyucu kök replasmanı (VSRR) adayı + çok düşük risk', 'Diameter approaching threshold + valve-sparing root replacement (VSRR) candidate + very low risk'), { thr: 45, ok: !!rf.vsrr });
      add(ACC, '2a', L('Arkus / inen aorta anevrizması ≥50 mm', 'Arch / descending aortic aneurysm ≥50 mm'), { thr: 50, seg: 'arch' });
      add(ESC, 'I', L('Sinüs çapı ≥50 mm', 'Sinus diameter ≥50 mm'), { thr: 50 });
      const escRF = !!rf.fhDiss || !!rf.resHtn || rapid3;
      add(ESC, 'IIa', L('≥45 mm + risk faktörü (küçük çapta aile diseksiyon öyküsü, dirençli HT >3 ilaç, büyüme ≥3 mm/yıl)', '≥45 mm + risk factor (family history of dissection at small diameter, resistant HT >3 drugs, growth ≥3 mm/yr)'), { thr: 45, ok: escRF });
      add(ESC, 'IIa', L('Arkus / inen / abdominal aorta ≥50 mm', 'Arch / descending / abdominal aorta ≥50 mm'), { thr: 50, seg: 'arch' });
      if (I.sex === 'F' && rf.pregnancy) {
        preg.push({ src: ACC, t: L('Marfan: gebelik öncesi >45 mm', 'Marfan: >45 mm before pregnancy'), met: isN(D) && D > 45 });
        preg.push({ src: ACC, t: L('Marfan + risk (büyüme ≥3 mm/yıl, aile öyküsü): 40–45 mm', 'Marfan + risk (growth ≥3 mm/yr, family history): 40–45 mm'), met: isN(D) && D >= 40 && (rapid3 || !!rf.fhDiss) });
        preg.push({ src: ESC, t: L('Sınıf I: gebelik isteyen kadında >45 mm', 'Class I: >45 mm in a woman desiring pregnancy'), met: isN(D) && D > 45 });
        preg.push({ src: ESC, t: L('Sınıf IIb: 40–45 mm', 'Class IIb: 40–45 mm'), met: isN(D) && D >= 40 && D <= 45 });
      }
    };
    const lds = () => {
      const hrf = !!rf.ldsHigh || !!rf.fhDiss || rapid3 || !!rf.extraAortic || (I.gene === 'TGFBR2' && I.sex === 'F' && !!rf.smallBody);
      const gene = I.gene || 'TGFBR1';
      const T = {
        TGFBR1: [['1', 45, false], ['2b', 40, true]],
        TGFBR2: [['1', 45, false], ['2a', 40, true]],
        SMAD3: [['2a', 45, false]],
        TGFB2: [['2b', 45, false]],
        TGFB3: [['2b', 50, false]]
      }[gene] || [];
      T.forEach(([c, thr, needHRF]) => add(ACC, c, gene + ': ≥' + thr + ' mm' + (needHRF ? L(' + yüksek risk özelliği', ' + high-risk feature') : ''), { thr, ok: needHRF ? hrf : true }));
      if (gene === 'TGFBR1' || gene === 'TGFBR2' || gene === 'SMAD3') add(ACC, '2b', L('Arkus / inen / abdominal aorta ≥45 mm', 'Arch / descending / abdominal aorta ≥45 mm'), { thr: 45, seg: 'arch' });
      add(ESC, 'IIa', L('Aort kökü >45 mm', 'Aortic root >45 mm'), { thr: 45, strict: true });
      add(ESC, 'IIb', L('Eşik gene ve risk özelliklerine göre düşürülebilir', 'Threshold may be lowered according to gene and risk features'), { met: hrf, q: L('gen-spesifik (ESC şekil 42)', 'gene-specific (ESC figure 42)') });
      if (I.sex === 'F' && rf.pregnancy) {
        const t = (gene === 'TGFB2' || gene === 'TGFB3') ? 45 : 40;
        preg.push({ src: ACC, t: L('LDS (' + gene + '): gebelik öncesi ≥' + t + ' mm', 'LDS (' + gene + '): ≥' + t + ' mm before pregnancy'), met: isN(D) && D >= t });
      }
    };
    const htad = () => {
      const g2 = I.gene || 'none', rfx = !!rf.fhDiss || rapid3 || !!rf.valveSurg;
      if (g2 === 'ACTA2') {
        add(ACC, '2a', 'ACTA2: ≥45 mm', { thr: 45 });
        add(ACC, '2b', L('ACTA2 + risk faktörü: ≥42 mm', 'ACTA2 + risk factor: ≥42 mm'), { thr: 42, ok: rfx });
        add(ESC, 'IIa', L('ACTA2: ≥45 mm (risk faktöründe daha düşük)', 'ACTA2: ≥45 mm (lower with risk factors)'), { thr: 45 });
      } else if (g2 === 'PRKG1') {
        add(ACC, '2b', 'PRKG1: ≥42 mm', { thr: 42 });
        add(ACC, '2b', L('PRKG1 + risk faktörü: ≥40 mm', 'PRKG1 + risk factor: ≥40 mm'), { thr: 40, ok: rfx });
      } else {
        const hr = !!rf.fhDiss || !!rf.fhSCD || rapid3;
        add(ACC, '—', L('Gen saptanmamış ailesel HTAD: ≥50 mm', 'Familial HTAD without identified gene: ≥50 mm'), { thr: 50 });
        add(ACC, '—', L('Gen saptanmamış ailesel HTAD + yüksek risk (aile öyküsünde <50 mm diseksiyon, <50 yaşta ani ölüm, hızlı büyüme): ≥45 mm', 'Familial HTAD without identified gene + high-risk features (family dissection <50 mm, sudden death <50 y, rapid growth): ≥45 mm'), { thr: 45, ok: hr });
      }
      if (I.sex === 'F' && rf.pregnancy) preg.push({ src: ACC, t: L('Nonsendromik HTAD: gebelik öncesi ≥45 mm', 'Nonsyndromic HTAD: ≥45 mm before pregnancy'), met: isN(D) && D >= 45 });
    };
    const turner = () => {
      const tRF = !!rf.bav || !!rf.coa || !!rf.htn;
      const asiMM = isN(m.ASI) ? m.ASI * 10 : null, ahiMM = isN(m.AHI) ? m.AHI * 10 : null, tz = I.tz;
      const adult = I.age >= 15;
      add(ACC, '1', L('İzlem: ASI >2,3 cm/m² ise en az yıllık görüntüleme', 'Surveillance: at least annual imaging if ASI >2.3 cm/m²'), { met: adult && isN(m.ASI) && m.ASI > 2.3, info: true });
      add(ACC, '2a', L('≥15 yaş, ASI ≥2,5 cm/m² + risk faktörü (BAV, koarktasyon, HT)', 'Age ≥15, ASI ≥2.5 cm/m² + risk factor (BAV, coarctation, HT)'), { met: adult && tRF && isN(m.ASI) && m.ASI >= 2.5 });
      add(ACC, '2b', L('≥15 yaş, ASI ≥2,5 cm/m², risk faktörü yok', 'Age ≥15, ASI ≥2.5 cm/m², no risk factor'), { met: adult && !tRF && isN(m.ASI) && m.ASI >= 2.5 });
      const a = (isN(asiMM) && asiMM > 23) || (isN(ahiMM) && ahiMM > 23) || (isN(tz) && tz > 3.5);
      const b = (isN(asiMM) && asiMM > 25) || (isN(ahiMM) && ahiMM > 25) || (isN(tz) && tz > 4);
      add(ESC, 'IIa', L('≥15 yaş: ASI >23 mm/m², AHI >23 mm/m ya da z >3,5 + risk faktörü veya planlanan gebelik', 'Age ≥15: ASI >23 mm/m², AHI >23 mm/m or z >3.5 + risk factor or planned pregnancy'), { met: adult && a && (tRF || !!rf.pregnancy) });
      add(ESC, 'IIb', L('≥15 yaş: ASI >25 mm/m², AHI >25 mm/m ya da z >4, risk faktörü yok', 'Age ≥15: ASI >25 mm/m², AHI >25 mm/m or z >4, no risk factor'), { met: adult && b && !tRF });
      if (!adult) notes.push(L('Turner: <15 yaşta ASI kullanılmaz; Turner\'e özgü z-skorları ile izlem önerilir.', 'Turner: ASI is not used under 15 years; follow with Turner-specific z-scores.'));
      if (rf.pregnancy) {
        preg.push({ src: ACC, t: L('Turner: gebelik öncesi ASI >2,5 cm/m²', 'Turner: ASI >2.5 cm/m² before pregnancy'), met: isN(m.ASI) && m.ASI > 2.5 });
        preg.push({ src: ESC, t: L('Turner: ASI ≥25 mm/m² ise gebelik öncesi profilaktik cerrahi', 'Turner: prophylactic surgery before pregnancy if ASI ≥25 mm/m²'), met: isN(asiMM) && asiMM >= 25 });
      }
    };
    const veds = () => {
      notes.push(L('Vasküler EDS (COL3A1): çapa dayalı profilaktik cerrahi eşiği yoktur; kararlar bireyseldir. ESC 2024: düzenli vasküler izlem (I), seliprolol (IIa).', 'Vascular EDS (COL3A1): there is no diameter-based prophylactic surgical threshold; decisions are individual. ESC 2024: regular vascular surveillance (I), celiprolol (IIa).'));
    };
    const refNote = L('Genel (sporadik) eşikler referans olarak eklendi.', 'General (sporadic) thresholds are added for reference.');

    switch (dx) {
      case 'bav': bav(); break;
      case 'marfan': marfan(); break;
      case 'lds': lds(); break;
      case 'htad': htad(); break;
      case 'turner': turner(); break;
      case 'veds': veds(); break;
      case 'aso':
        add(ACHD, 'IIa', L('TGA-ASO sonrası neo-aort kökü >55 mm (erişkin boyutu): cerrahi düşünülmeli', 'Neo-aortic root >55 mm after TGA-ASO (adult size): surgery should be considered'), { thr: 55, strict: true });
        notes.push(refNote);
        sporadic(); break;
      case 'tof': case 'truncus':
        add(ACHD, '—', L('Konotrunkal anomali: kök ≥55 mm\'de cerrahi değerlendirilir (diseksiyon nadir)', 'Conotruncal anomaly: surgery evaluated at root ≥55 mm (dissection rare)'), { thr: 55 });
        notes.push(L('Genel (sporadik) eşikler referans olarak eklendi; konotrunkal aortopatide diseksiyon riski düşüktür, kararlar bireyseldir.', 'General (sporadic) thresholds are added for reference; dissection risk is low in conotruncal aortopathy and decisions are individual.'));
        sporadic(); break;
      case 'coa':
        if (rf.bav) bav(); else sporadic();
        notes.push(L('Koarktasyon: biküspit kapak eşlik ediyorsa BAV eşikleri kullanıldı.', 'Coarctation: BAV thresholds are used when a bicuspid valve coexists.'));
        break;
      case 'ross':
        notes.push(L('Ross (otogreft) dilatasyonu: kararlar bireyseldir; genel eşikler referans olarak gösterildi.', 'Ross (autograft) dilation: decisions are individual; general thresholds are shown for reference.'));
        sporadic(); break;
      default: sporadic();
    }
    if (I.sex === 'F' && rf.pregnancy && dx === 'bav') preg.push({ src: ACC, t: L('BAV: gebelik öncesi ≥50 mm', 'BAV: ≥50 mm before pregnancy'), met: isN(D) && D >= 50 });
    if (isN(I.age) && I.age < 16) notes.push(L('Çocuk/adolesan: mutlak mm eşikleri erişkin boyutu içindir. Kararı z-skoru trendi, büyüme hızı, aort yetersizliği ve beden büyüklüğüne göre bireyselleştirin.', 'Child/adolescent: absolute mm thresholds apply to adult body size. Individualise using the z-score trend, growth rate, aortic regurgitation and body size.'));
    if (isN(I.months) && I.months > 0 && I.months < 6) notes.push(L('Ölçüm aralığı <6 ay: büyüme hızı ölçüm hatasına çok duyarlıdır.', 'Interval <6 months: growth rate is very sensitive to measurement error.'));
    if (isN(g) && g > 0) m.proj = D + g;

    const best = {};
    R.forEach(r => { if (r.met && !r.info) { const k = r.src; if (!best[k] || RANK[r.cls] > RANK[best[k].cls]) best[k] = r; } });
    let top = null;
    Object.values(best).forEach(r => { if (!top || RANK[r.cls] > RANK[top.cls]) top = r; });
    let next = null;
    R.forEach(r => { if (!r.met && !r.info && r.applies && isN(r.gap) && r.gap > 0 && (!next || r.gap < next.gap)) next = r; });
    return { R, m, notes, preg, best, top, next, D };
  };

  /* ---------- Biventriküler onarım adaylığı ---------- */
  /* Unbalanced AVSD: AVVI (Jegatheeswaran 2010: sol AV kapak alanı / toplam), Cohen 1996 oranı (sol/sağ),
     LVII (Szwast 2011), indekslenmiş VSD (Lugones 2017), LV/RV hacim indeksi (Nathan 2017). */
  K.avsd = I => {
    const R = [], o = {};
    const add = (src, t, met, x) => R.push(Object.assign({ src, cls: '—', t, met: !!met, applies: true, noval: false }, x || {}));
    if (isN(I.la) && isN(I.ra) && I.la + I.ra > 0) { o.avvi = I.la / (I.la + I.ra); o.ratio = I.ra > 0 ? I.la / I.ra : null; }
    else if (isN(I.avvi)) { o.avvi = I.avvi; o.ratio = I.avvi < 1 ? I.avvi / (1 - I.avvi) : null; }
    if (isN(I.lvii0) && isN(I.lvAnn) && I.lvAnn > 0) o.lvii = I.lvii0 / I.lvAnn;
    if (isN(I.vsd) && isN(I.avvd) && I.avvd > 0) o.ivsd = I.vsd / I.avvd;
    const a = o.avvi;
    if (isN(a)) {
      o.dom = a <= 0.4 ? 'R' : a >= 0.6 ? 'L' : 'B';
      o.zone = a < 0.19 ? 'uvr' : a <= 0.39 ? 'gray' : a < 0.6 ? 'bal' : a <= 0.8 ? 'lgray' : 'lsev';
      add('Jegatheeswaran 2010', L('AVVI 0,4–0,6: dengeli; çoğu biventriküler onarım', 'AVVI 0.4–0.6: balanced; most had biventricular repair'), a > 0.4 && a < 0.6);
      add('Jegatheeswaran 2010', L('AVVI <0,19: hepsi univentriküler yola alındı', 'AVVI <0.19: all had univentricular palliation'), a < 0.19, { neg: true });
      add('Jegatheeswaran 2010', L('AVVI 0,19–0,39: karışık strateji, ölüm oranı yüksek bölge', 'AVVI 0.19–0.39: mixed strategies, excess deaths in this range'), a >= 0.19 && a <= 0.39, { neg: true });
      add('Cohen 1996', L('Sol/sağ AV kapak oranı <0,67 ve geniş VSD: tek ventrikül yolu düşünülmeli', 'Left/right AV valve ratio <0.67 with a large VSD: consider single-ventricle route'), isN(o.ratio) && o.ratio < 0.67 && !!I.bigVSD, { neg: true, applies: isN(o.ratio) });
    }
    if (isN(o.lvii)) add('Szwast 2011', L('LVII ≥0,5 (LVII <0,5 olup biventriküler onarımla yaşayan olmadı)', 'LVII ≥0.5 (no survivor of biventricular repair had LVII <0.5)'), o.lvii >= 0.5);
    if (isN(o.ivsd)) {
      o.iz = o.ivsd < 0.2 ? 1 : o.ivsd < 0.35 ? 2 : o.ivsd <= 0.5 ? 3 : 4;
      add('Lugones 2017', L('İndekslenmiş VSD <0,2: biventriküler onarım önerilebilir', 'Indexed VSD <0.2: biventricular repair may be recommended'), o.ivsd < 0.2);
      add('Lugones 2017', L('İndekslenmiş VSD >0,5: univentriküler palyasyon makul', 'Indexed VSD >0.5: univentricular palliation reasonable'), o.ivsd > 0.5, { neg: true });
    }
    const vi = o.dom === 'L' ? I.rvedvi : I.lvedvi;
    if (isN(vi)) {
      o.vi = vi;
      add('Nathan 2017', (o.dom === 'L' ? L('Küçük RV', 'Small RV') : L('Küçük LV', 'Small LV')) + L(' hacmi >30 mL/m²: hafif hipoplazi (primer ya da aşamalı biventriküler)', ' volume >30 mL/m²: mild hypoplasia (primary or staged biventricular)'), vi > 30);
      add('Nathan 2017', L('15–30 mL/m²: orta hipoplazi (tek ventrikül palyasyonu + ventrikül kazanımı)', '15–30 mL/m²: moderate hypoplasia (single-ventricle palliation + recruitment)'), vi >= 15 && vi <= 30, { neg: true });
    }
    let pos = 0, neg = 0;
    R.forEach(r => { if (r.met) { if (r.neg) neg++; else pos++; } });
    o.pos = pos; o.neg = neg;
    o.verdict = !R.length ? null : (o.zone === 'uvr' || (neg >= 2 && pos === 0)) ? 'uvr' : (neg === 0 && pos >= 1 && (o.zone === 'bal' || !isN(a))) ? 'bvr' : 'gray';
    o.R = R;
    return o;
  };
  /* Borderline LV (yenidoğan kritik AS): Rhodes 1991 ve Colan 2006 diskriminant denklemleri */
  K.rhodes = (bsa, rootCm, lar, mvaCm2) => 14.0 * bsa + 0.943 * (rootCm / bsa) + 4.78 * lar + 0.157 * (mvaCm2 / bsa) - 12.03;
  K.colan06 = (bsa, annZ, lar, efe23) => 10.98 * bsa + 0.56 * annZ + 5.89 * lar - 0.79 * (efe23 ? 1 : 0) - 6.78;
  K.ellipseArea = (d1mm, d2mm) => Math.PI / 4 * (d1mm / 10) * (d2mm / 10);
  /* Borderline RV (PA/İVS): Minich 2000 TV/MV >0,5; Salvin 2006 TV z >−3; Maskatia 2018 RV alanı ≥6 cm²/m² */
  K.rvb = I => {
    const R = [], add = (src, t, met, x) => R.push(Object.assign({ src, cls: '—', t, met: !!met, applies: true }, x || {}));
    const o = {};
    if (isN(I.tv) && isN(I.mv) && I.mv > 0) { o.tvmv = I.tv / I.mv; add('Minich 2000', L('TV/MV oranı >0,5 (biventriküler onarımın en iyi göstergesi)', 'TV/MV ratio >0.5 (best predictor of biventricular repair)'), o.tvmv > 0.5); }
    if (isN(I.tvz)) { o.tvz = I.tvz; add('Salvin 2006 · Ma 2019', L('TV z-skoru >−3', 'TV z-score >−3'), I.tvz > -3); }
    if (isN(I.rva)) { o.rvai = I.rva; add('Maskatia 2018', L('Bazal RV alanı ≥6 cm²/m² (2V dolaşım için duyarlılık %93, özgüllük %80)', 'Baseline RV area ≥6 cm²/m² (sensitivity 93%, specificity 80% for 2V circulation)'), I.rva >= 6); }
    add('Cleuziou 2010', L('Tripartit RV', 'Tripartite RV'), I.morph === 'tri', { applies: !!I.morph });
    add('Ma 2019', L('RV bağımlı koroner dolaşım yok', 'No RV-dependent coronary circulation'), !I.rvdcc);
    add('Cleuziou 2010', L('Koroner fistül yok', 'No coronary fistulae'), !I.fist);
    add('Maskatia 2018', L('≥ orta TY (RV büyümesiyle ilişkili)', '≥ moderate TR (associated with RV growth)'), !!I.tr, { info: true });
    o.R = R;
    const core = R.filter(r => !r.info && r.applies);
    o.n = core.filter(r => r.met).length; o.of = core.length;
    o.verdict = I.rvdcc ? 'uvr' : o.n === o.of ? 'bvr' : o.n >= o.of - 2 ? 'gray' : 'uvr';
    return o;
  };
  /* Ark hipoplazisi: Moulaert 1976 oranları, ağırlık + 1 mm kuralı */
  K.arch = I => {
    const o = { R: [] };
    const add = (t, met, x) => o.R.push(Object.assign({ src: 'Moulaert 1976', cls: '—', t, met: !!met, applies: true }, x || {}));
    if (isN(I.asc) && I.asc > 0) {
      if (isN(I.prox)) { o.rp = I.prox / I.asc; add(L('Proksimal transvers ark < çıkan aortanın %60\'ı', 'Proximal transverse arch < 60% of ascending aorta'), o.rp < 0.6); }
      if (isN(I.dist)) { o.rd = I.dist / I.asc; add(L('Distal transvers ark < çıkan aortanın %50\'si', 'Distal transverse arch < 50% of ascending aorta'), o.rd < 0.5); }
      if (isN(I.isth)) { o.ri = I.isth / I.asc; add(L('İstmus < çıkan aortanın %40\'ı', 'Isthmus < 40% of ascending aorta'), o.ri < 0.4); }
    }
    if (isN(I.w)) {
      o.wlim = I.w + 1;
      ['prox', 'dist'].forEach(k => { if (isN(I[k])) add((k === 'prox' ? L('Proksimal', 'Proximal') : L('Distal', 'Distal')) + L(' transvers ark < ağırlık (kg) + 1 mm', ' transverse arch < weight (kg) + 1 mm'), I[k] < o.wlim, { src: L('Pratik kural (Karl)', 'Practical rule (Karl)') }); });
    }
    o.n = o.R.filter(r => r.met).length;
    return o;
  };
  /* PFO: RoPE (Kent 2013), PASCAL (Kent 2021) */
  K.rope = I => {
    const age = I.age;
    const ap = !isN(age) ? 0 : age < 30 ? 5 : age < 40 ? 4 : age < 50 ? 3 : age < 60 ? 2 : age < 70 ? 1 : 0;
    return ap + (I.htn ? 0 : 1) + (I.dm ? 0 : 1) + (I.prior ? 0 : 1) + (I.smoke ? 0 : 1) + (I.cortical ? 1 : 0);
  };
  K.pascal = (rope, hr) => rope >= 7 ? (hr ? 'probable' : 'possible') : (hr ? 'possible' : 'unlikely');
  /* STAT 2020 (STS-EACTS) kategori → model tahmini mortalite aralığı (Jacobs 2021) */
  K.STATR = { 1: [0.2, 1.3], 2: [1.4, 2.9], 3: [3.0, 6.8], 4: [6.9, 13.0], 5: [13.5, 38.7] };

  root.KCalc = K;
  if (typeof module !== 'undefined' && module.exports) module.exports = K;
})(typeof window !== 'undefined' ? window : globalThis);

;(function(){
'use strict';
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

/* refs.js — kaynaklar (Vancouver; DOI'ler PubMed üzerinden doğrulandı) */
const REFS = {
  isselbacher22: ['Isselbacher EM, Preventza O, Hamilton Black J 3rd, et al. 2022 ACC/AHA guideline for the diagnosis and management of aortic disease. Circulation. 2022;146(24):e334-e482.', '10.1161/CIR.0000000000001106', 'ACC/AHA 2022', 'k'],
  mazzolai24: ['Mazzolai L, Teixido-Tura G, Lanzi S, et al. 2024 ESC Guidelines for the management of peripheral arterial and aortic diseases. Eur Heart J. 2024;45(36):3538-3700.', '10.1093/eurheartj/ehae179', 'ESC 2024', 'k'],
  baumgartner20: ['Baumgartner H, De Backer J, Babu-Narayan SV, et al. 2020 ESC Guidelines for the management of adult congenital heart disease. Eur Heart J. 2021;42(6):563-645.', '10.1093/eurheartj/ehaa554', 'ESC ACHD 2020', 'k'],
  gurvitz25: ['Gurvitz M, Krieger EV, Fuller S, et al. 2025 ACC/AHA/HRS/ISACHD/SCAI guideline for the management of adults with congenital heart disease. Circulation. 2025' + L(' (çevrimiçi, 18 Aralık 2025).', ' (online 18 Dec 2025).'), '10.1161/CIR.0000000000001402', 'ACC/AHA ACHD 2025', 'k'],
  humbert22: ['Humbert M, Kovacs G, Hoeper MM, et al. 2022 ESC/ERS Guidelines for the diagnosis and treatment of pulmonary hypertension. Eur Heart J. 2022;43(38):3618-3731.', '10.1093/eurheartj/ehac237', 'ESC/ERS 2022', 'k'],
  ivy24: ['Ivy D, et al. Embracing the challenges of neonatal and paediatric pulmonary hypertension (7th World Symposium on Pulmonary Hypertension). Eur Respir J. 2024;64(4):2401345.', '10.1183/13993003.01345-2024', L('7. WSPH 2024', '7th WSPH 2024'), 'k'],
  abman15: ['Abman SH, Hansmann G, Archer SL, et al. Pediatric pulmonary hypertension: guidelines from the American Heart Association and American Thoracic Society. Circulation. 2015;132(21):2037-99.', '10.1161/CIR.0000000000000329', 'AHA/ATS 2015', 'k'],
  praz25: ['Praz F, Borger MA, Lanz J, et al. 2025 ESC/EACTS Guidelines for the management of valvular heart disease. Eur Heart J. 2025.', '10.1093/eurheartj/ehaf194', 'ESC/EACTS 2025', 'k'],
  feltes11: ['Feltes TF, Bacha E, Beekman RH 3rd, et al. Indications for cardiac catheterization and intervention in pediatric cardiac disease: a scientific statement from the American Heart Association. Circulation. 2011;123(22):2607-52.', '10.1161/CIR.0b013e31821b1f10', 'AHA 2011', 'k'],
  mccrindle17: ['McCrindle BW, Rowley AH, Newburger JW, et al. Diagnosis, treatment, and long-term management of Kawasaki disease: a scientific statement for health professionals from the American Heart Association. Circulation. 2017;135(17):e927-e999.', '10.1161/CIR.0000000000000484', 'AHA 2017 Kawasaki', 'k'],
  monagle12: ['Monagle P, Chan AKC, Goldenberg NA, et al. Antithrombotic therapy in neonates and children: Antithrombotic Therapy and Prevention of Thrombosis, 9th ed: American College of Chest Physicians evidence-based clinical practice guidelines. Chest. 2012;141(2 Suppl):e737S-e801S.', '10.1378/chest.11-2308', 'CHEST 2012', 'k'],
  flynn17: ['Flynn JT, Kaelber DC, Baker-Smith CM, et al. Clinical practice guideline for screening and management of high blood pressure in children and adolescents. Pediatrics. 2017;140(3):e20171904.', '10.1542/peds.2017-1904', 'AAP 2017', 'k'],
  zoghbi17: ['Zoghbi WA, Adams D, Bonow RO, et al. Recommendations for noninvasive evaluation of native valvular regurgitation: a report from the American Society of Echocardiography. J Am Soc Echocardiogr. 2017;30(4):303-71.', '10.1016/j.echo.2017.01.007', 'ASE 2017', 'e'],
  baum17: ['Baumgartner H, Hung J, Bermejo J, et al. Recommendations on the echocardiographic assessment of aortic valve stenosis: a focused update from the EACVI and ASE. J Am Soc Echocardiogr. 2017;30(4):372-92.', '10.1016/j.echo.2017.02.009', 'EACVI/ASE 2017', 'e'],
  baum09: ['Baumgartner H, Hung J, Bermejo J, et al. Echocardiographic assessment of valve stenosis: EAE/ASE recommendations for clinical practice. J Am Soc Echocardiogr. 2009;22(1):1-23.', '10.1016/j.echo.2008.11.029', 'EAE/ASE 2009', 'e'],
  lang15: ['Lang RM, Badano LP, Mor-Avi V, et al. Recommendations for cardiac chamber quantification by echocardiography in adults: an update from the ASE and EACVI. J Am Soc Echocardiogr. 2015;28(1):1-39.e14.', '10.1016/j.echo.2014.10.003', 'ASE/EACVI 2015', 'e'],
  rudski10: ['Rudski LG, Lai WW, Afilalo J, et al. Guidelines for the echocardiographic assessment of the right heart in adults. J Am Soc Echocardiogr. 2010;23(7):685-713.', '10.1016/j.echo.2010.05.010', L('ASE 2010 sağ kalp', 'ASE 2010 right heart'), 'e'],
  lopez10: ['Lopez L, Colan SD, Frommelt PC, et al. Recommendations for quantification methods during the performance of a pediatric echocardiogram. J Am Soc Echocardiogr. 2010;23(5):465-95.', '10.1016/j.echo.2010.03.019', L('ASE 2010 pediatrik', 'ASE 2010 paediatric'), 'e'],
  nagueh16: ['Nagueh SF, Smiseth OA, Appleton CP, et al. Recommendations for the evaluation of left ventricular diastolic function by echocardiography: an update from the ASE and EACVI. J Am Soc Echocardiogr. 2016;29(4):277-314.', '10.1016/j.echo.2016.01.011', 'ASE/EACVI 2016', 'e'],
  pettersen08: ['Pettersen MD, Du W, Skeens ME, Humes RA. Regression equations for calculation of z scores of cardiac structures in a large cohort of healthy infants, children, and adolescents: an echocardiographic study. J Am Soc Echocardiogr. 2008;21(8):922-34.', '10.1016/j.echo.2008.02.006', 'Pettersen 2008', 'n'],
  cantinotti17: ['Cantinotti M, Giordano R, Scalese M, Murzi B, Assanta N, Spadoni I, et al. Nomograms for two-dimensional echocardiography derived valvular and arterial dimensions in Caucasian children. J Cardiol. 2017;69(1):208-15.', '10.1016/j.jjcc.2016.03.010', 'Cantinotti 2017', 'n'],
  kampmann00: ['Kampmann C, Wiethoff CM, Wenzel A, Stolz G, Betancor M, Wippermann CF, et al. Normal values of M mode echocardiographic measurements of more than 2000 healthy infants and children in central Europe. Heart. 2000;83(6):667-72.', '10.1136/heart.83.6.667', 'Kampmann 2000', 'n'],
  lopez17: ['Lopez L, Colan S, Stylianou M, et al. Relationship of echocardiographic z scores adjusted for body surface area to age, sex, race, and ethnicity: the Pediatric Heart Network Normal Echocardiogram Database. Circ Cardiovasc Imaging. 2017;10(11):e006979.', '10.1161/CIRCIMAGING.117.006979', 'PHN 2017', 'n'],
  devereux12: ['Devereux RB, de Simone G, Arnett DK, et al. Normal limits in relation to age, body size and gender of two-dimensional echocardiographic aortic root dimensions in persons ≥15 years of age. Am J Cardiol. 2012;110(8):1189-94.', '10.1016/j.amjcard.2012.05.063', 'Devereux 2012', 'n'],
  mccrindle07: ['McCrindle BW, Li JS, Minich LL, et al. Coronary artery involvement in children with Kawasaki disease: risk factors from analysis of serial normalized measurements. Circulation. 2007;116(2):174-9.', '10.1161/CIRCULATIONAHA.107.690875', L('Boston koroner', 'Boston coronary'), 'n'],
  loeys10: ['Loeys BL, Dietz HC, Braverman AC, et al. The revised Ghent nosology for the Marfan syndrome. J Med Genet. 2010;47(7):476-85.', '10.1136/jmg.2009.072785', 'Ghent 2010', 'n'],
  nakata84: ['Nakata S, Imai Y, Takanashi Y, et al. A new method for the quantitative standardization of cross-sectional areas of the pulmonary arteries in congenital heart diseases with decreased pulmonary blood flow. J Thorac Cardiovasc Surg. 1984;88(4):610-9.', '', 'Nakata 1984', 'n'],
  haycock78: ['Haycock GB, Schwartz GJ, Wisotsky DH. Geometric method for measuring body surface area: a height-weight formula validated in infants, children, and adults. J Pediatr. 1978;93(1):62-6.', '10.1016/s0022-3476(78)80601-5', 'Haycock 1978', 'f'],
  mosteller87: ['Mosteller RD. Simplified calculation of body-surface area. N Engl J Med. 1987;317(17):1098.', '10.1056/NEJM198710223171717', 'Mosteller 1987', 'f'],
  dubois16: ['Du Bois D, Du Bois EF. A formula to estimate the approximate surface area if height and weight be known. Arch Intern Med. 1916;17(6):863-71.', '', 'DuBois 1916', 'f'],
  lafarge70: ['LaFarge CG, Miettinen OS. The estimation of oxygen consumption. Cardiovasc Res. 1970;4(1):23-30.', '10.1093/cvr/4.1.23', 'LaFarge 1970', 'f'],
  seckeler15: ['Seckeler MD, Hirsch R, Beekman RH 3rd, Goldstein BH. A new predictive equation for oxygen consumption in children and adults with congenital and acquired heart disease. Heart. 2015;101(7):517-24.', '10.1136/heartjnl-2014-306378', 'Seckeler 2015', 'f'],
  flamm69: ['Flamm MD, Cohn KE, Hancock EW. Measurement of systemic cardiac output at rest and exercise in patients with atrial septal defect. Am J Cardiol. 1969;23(2):258-65.', '10.1016/0002-9149(69)90075-7', 'Flamm 1969', 'f'],
  antman80: ['Antman EM, Marsh JD, Green LH, Grossman W. Blood oxygen measurements in the assessment of intracardiac left to right shunts: a critical appraisal of methodology. Am J Cardiol. 1980;46(2):265-71.', '10.1016/0002-9149(80)90068-5', 'Antman 1980', 'f'],
  gorlin51: ['Gorlin R, Gorlin SG. Hydraulic formula for calculation of the area of the stenotic mitral valve, other cardiac valves, and central circulatory shunts. Am Heart J. 1951;41(1):1-29.', '10.1016/0002-8703(51)90002-6', 'Gorlin 1951', 'f'],
  hakki81: ['Hakki AH, Iskandrian AS, Bemis CE, et al. A simplified valve formula for the calculation of stenotic cardiac valve areas. Circulation. 1981;63(5):1050-5.', '10.1161/01.cir.63.5.1050', 'Hakki 1981', 'f'],
  yeager87: ['Yeager SB. Balloon selection for double balloon valvotomy. J Am Coll Cardiol. 1987;9(2):467-8.', '10.1016/s0735-1097(87)80409-6', 'Yeager 1987', 'f'],
  lau94: ['Lau KW, Hung JS. A simple balloon-sizing method in Inoue-balloon percutaneous transvenous mitral commissurotomy. Cathet Cardiovasc Diagn. 1994;33(2):120-9.', '10.1002/ccd.1810330207', 'Lau–Hung 1994', 'f'],
  wilkins88: ['Wilkins GT, Weyman AE, Abascal VM, et al. Percutaneous balloon dilatation of the mitral valve: an analysis of echocardiographic variables related to outcome and the mechanism of dilatation. Br Heart J. 1988;60(4):299-308.', '10.1136/hrt.60.4.299', 'Wilkins 1988', 'f'],
  choussat77: ['Choussat A, Fontan F, Besse P, et al. Selection criteria for Fontan\'s procedure. In: Anderson RH, Shinebourne EA, editors. Paediatric cardiology 1977. Edinburgh: Churchill Livingstone; 1978. p. 559-66.', '', 'Choussat 1977', 'f'],
  abbas03: ['Abbas AE, Fortuin FD, Schiller NB, et al. A simple method for noninvasive estimation of pulmonary vascular resistance. J Am Coll Cardiol. 2003;41(6):1021-7.', '10.1016/s0735-1097(02)02973-x', 'Abbas 2003', 'f'],
  chemla04: ['Chemla D, Castelain V, Humbert M, et al. New formula for predicting mean pulmonary artery pressure using systolic pulmonary artery pressure. Chest. 2004;126(4):1313-7.', '10.1378/chest.126.4.1313', 'Chemla 2004', 'f'],
  mahan83: ['Mahan G, Dabestani A, Gardin J, et al. Estimation of pulmonary artery pressure by pulsed Doppler echocardiography ' + L('[özet]', '[abstract]') + '. Circulation. 1983;68(Suppl III):III-367.', '', 'Mahan 1983', 'f'],
  nagueh97: ['Nagueh SF, Middleton KJ, Kopelen HA, et al. Doppler tissue imaging: a noninvasive technique for evaluation of left ventricular relaxation and estimation of filling pressures. J Am Coll Cardiol. 1997;30(6):1527-33.', '10.1016/s0735-1097(97)00344-6', 'Nagueh 1997', 'f'],
  tei95: ['Tei C, Ling LH, Hodge DO, et al. New index of combined systolic and diastolic myocardial performance: a simple and reproducible measure of cardiac function. J Cardiol. 1995;26(6):357-66.', '', 'Tei 1995', 'f'],
  devereux86: ['Devereux RB, Alonso DR, Lutas EM, et al. Echocardiographic assessment of left ventricular hypertrophy: comparison to necropsy findings. Am J Cardiol. 1986;57(6):450-8.', '10.1016/0002-9149(86)90771-x', 'Devereux 1986', 'f'],
  schwartz09: ['Schwartz GJ, Muñoz A, Schneider MF, et al. New equations to estimate GFR in children with CKD. J Am Soc Nephrol. 2009;20(3):629-37.', '10.1681/ASN.2008030287', 'Schwartz 2009', 'f'],
  inker21: ['Inker LA, Eneanya ND, Coresh J, et al. New creatinine- and cystatin C-based equations to estimate GFR without race. N Engl J Med. 2021;385(19):1737-49.', '10.1056/NEJMoa2102953', 'CKD-EPI 2021', 'f'],
  cigarroa89: ['Cigarroa RG, Lange RA, Williams RH, Hillis LD. Dosing of contrast material to prevent contrast nephropathy in patients with renal disease. Am J Med. 1989;86(6 Pt 1):649-52.', '10.1016/0002-9343(89)90437-3', 'Cigarroa 1989', 'f'],
  jegath10: ['Jegatheeswaran A, Pizarro C, Caldarone CA, et al. Echocardiographic definition and surgical decision-making in unbalanced atrioventricular septal defect: a Congenital Heart Surgeons\' Society multiinstitutional study. Circulation. 2010;122(11 Suppl):S209-15.', '10.1161/CIRCULATIONAHA.109.925636', 'Jegatheeswaran 2010', 'n'],
  cohen96: ['Cohen MS, Jacobs ML, Weinberg PM, Rychik J. Morphometric analysis of unbalanced common atrioventricular canal using two-dimensional echocardiography. J Am Coll Cardiol. 1996;28(4):1017-23.', '10.1016/s0735-1097(96)00262-8', 'Cohen 1996', 'n'],
  cohen13: ['Cohen MS, Jegatheeswaran A, Baffa JM, et al. Echocardiographic features defining right dominant unbalanced atrioventricular septal defect: a multi-institutional Congenital Heart Surgeons\' Society study. Circ Cardiovasc Imaging. 2013;6(4):508-13.', '10.1161/CIRCIMAGING.112.000189', 'Cohen 2013', 'n'],
  szwast11: ['Szwast AL, Marino BS, Rychik J, et al. Usefulness of left ventricular inflow index to predict successful biventricular repair in right-dominant unbalanced atrioventricular canal. Am J Cardiol. 2011;107(1):103-9.', '10.1016/j.amjcard.2010.08.052', 'Szwast 2011', 'n'],
  lugones17: ['Lugones I, Biancolini MF, Biancolini JC, et al. Feasibility of biventricular repair in right dominant unbalanced atrioventricular septal defect: a new echocardiographic metric to refine surgical decision-making. World J Pediatr Congenit Heart Surg. 2017;8(4):460-7.', '10.1177/2150135117716420', 'Lugones 2017', 'n'],
  meza19: ['Meza JM, Devlin PJ, Overman DM, et al. The Congenital Heart Surgeon\'s Society complete atrioventricular septal defect cohort: baseline, preintervention echocardiographic characteristics. Semin Thorac Cardiovasc Surg. 2019;31(1):80-6.', '10.1053/j.semtcvs.2018.02.004', 'Meza 2019', 'n'],
  nathan17: ['Nathan M, Emani S, IJsselhof R, et al. Mid-term outcomes in unbalanced complete atrioventricular septal defect: role of biventricular conversion from single-ventricle palliation. Eur J Cardiothorac Surg. 2017;52(3):565-72.', '10.1093/ejcts/ezx129', 'Nathan 2017', 'n'],
  ma19: ['Ma XJ, Huang GY. Prediction of biventricular repair by echocardiography in borderline ventricle. Chin Med J (Engl). 2019;132(17):2105-8.', '10.1097/CM9.0000000000000375', 'Ma 2019', 'n'],
  rhodes91: ['Rhodes LA, Colan SD, Perry SB, et al. Predictors of survival in neonates with critical aortic stenosis. Circulation. 1991;84(6):2325-35.', '10.1161/01.cir.84.6.2325', 'Rhodes 1991', 'f'],
  lofland01: ['Lofland GK, McCrindle BW, Williams WG, et al. Critical aortic stenosis in the neonate: a multi-institutional study of management, outcomes, and risk factors. J Thorac Cardiovasc Surg. 2001;121(1):10-27.', '10.1067/mtc.2001.111207', 'CHSS 2001', 'f'],
  colan06: ['Colan SD, McElhinney DB, Crawford EC, et al. Validation and re-evaluation of a discriminant model predicting anatomic suitability for biventricular repair in neonates with aortic stenosis. J Am Coll Cardiol. 2006;47(9):1858-65.', '10.1016/j.jacc.2006.02.020', 'Colan 2006', 'f'],
  minich00: ['Minich LL, Tani LY, Ritter S, et al. Usefulness of the preoperative tricuspid/mitral valve ratio for predicting outcome in pulmonary atresia with intact ventricular septum. Am J Cardiol. 2000;85(11):1325-8.', '10.1016/s0002-9149(00)00764-5', 'Minich 2000', 'n'],
  salvin06: ['Salvin JW, McElhinney DB, Colan SD, et al. Fetal tricuspid valve size and growth as predictors of outcome in pulmonary atresia with intact ventricular septum. Pediatrics. 2006;118(2):e415-20.', '10.1542/peds.2006-0428', 'Salvin 2006', 'n'],
  maskatia18: ['Maskatia SA, Petit CJ, Travers CD, et al. Echocardiographic parameters associated with biventricular circulation and right ventricular growth following right ventricular decompression in patients with pulmonary atresia and intact ventricular septum: results from a multicenter study. Congenit Heart Dis. 2018;13(6):892-902.', '10.1111/chd.12671', 'Maskatia 2018', 'n'],
  cleuziou10: ['Cleuziou J, Schreiber C, Eicken A, et al. Predictors for biventricular repair in pulmonary atresia with intact ventricular septum. Thorac Cardiovasc Surg. 2010;58(6):339-44.', '10.1055/s-0030-1250101', 'Cleuziou 2010', 'n'],
  moulaert76: ['Moulaert AJ, Bruins CC, Oppenheimer-Dekker A. Anomalies of the aortic arch and ventricular septal defects. Circulation. 1976;53(6):1011-5.', '10.1161/01.cir.53.6.1011', 'Moulaert 1976', 'n'],
  karl92: ['Karl TR, Sano S, Brawn W, Mee RB. Repair of hypoplastic or interrupted aortic arch via sternotomy. J Thorac Cardiovasc Surg. 1992;104(3):688-95.', '', 'Karl 1992', 'f'],
  seese24: ['Seese L, Castrillon CD, Da Silva LDF, et al. Optimizing surgical selection for transposition with left ventricular outflow tract obstruction. Ann Thorac Surg. 2024;117(2):370-7.', '10.1016/j.athoracsur.2023.09.022', 'Seese 2024', 'f'],
  seese22: ['Seese L, Turbendian HK, Thibault D, et al. Utilization and outcomes of the Nikaidoh, Rastelli, and REV procedures: an analysis of The Society of Thoracic Surgeons Congenital Heart Surgery Database. Ann Thorac Surg. 2022;114(3):800-8.', '10.1016/j.athoracsur.2021.06.019', 'STS 2022', 'f'],
  hazekamp18: ['Hazekamp MG, Nevvazhay T, Sojak V. Nikaidoh vs Réparation à l\'Etage Ventriculaire vs Rastelli. Semin Thorac Cardiovasc Surg Pediatr Card Surg Annu. 2018;21:58-63.', '10.1053/j.pcsu.2017.10.001', 'Hazekamp 2018', 'f'],
  murtuza25: ['Murtuza B, Lehoux J, Morell VO. Single and double root translocation for transposition and malposition of the great arteries. Semin Thorac Cardiovasc Surg Pediatr Card Surg Annu. 2025;28:51-9.', '10.1053/j.pcsu.2025.01.001', 'Murtuza 2025', 'f'],
  yeh07: ['Yeh T Jr, Ramaciotti C, Leonard SR, Roy L, Nikaidoh H. The aortic translocation (Nikaidoh) procedure: midterm results superior to the Rastelli procedure. J Thorac Cardiovasc Surg. 2007;133(2):461-9.', '10.1016/j.jtcvs.2006.10.016', 'Yeh 2007', 'f'],
  jacobs21: ['Jacobs ML, Jacobs JP, Thibault D, et al. Updating an empirically based tool for analyzing congenital heart surgery mortality. World J Pediatr Congenit Heart Surg. 2021;12(2):246-81.', '10.1177/2150135121991528', 'STAT 2020', 'n'],
  sts20: ['The Society of Thoracic Surgeons. STS Congenital Heart Surgery Database, Appendix C: STAT Mortality Categories (24 June 2020) [' + L('İnternet', 'Internet') + ']. ' + L('Erişim adresi', 'Available from') + ': https://www.sts.org/sites/default/files/CHSD%20Appendix%20C%20-%20STAT%20Categories.pdf', '', L('STS Ek C', 'STS Appendix C'), 'n'],
  kent13: ['Kent DM, Ruthazer R, Weimar C, et al. An index to identify stroke-related vs incidental patent foramen ovale in cryptogenic stroke. Neurology. 2013;81(7):619-25.', '10.1212/WNL.0b013e3182a08d59', 'RoPE 2013', 'f'],
  kent21: ['Kent DM, Saver JL, Kasner SE, et al. Heterogeneity of treatment effects in an analysis of pooled individual patient data from randomized trials of device closure of patent foramen ovale after stroke. JAMA. 2021;326(22):2277-86.', '10.1001/jama.2021.20956', 'PASCAL 2021', 'f'],
  elgendy20: ['Elgendy AY, Saver JL, Amin Z, et al. Proposal for updated nomenclature and classification of potential causative mechanism in patent foramen ovale-associated stroke. JAMA Neurol. 2020;77(7):878-86.', '10.1001/jamaneurol.2020.0458', 'Elgendy 2020', 'n'],
  kavinsky22: ['Kavinsky CJ, Szerlip M, Goldsweig AM, et al. SCAI guidelines for the management of patent foramen ovale. J Soc Cardiovasc Angiogr Interv. 2022;1(4):100039.', '10.1016/j.jscai.2022.100039', 'SCAI 2022', 'k'],
  laskey07: ['Laskey WK, Jenkins C, Selzer F, et al. Volume-to-creatinine clearance ratio: a pharmacokinetically based risk factor for prediction of early creatinine increase after percutaneous coronary intervention. J Am Coll Cardiol. 2007;50(7):584-90.', '10.1016/j.jacc.2007.03.058', 'Laskey 2007', 'f']
};
const attr = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
function refChip(k) {
  const r = REFS[k];
  if (!r) return '';
  return r[1] ? `<a class="rc" href="https://doi.org/${r[1]}" target="_blank" rel="noopener" title="${attr(r[0])}">${r[2]}</a>` : `<a class="rc" href="${SITE.base}${SITE.pages.kaynak || ''}#ref-${k}" title="${attr(r[0])}">${r[2]}</a>`;
}
function refsView() {
  const sec = [['k', L('Kılavuzlar ve bilimsel bildirgeler', 'Guidelines and scientific statements')], ['e', L('Ekokardiyografi önerileri', 'Echocardiography recommendations')], ['n', L('Normatif veri, z-skorları ve tanı ölçütleri', 'Normative data, z-scores and diagnostic criteria')], ['f', L('Denklemler ve yöntem makaleleri', 'Equations and method papers')]];
  const lim = EN ? [
    'PHN z-scores apply to 0–18 years and the Devereux aortic root z-score to ≥15 years. For the adult ascending aorta, absolute diameters and indices are used instead of an age-specific z-score.',
    'ESC 2024 gives gene-specific Loeys–Dietz thresholds in a figure; this version codes only the general ESC threshold (>45 mm) and the principle of gene-based adjustment. Gene-specific numeric thresholds are taken from ACC/AHA 2022 Table 11.',
    'The Turner-specific z-score (ESC 2024 z >3.5 and >4 thresholds) is not calculated; enter it manually.',
    'Device disc sizes differ by manufacturer; confirm with the instructions-for-use table before selection.',
    'This tool is for clinical decision support and education; diagnosis and treatment decisions rest with the treating physician.'
  ] : [
    'PHN z-skorları 0–18 yaş, Devereux aort kökü z-skoru ≥15 yaş için geçerlidir. Erişkin asendan aorta için yaşa özgü z-skoru yerine mutlak çap ve indeksler kullanıldı.',
    'ESC 2024\'ün Loeys–Dietz için gen-spesifik eşikleri bir şekilde verilir; bu sürümde ESC tarafında yalnız genel eşik (>45 mm) ve "gene göre ayarlanabilir" ilkesi kodlandı. Gen-spesifik sayısal eşikler ACC/AHA 2022 Tablo 11\'den alındı.',
    'Turner\'e özgü z-skoru (ESC 2024 z >3,5 ve >4 eşikleri) hesaplanmaz; elle girilir.',
    'Cihaz disk boyutları üreticiye göre değişir; seçim öncesi kullanım kılavuzu (IFU) tablosu ile doğrulanmalıdır.',
    'Bu araç klinik karar destek ve eğitim amaçlıdır; tanı ve tedavi kararı hekimin klinik değerlendirmesine aittir.'
  ];
  return `<header class="mh">${icon('kaynak', 'lg')}<div><h1>${L('Kaynaklar', 'References')}</h1><p>${L('Tüm DOI\'ler PubMed üzerinden doğrulandı. Kılavuz eşikleri yayımlanmış öneri tablolarından aktarılmıştır; sınıf belirtilmeyen ("öneri") maddeler için kılavuzun tam metnine bakın.', 'All DOIs were verified through PubMed. Guideline thresholds are transcribed from the published recommendation tables; for items without a class ("statement"), see the full guideline text.')}</p></div></header>
  <div class="refl">${sec.map(([k, t]) => `<section><h3>${t}</h3><ol>${Object.keys(REFS).filter(x => REFS[x][3] === k).map(x => `<li id="ref-${x}">${REFS[x][0]}${REFS[x][1] ? ` doi: <a href="https://doi.org/${REFS[x][1]}" target="_blank" rel="noopener">${REFS[x][1]}</a>` : ''}</li>`).join('')}</ol></section>`).join('')}
  <section class="lim"><h3>${L('Kapsam ve sınırlar', 'Scope and limitations')}</h3><ul>${lim.map(x => `<li>${x}</li>`).join('')}</ul></section></div>`;
}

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

})();
