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
