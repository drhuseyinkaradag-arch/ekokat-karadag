const K = require('../src/calc.js');
let fails = 0;
const near = (name, got, exp, tol) => {
  const ok = Math.abs(got - exp) <= tol;
  if (!ok) fails++;
  console.log((ok ? 'ok  ' : 'FAIL') + ' ' + name + ': ' + (typeof got === 'number' ? got.toFixed(4) : got) + ' (beklenen ' + exp + ' ±' + tol + ')');
};
const is = (name, got, exp) => { const ok = got === exp; if (!ok) fails++; console.log((ok ? 'ok  ' : 'FAIL') + ' ' + name + ': ' + JSON.stringify(got) + ' (beklenen ' + JSON.stringify(exp) + ')'); };

const bH = K.bsa.haycock(64, 182), bD = K.bsa.dubois(64, 182), bM = K.bsa.mosteller(64, 182);
near('Haycock 64kg/182cm', bH, 1.788, 0.005);
near('Mosteller 64kg/182cm', bM, Math.sqrt(64 * 182 / 3600), 1e-9);
near('DuBois 70kg/175cm', K.bsa.dubois(70, 175), 1.85, 0.01);
near('LaFarge 17y E nabız 72', K.vo2LaFarge(17, 'M', 72), 132.8, 0.2);
near('Seckeler 1y 10kg', K.vo2Seckeler(1, 10, 0, 0), 163.8, 0.2);
near('PHN mitral 11mm VYA 0.3 (makale örneği z≈-1,0)', K.phnZ('MVLAT', 11, 0.3), -1.0, 0.05);
near('PHN kök ortalaması VYA 1 → 20,6 mm', K.phnAt('ROOT', 0, 1), 20.6, 1e-9);
near('Boston LMCA ortalama VYA 1 → z=0', K.bosZ('LMCA', K.bosMean('LMCA', 1) * 10, 1), 0, 1e-9);
is('Kawasaki z 6, 7mm', K.kawasaki(6, 7).c, 'Orta anevrizma');
is('Kawasaki z 6, 8mm', K.kawasaki(6, 8).c, 'Büyük / dev anevrizma');
is('Kawasaki z 2.2', K.kawasaki(2.2, 3).c, 'Yalnız dilatasyon');
const dv = K.devRoot(46, 17, bD, 'M');
console.log('     Devereux kök 46mm 17y E: beklenen', dv.pred.toFixed(1), 'mm, z', dv.z.toFixed(2));
near('Gorlin AV', K.gorlinAV(5, 70, 0.33, 50), 0.691, 0.005);
near('Nakata 10/10 VYA 1', K.nakata(10, 10, 1), 157.08, 0.01);
near('CKD-EPI 2021 50y E Cr1.0', K.ckdepi21(1.0, 50, 'M'), 91.7, 0.3);
near('Çift balon 10+10', K.dblBalloon(10, 10), 16.37, 0.01);
is('Inoue 147 cm', K.inoue(147), 25);
near('LV kitle 1.0/5.0/1.0 cm', K.lvMass(1.0, 5.0, 1.0), 0.8 * 1.04 * (343 - 125) + 0.6, 1e-9);
// Hemodinami örneği (ASD)
const vo2 = K.vo2LaFarge(17, 'M', 72) * bH;
const hm = K.hemo({ hb: 13.5, vo2, bsa: bH, sat: { svc: 68, ivc: 74, ra: 84, rv: 85, pa: 85, pv: 98, ao: 97 }, p: { mpap: 22, pawp: 9, mao: 78, mrap: 5 } });
near('Qp/Qs (içerik)', hm.QpQs, 2.12, 0.02);
near('Qp/Qs (satürasyon)', hm.QpQsSat, (97 - 69.5) / (98 - 85), 1e-9);
near('PVR', hm.PVR, 1.31, 0.02);
is('Basamak artışı sayısı', K.stepUp({ svc: 68, ra: 84, rv: 85, pa: 85 }).length, 1);
is('PH sınıf (erişkin)', K.phClass({ mpap: 30, pawp: 10, pvr: 4, ped: false }).c.startsWith('Prekapiller'), true);
is('PH sınıf (pediatrik, PVRi 2.5)', K.phClass({ mpap: 30, pawp: 10, pvri: 2.5, ped: true }).f, 'mid');

// Biventriküler adaylık
near('Rhodes örnek', K.rhodes(0.22, 0.9, 0.85, 1.0), 14 * 0.22 + 0.943 * (0.9 / 0.22) + 4.78 * 0.85 + 0.157 * (1.0 / 0.22) - 12.03, 1e-9);
near('Colan 2006 eşik çevresi', K.colan06(0.22, -2, 0.8, false), 10.98 * 0.22 - 1.12 + 4.712 - 6.78, 1e-9);
near('Elips MVA 8x6 mm', K.ellipseArea(8, 6), Math.PI / 4 * 0.48, 1e-9);
const av1 = K.avsd({ la: 1.0, ra: 3.0 });
near('AVVI 1/(1+3)', av1.avvi, 0.25, 1e-9);
is('AVVI 0,25 sağ baskın gri bölge', av1.zone + '/' + av1.dom, 'gray/R');
is('AVVI 0,15 → UVR', K.avsd({ avvi: 0.15 }).verdict, 'uvr');
is('AVVI 0,5 + LVII 0,7 → BVR', K.avsd({ avvi: 0.5, lvii0: 7, lvAnn: 10 }).verdict, 'bvr');
is('RoPE 25y risksiz kortikal', K.rope({ age: 25, cortical: true }), 10);
is('RoPE 65y HT DM sigara', K.rope({ age: 65, htn: true, dm: true, smoke: true }), 2);
is('PASCAL 8 + yüksek riskli', K.pascal(8, true), 'probable');
is('PASCAL 5 + yok', K.pascal(5, false), 'unlikely');
is('PASCAL 7 + yok', K.pascal(7, false), 'possible');
is('Ark: 3 kg, prox 3,5 mm, asc 8 mm', K.arch({ w: 3, asc: 8, prox: 3.5, dist: 3, isth: 2.8 }).n, 5);
is('RVB elverişli', K.rvb({ tv: 9, mv: 12, tvz: -1.5, rva: 7, morph: 'tri' }).verdict, 'bvr');
is('RVB RVDCC', K.rvb({ tv: 9, mv: 12, rvdcc: true }).verdict, 'uvr');
// Detroit (Pettersen 2008): ortalamada z = 0, geri dönüşüm tutarlı; PHN ile benzer düzey
near('Detroit LVEDD ort. VYA 1,0', K.detAt('LVEDD', 0, 1.0), 40.4, 0.1);
near('Detroit z geri dönüşüm', K.detZ('ROOT', K.detAt('ROOT', 2, 0.5), 0.5), 2, 1e-9);
near('Detroit kök ≈ PHN kök (VYA 0,5)', K.detAt('ROOT', 0, 0.5), K.phnAt('ROOT', 0, 0.5), 0.5);

// Cantinotti 2017 ve Kampmann 2000: makale tablolarıyla birebir
near('Cantinotti aort anulusu VYA 1,0', K.canAt('ANN', 0, 1.0), 15.64, 0.01);
near('Cantinotti RPA +2SD VYA 1,7', K.canAt('RPA', 2, 1.7), 19.75, 0.01);
near('Kampmann LVEDD VYA 1,0 ort.', K.kampAt('LVEDD', 0, 1.0, 30), 38.5, 1e-9);
near('Kampmann 3 kg yenidoğan LVEDD +2SD', K.kampAt('LVEDD', 2, 0.2, 3), 21.3, 1e-9);
near('Kampmann z üst sınır', K.kampZ('LVEDD', 45.3, 1.0, 30), 2, 1e-9);

// Aort — Marfan örneği
const ao = K.aorta({ dx: 'marfan', root: 46, asc: 34, prev: 42, months: 12, age: 17, sex: 'M', h: 182, bsa: bH, rf: {} });
is('Marfan büyüme hızı', Math.round(ao.m.growth), 4);
is('Marfan en yüksek sınıf', ao.top && ao.top.cls, '2a');
is('Marfan ESC IIa karşılandı', ao.R.some(r => r.src === 'ESC 2024' && r.cls === 'IIa' && r.met), true);
is('Marfan sonraki eşik 50 mm', ao.next && ao.next.thr, 50);
const ao2 = K.aorta({ dx: 'sporadic', root: 38, asc: 53, age: 60, sex: 'M', h: 175, bsa: 1.9, rf: {} });
is('Sporadik 53 mm: ESC IIa (>52)', ao2.R.some(r => r.src === 'ESC 2024' && r.cls === 'IIa' && r.met), true);
is('Sporadik 53 mm: ACC 2a', ao2.best['ACC/AHA 2022'].cls, '2a');
const ao3 = K.aorta({ dx: 'lds', gene: 'TGFBR2', root: 41, age: 25, sex: 'F', h: 160, bsa: 1.6, rf: { smallBody: true } });
is('LDS TGFBR2 kadın küçük vücut 41 mm: 2a', ao3.best['ACC/AHA 2022'].cls, '2a');
const ao4 = K.aorta({ dx: 'turner', asc: 36, age: 22, sex: 'F', h: 145, bsa: 1.4, rf: { bav: true } });
is('Turner ASI 2.57 + BAV: ACC 2a', ao4.best['ACC/AHA 2022'].cls, '2a');
const g1 = K.ghent({ z: 2.5, el: true, fh: false, age: 25 });
is('Ghent Ao+EL', g1.dx, true);
const tof = K.rtof({ sym: false, rf: 45, rvesvi: 92, rvef: 44, lvef: 58 });
is('rTOF ACC 2a (≥2 kriter)', tof.R.find(r => r.src.startsWith('ACC') && r.cls === '2a' && r.met) !== undefined, true);
const c = K.coa({ htn: true, p2p: 12, dCoA: 8, dDAo: 18 });
is('CoA HT + %56 daralma IIa', c.R[1].met, true);
console.log(fails ? '\n' + fails + ' TEST BAŞARISIZ' : '\nTüm testler geçti');
process.exit(fails ? 1 : 0);
