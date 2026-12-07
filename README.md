# EkoKat

Konjenital ağırlıklı ekokardiyografi ve kalp kateterizasyonu hesaplayıcıları — Türkçe ve İngilizce, telefona kurulabilir, internetsiz çalışır.

**Site:** https://drhuseyinkaradag-arch.github.io/ekokat-karadag/ · **English:** https://drhuseyinkaradag-arch.github.io/ekokat-karadag/en/

60 hesaplayıcı, 11 modül: hastaya özel aort cerrahi eşiği (ACC/AHA 2022, ESC 2024, ESC ACHD 2020), oksimetri şemalı Fick hemodinamisi ve şant hesapları, PH sınıflaması (ESC/ERS 2022, 7. WSPH 2024), girişim planlama, opere Fallot'ta PVR endikasyonu, PHN 2017 z-skorları, Kawasaki koroner sınıflaması, kapak darlık ve yetersizlikleri, ventrikül fonksiyonu ve basınç tahmini. Tüm kaynaklar Vancouver biçiminde ve DOI bağlantılıdır. Her kartta **Rapor oluştur** düğmesi hasta bilgileri, girilen değerler, sonuçlar, kılavuz ölçütleri ve kaynaklarla yazdırılabilir bir rapor açar; tarayıcının yazdırma penceresinden PDF olarak kaydedilir. **Modülü temizle** o modüldeki bütün kartların örnek ölçümlerini siler; yaş, cinsiyet, boy, kilo ve VYA korunur.

> Klinik karar destek ve eğitim amaçlıdır; tıbbi cihaz değildir. Tanı ve tedavi kararı hekimin klinik değerlendirmesine aittir.

## Gizlilik

Değerler yalnızca tarayıcıda işlenir; sunucuya gönderilmez. Hasta bilgileri yalnızca açık sekmede tutulur. Çerez, analitik ya da üçüncü taraf kodu yoktur.

## Yapı

| Klasör | İçerik |
|---|---|
| `src/calc.js` | Hesap çekirdeği (saf fonksiyonlar, iki dilli) |
| `src/core.js`, `src/defs1.js`, `src/defs2.js`, `src/refs.js`, `src/boot.js` | Arayüz motoru, hesaplayıcı tanımları, kaynaklar, sayfa başlangıcı |
| `src/style.css`, `src/sw.js`, `src/assets/` | Stil, servis çalışanı, yazı tipleri ve simgeler |
| `tools/render.js` | Kartları derleme anında ön-işler (Node) |
| `build.py` | `docs/` klasörüne çok sayfalı siteyi üretir |
| `docs/` | Yayımlanan site (GitHub Pages) |
| `test/` | Formül testleri ve tarayıcı testleri |

## Derleme ve test

```bash
python3 build.py              # Node 18+ gerekir
node test/calc.test.js        # formül testleri
python3 test/site_check.py    # Playwright ile site testi (isteğe bağlı)
```

Simgeler ve paylaşım görselleri `python3 tools/make_assets.py` ile yeniden üretilir.

## İletişim

Hata bildirimi ve öneriler için [Issues](https://github.com/drhuseyinkaradag-arch/ekokat-karadag/issues). Lütfen hasta kimliğini ortaya çıkarabilecek bilgi eklemeyin.

---

**EkoKat** is a set of congenital-focused echocardiography and cardiac catheterization calculators in Turkish and English, installable and usable offline. For clinical decision support and education only; not a medical device.

Yazı tipi / Typeface: IBM Plex Sans, SIL Open Font License 1.1 (`src/assets/fonts/OFL.txt`).
