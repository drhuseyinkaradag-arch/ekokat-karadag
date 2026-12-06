#!/usr/bin/env python3
"""EkoKat — statik site derleyicisi.
src/ altındaki kaynaklardan docs/ klasörüne iki dilli (TR/EN), çok sayfalı, internetsiz çalışan
(PWA) bir site üretir. Hesaplayıcı kartları Node ile derleme anında ön-işlenir (tools/render.js).
Kullanım:  python3 build.py        (Node 18+ gerekir)"""
import hashlib
import html
import json
import shutil
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent / 'tools'))
import strip as pullback  # noqa: E402

ROOT = Path(__file__).resolve().parent
SRC = ROOT / 'src'
OUT = ROOT / 'docs'
ORIGIN = 'https://drhuseyinkaradag-arch.github.io'
BASEPATH = '/ekokat-karadag/'
SITE_URL = ORIGIN + BASEPATH
REPO = 'https://github.com/drhuseyinkaradag-arch/ekokat-karadag'
VERSION = '1.0'
DATE_ISO = '2026-12-06'
DATE = {'tr': '6 Aralık 2026', 'en': '6 December 2026'}

PAGES = {
    'tr': {'home': '', 'aort': 'aort/', 'kateter': 'kateter/', 'girisim': 'girisim/', 'konjenital': 'konjenital/', 'rn': 'rastelli-nikaidoh/', 'biv': 'biventrikuler/',
           'zskor': 'z-skor/', 'darlik': 'darlik/', 'yetersizlik': 'yetersizlik/', 'fonksiyon': 'fonksiyon/',
           'basinc': 'basinc/', 'hacim': 'hacim/', 'temel': 'temel/', 'kaynak': 'kaynaklar/', 'about': 'hakkinda/'},
    'en': {'home': 'en/', 'aort': 'en/aorta/', 'kateter': 'en/cath/', 'girisim': 'en/intervention/',
           'konjenital': 'en/congenital/', 'rn': 'en/rastelli-nikaidoh/', 'biv': 'en/biventricular/', 'zskor': 'en/z-scores/', 'darlik': 'en/stenosis/',
           'yetersizlik': 'en/regurgitation/', 'fonksiyon': 'en/function/', 'basinc': 'en/pressure/',
           'hacim': 'en/volume-flow/', 'temel': 'en/basics/', 'kaynak': 'en/references/', 'about': 'en/about/'},
}
CALC_GROUPS = ['aort', 'kateter', 'girisim', 'konjenital', 'rn', 'biv', 'zskor', 'darlik', 'yetersizlik', 'fonksiyon', 'basinc', 'hacim', 'temel']

LOGO = ('<svg viewBox="0 0 44 44" aria-hidden="true"><rect width="44" height="44" rx="10" fill="#17211f"/>'
        '<path d="M5 27h7l3-9 4 17 4-24 4 16h12" fill="none" stroke="#3fd69b" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
        '<circle cx="33" cy="27" r="3.4" fill="#ff5a64"/></svg>')

FONTS = [  # (alt küme, ağırlık)
    ('latin', 400), ('latin', 700), ('latin', 800),
    ('latin-ext', 400), ('latin-ext', 700), ('latin-ext', 800),
]
FONT_FILE = 'atkinson-hyperlegible-next-{sub}-{w}-normal.woff2'
RANGES = {
    'latin': 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
    'latin-ext': 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF',
    'greek': 'U+0370-0377,U+037A-037F,U+0384-038A,U+038C,U+038E-03A1,U+03A3-03FF',
}

# ----------------------------------------------------------------------------- metinler
T = {
    'tr': {
        'tagline': 'Konjenital ağırlıklı eko ve kateter hesaplayıcıları',
        'skip': 'İçeriğe geç', 'home': 'Ana sayfa', 'about': 'Hakkında', 'refs': 'Kaynaklar',
        'search': 'Hesaplayıcı ara', 'search_ph': 'Ara: Qp/Qs, Gorlin, PISA, Nakata, Marfan…',
        'site_nav': 'Site', 'modules': 'Modüller', 'switch': 'Switch to English',
        'patient': 'Hasta', 'pt_hint': 'Örnek hasta yüklü; değerleri değiştirin',
        'pt_reset': 'Örnek hastayı yükle', 'pt_clear': 'Temizle',
        'pt_note': 'Tüm kartlar bu değerleri kullanır. Değerler yalnızca bu sekmede, sayfalar arasında korunur; sekme kapanınca silinir ve hiçbir sunucuya gönderilmez. Açılışta örnek değerler (17 yaş, Marfan, ASD oksimetrisi) yüklüdür.',
        'noscript': 'Hesaplamaların güncellenmesi için JavaScript gerekir. Aşağıdaki sonuçlar örnek hasta içindir.',
        'disclaimer': 'Klinik karar destek ve eğitim amaçlıdır; tanı ve tedavi kararı hekimin klinik değerlendirmesine aittir. Eşikler 2022 ACC/AHA, 2024 ESC, 2020 ESC ACHD, 2025 ACC/AHA ACHD, 2022 ESC/ERS, 7. WSPH 2024 ve ASE/EACVI önerilerine dayanır.',
        'feedback': 'Hata bildir / öneri', 'install': 'Uygulamayı yükle', 'version': 'Sürüm',
        'calc_word': 'hesaplayıcı',
        'home_title': 'EkoKat · Konjenital eko ve kateter hesaplayıcıları',
        'home_desc': 'Konjenital kalp hastalığına odaklı {n} ekokardiyografi ve kalp kateterizasyonu hesaplayıcısı: hastaya özel aort cerrahi eşiği, Fick hemodinamisi, PHN z-skorları, girişim planlama ve kılavuz sınıflamaları.',
        'eyebrow': 'Pediatrik ve konjenital kardiyoloji',
        'h1': 'Eko odası ve kateter laboratuvarı için hesaplar',
        'lead': '{n} hesaplayıcı tek yerde: hastaya özel aort cerrahi eşiği, oksimetri şemalı Fick hemodinamisi, PHN z-skorları, girişim planlama ve kılavuz sınıflamaları. Hasta bilgisini bir kez girin; tüm kartlar onu kullansın.',
        'cta1': 'Aort cerrahi eşiği', 'cta2': 'Kateter hemodinamisi',
        'facts': ['Kayıt ve çerez yok', 'İnternetsiz çalışır', '{r} kaynak, DOI bağlantılı', 'Türkçe ve İngilizce'],
        'demo_t': 'Oksimetri şeması ve Fick hesabı', 'demo_s': 'örnek hasta',
        'strip_read': [('PA', '42/12 <small>ort 22</small>'), ('RA', '5 <small>mmHg</small>'), ('Qp/Qs', '2,12'), ('PVR', '1,31 <small>WU</small>')],
        'demo_c': 'Satürasyonları girin; şema renklenir, basamak artışı işaretlenir, Qp/Qs ve dirençler hesaplanır. Örnekte ASD\'li bir hasta var.',
        'open': 'Hemodinami panelini aç', 'open_calc': 'Aort hesaplayıcısını aç',
        'mod_h': 'Modüller', 'mod_p': 'Her modül ayrı bir sayfadır; kartlar hasta panelindeki yaş, boy, kilo, kan basıncı, Hb ve kreatinini ortak kullanır.',
        'feat_h': 'Öne çıkan araçlar', 'feat_p': 'Konjenital pratikte en sık başvurulan hesaplar; bağlantı doğrudan ilgili karta götürür.',
        'show_h': 'Hastaya özel aort cerrahi eşiği',
        'show_p': 'Tanı ve gen bilgisine göre ACC/AHA 2022, ESC 2024 ve ESC ACHD 2020 eşikleri tek cetvelde: hangi önerinin karşılandığı, sınıf düzeyi ve bir sonraki eşiğe kaç mm kaldığı görünür.',
        'how_h': 'Nasıl çalışır',
        'steps': [('Hastayı bir kez girin', 'Yaş, boy, kilo, kan basıncı, Hb ve kreatinin tüm kartlara akar; VYA ve z-skorları kendiliğinden hesaplanır.'),
                  ('Kılavuzu hastaya uygulayın', 'Eşikler sınıf düzeyiyle listelenir; her maddede karşılandı, karşılanmadı ya da kalan mm görünür.'),
                  ('Rapora aktarın', 'Kopyala düğmesi sonucu, hasta özetini ve kılavuz maddelerini düz metin olarak panoya alır.')],
        'inst_h': 'Telefona kurun, internetsiz kullanın',
        'inst_p': 'EkoKat bir web uygulamasıdır. Kurulduktan sonra ana ekrandan açılır ve kateter laboratuvarında bağlantı olmasa da çalışır.',
        'inst': [('iPhone ve iPad', 'Safari’de Paylaş düğmesine dokunun, “Ana Ekrana Ekle”yi seçin.'),
                 ('Android', 'Chrome menüsünden “Uygulamayı yükle” ya da “Ana ekrana ekle”yi seçin.'),
                 ('Bilgisayar', 'Chrome veya Edge adres çubuğundaki yükleme simgesine tıklayın.')],
        'priv': 'Girdiğiniz değerler yalnızca tarayıcınızda işlenir; hiçbir sunucuya gönderilmez.',
        'about_title': 'Hakkında · EkoKat',
        'about_desc': 'EkoKat’ın amacı, yöntemi, gizlilik ilkeleri, sorumluluk reddi, iletişim ve atıf bilgisi.',
        'nf_title': 'Sayfa bulunamadı', 'nf_p': 'Aradığınız sayfa taşınmış ya da hiç var olmamış olabilir.',
    },
    'en': {
        'tagline': 'Congenital-focused echo and cath calculators',
        'skip': 'Skip to content', 'home': 'Home', 'about': 'About', 'refs': 'References',
        'search': 'Search calculators', 'search_ph': 'Search: Qp/Qs, Gorlin, PISA, Nakata, Marfan…',
        'site_nav': 'Site', 'modules': 'Modules', 'switch': 'Türkçeye geç',
        'patient': 'Patient', 'pt_hint': 'Example patient loaded; change the values',
        'pt_reset': 'Load example patient', 'pt_clear': 'Clear',
        'pt_note': 'Every card uses these values. They are kept across pages in this tab only, are deleted when the tab closes and are never sent to a server. An example patient (17 years, Marfan, ASD oximetry) is loaded on opening.',
        'noscript': 'JavaScript is needed to update the calculations. The results below are for the example patient.',
        'disclaimer': 'For clinical decision support and education; diagnosis and treatment decisions rest with the treating physician. Thresholds are based on the 2022 ACC/AHA, 2024 ESC, 2020 ESC ACHD, 2025 ACC/AHA ACHD, 2022 ESC/ERS, 7th WSPH 2024 and ASE/EACVI recommendations.',
        'feedback': 'Report a problem / suggest', 'install': 'Install app', 'version': 'Version',
        'calc_word': 'calculators',
        'home_title': 'EkoKat · Congenital echo and cath calculators',
        'home_desc': '{n} congenital-focused echocardiography and cardiac catheterization calculators: patient-specific aortic surgical thresholds, Fick haemodynamics, PHN z-scores, intervention planning and guideline classifications.',
        'eyebrow': 'Paediatric and congenital cardiology',
        'h1': 'Calculations for the echo room and the cath lab',
        'lead': '{n} calculators in one place: patient-specific aortic surgical thresholds, Fick haemodynamics with an oximetry diagram, PHN z-scores, intervention planning and guideline classifications. Enter the patient once; every card uses it.',
        'cta1': 'Aortic surgical threshold', 'cta2': 'Cath haemodynamics',
        'facts': ['No sign-up, no cookies', 'Works offline', '{r} references with DOIs', 'Turkish and English'],
        'demo_t': 'Oximetry diagram and Fick calculation', 'demo_s': 'example patient',
        'strip_read': [('PA', '42/12 <small>mean 22</small>'), ('RA', '5 <small>mmHg</small>'), ('Qp/Qs', '2.12'), ('PVR', '1.31 <small>WU</small>')],
        'demo_c': 'Enter the saturations; the diagram is coloured, step-ups are flagged and Qp/Qs and resistances are calculated. The example is a patient with an ASD.',
        'open': 'Open the haemodynamic panel', 'open_calc': 'Open the aorta calculator',
        'mod_h': 'Modules', 'mod_p': 'Each module is its own page; the cards share the age, height, weight, blood pressure, Hb and creatinine from the patient panel.',
        'feat_h': 'Featured tools', 'feat_p': 'The calculations used most often in congenital practice; each link opens the card directly.',
        'show_h': 'Patient-specific aortic surgical threshold',
        'show_p': 'ACC/AHA 2022, ESC 2024 and ESC ACHD 2020 thresholds for the diagnosis and gene on a single ruler: which recommendation is met, its class and how many millimetres remain to the next threshold.',
        'how_h': 'How it works',
        'steps': [('Enter the patient once', 'Age, height, weight, blood pressure, Hb and creatinine flow into every card; BSA and z-scores are calculated automatically.'),
                  ('Apply the guideline to the patient', 'Thresholds are listed with their class; each item shows met, not met or the millimetres still to go.'),
                  ('Copy into your report', 'The copy button puts the result, a patient summary and the guideline items on the clipboard as plain text.')],
        'inst_h': 'Install on your phone, use it offline',
        'inst_p': 'EkoKat is a web app. Once installed it opens from the home screen and works in the cath lab even without a connection.',
        'inst': [('iPhone and iPad', 'In Safari tap the Share button and choose “Add to Home Screen”.'),
                 ('Android', 'In the Chrome menu choose “Install app” or “Add to Home screen”.'),
                 ('Computer', 'Click the install icon in the Chrome or Edge address bar.')],
        'priv': 'The values you enter are processed only in your browser and are never sent to a server.',
        'about_title': 'About · EkoKat',
        'about_desc': 'Purpose, methods, privacy, disclaimer, contact and citation details for EkoKat.',
        'nf_title': 'Page not found', 'nf_p': 'The page you are looking for may have moved or never existed.',
    },
}

ABOUT = {
    'tr': '''<article class="prose">
<h1>Hakkında</h1>
<p class="lede">EkoKat, konjenital kalp hastalığı olan çocuk ve erişkinlerin ekokardiyografi ve kalp kateterizasyonu değerlendirmesinde sık kullanılan hesapları bir araya getiren ücretsiz bir klinik hesaplayıcı paketidir.</p>
<p>Pediatrik kardiyoloji uzmanı Dr. Hüseyin Karadağ tarafından, konjenital ve girişimsel kardiyoloji pratiğinin günlük gereksinimleri için hazırlanmıştır. Amaç, eko odasında ve kateter laboratuvarında aynı anda birkaç kaynağa bakma gereğini azaltmak ve kılavuz eşiklerini doğrudan hastaya uygulayabilmektir.</p>
<h2>Neler var?</h2>
<ul>
<li>{n} hesaplayıcı, {m} modül: aort ve cerrahi eşik, kateter hemodinamisi, girişim planlama, konjenital karar destek, pediatrik z-skorları, kapak darlık ve yetersizlikleri, ventrikül fonksiyonu, basınç tahmini, hacim ve akım, temel hesaplar.</li>
<li>Tanı ve gene göre hastaya özel aort cerrahi eşiği (ACC/AHA 2022, ESC 2024, ESC ACHD 2020); ASI, AHI, kesit alanı/boy, büyüme hızı ve 12 aylık öngörü.</li>
<li>Oksimetri şemalı hemodinami paneli: VO2 tahmini, Fick akımları, şant fraksiyonları, dirençler, PH sınıflaması ve kapatılabilirlik.</li>
<li>Pediatric Heart Network (2017) yapı z-skorları, Boston ve PHN koroner z-skorları ile AHA 2017 Kawasaki sınıflaması.</li>
</ul>
<h2>Yöntem</h2>
<p>Denklemler birincil kaynaklarından alındı; tüm DOI’ler PubMed üzerinden doğrulandı. Kılavuz eşikleri yayımlanmış öneri tablolarından aktarıldı ve her kartta kaynağıyla birlikte gösterilir. Hesap çekirdeği otomatik testlerle denetlenir. Denklemlerin geçerlilik aralıkları ve bilinen sınırlar <a href="../kaynaklar/">Kaynaklar</a> sayfasında listelenmiştir.</p>
<h2>Gizlilik</h2>
<p>Girdiğiniz değerler yalnızca tarayıcınızda işlenir; hiçbir sunucuya gönderilmez. Hasta bilgileri sayfalar arasında yalnızca açık sekmede tutulur ve sekme kapanınca silinir. Cihazınızda kalıcı olarak saklanan tek tercih, seçtiğiniz vücut yüzey alanı formülüdür. Çerez, analitik ya da üçüncü taraf takip kodu kullanılmaz; yazı tipleri de sitenin içinden yüklenir.</p>
<p>Site GitHub Pages üzerinde barındırılır. GitHub, sunucu erişim kayıtlarını (örneğin IP adresi) kendi gizlilik bildirimine göre işler.</p>
<p>Sitenin ne kadar kullanıldığını görmek için GoatCounter ile çerezsiz, anonim sayım yapılır: açılan sayfa, hangi hesaplayıcının kullanıldığı (yalnızca kartın adı), tarayıcı, ekran boyutu, ülke ve siteye gelinen adres. Girdiğiniz ölçümler ve hasta bilgileri bu sayıma hiçbir zaman dahil edilmez; ziyaretçiyi tanımlayan bir bilgi saklanmaz.</p>
<h2>Sorumluluk reddi</h2>
<p>EkoKat klinik karar destek ve eğitim amaçlıdır; tıbbi cihaz değildir. Sonuçlar ölçüm kalitesine, kullanılan denklemin geçerlilik aralığına ve kılavuzların yorumuna bağlıdır. Tanı ve tedavi kararı, hastayı değerlendiren hekimin klinik yargısına aittir. Kritik kararlardan önce değerleri ve eşikleri özgün kaynaklarından doğrulayın.</p>
<h2>İletişim ve katkı</h2>
<p>Hata bildirimi, eksik hesaplayıcı önerisi ya da kaynak düzeltmesi için GitHub üzerinden kayıt açabilirsiniz: <a href="{repo}/issues" rel="noopener">github.com/drhuseyinkaradag-arch/ekokat-karadag/issues</a>. Lütfen bildirimlere hasta kimliğini ortaya çıkarabilecek bilgi eklemeyin.</p>
<h2>Atıf</h2>
<p>Bu aracı bir yayında ya da sunumda kullanırsanız şu biçimde kaynak gösterebilirsiniz:</p>
<p class="cite">Karadağ H. EkoKat: konjenital ağırlıklı ekokardiyografi ve kateter hesaplayıcıları [İnternet]. 2026 [erişim tarihi: gün ay yıl]. Erişim adresi: {url}</p>
<h2>Sürüm geçmişi</h2>
<p class="ver"><b>1.0</b> · {date} — İlk yayın: {n} hesaplayıcı, {m} modül, Türkçe ve İngilizce arayüz, telefona kurulum ve internetsiz kullanım.</p>
<h2>Yazı tipi</h2>
<p>Atkinson Hyperlegible Next (Braille Institute), SIL Open Font License 1.1 ile kullanılmaktadır (<a href="../assets/fonts/OFL.txt">lisans metni</a>). Düşük görmede okunurluk için tasarlanmıştır; 1, l ve I ile 0 ve O harf rakam karışıklığını azaltır.</p>
</article>''',
    'en': '''<article class="prose">
<h1>About</h1>
<p class="lede">EkoKat is a free suite of clinical calculators that brings together the calculations used most often when assessing children and adults with congenital heart disease by echocardiography and cardiac catheterization.</p>
<p>It was built by Dr. Hüseyin Karadağ, paediatric cardiologist, for the day-to-day needs of congenital and interventional cardiology practice. The aim is to cut down on juggling several sources in the echo room and the cath lab, and to apply guideline thresholds directly to the patient.</p>
<h2>What is included</h2>
<ul>
<li>{n} calculators in {m} modules: aorta and surgical thresholds, cath haemodynamics, intervention planning, congenital decision support, paediatric z-scores, valve stenosis and regurgitation, ventricular function, pressure estimation, volume and flow, and basic calculations.</li>
<li>Patient-specific aortic surgical thresholds by diagnosis and gene (ACC/AHA 2022, ESC 2024, ESC ACHD 2020), with ASI, AHI, area/height, growth rate and a 12-month projection.</li>
<li>A haemodynamic panel with an oximetry diagram: VO2 estimation, Fick flows, shunt fractions, resistances, PH classification and operability.</li>
<li>Pediatric Heart Network (2017) structure z-scores, Boston and PHN coronary z-scores and the AHA 2017 Kawasaki classification.</li>
</ul>
<h2>Methods</h2>
<p>Equations are taken from their primary sources, and every DOI was verified through PubMed. Guideline thresholds are transcribed from the published recommendation tables and shown with their source on each card. The calculation core is checked by automated tests. Validity ranges and known limitations are listed on the <a href="../references/">References</a> page.</p>
<h2>Privacy</h2>
<p>The values you enter are processed only in your browser and are never sent to a server. Patient details are kept across pages in the open tab only and are deleted when the tab closes. The one preference stored on your device is the body surface area formula you choose. There are no cookies, analytics or third-party trackers, and the fonts are served from the site itself.</p>
<p>The site is hosted on GitHub Pages. GitHub processes server access logs (such as IP addresses) under its own privacy statement.</p>
<p>To see how much the site is used, GoatCounter records cookie-free, anonymous counts: the page opened, which calculator was used (the card name only), browser, screen size, country and referring address. The measurements and patient details you enter are never included, and nothing that identifies a visitor is stored.</p>
<h2>Disclaimer</h2>
<p>EkoKat is intended for clinical decision support and education; it is not a medical device. Results depend on measurement quality, the validity range of each equation and how the guidelines are interpreted. Diagnosis and treatment decisions rest with the clinical judgement of the physician caring for the patient. Check values and thresholds against the original sources before any critical decision.</p>
<h2>Contact and contributions</h2>
<p>To report a problem, suggest a missing calculator or correct a reference, open an issue on GitHub: <a href="{repo}/issues" rel="noopener">github.com/drhuseyinkaradag-arch/ekokat-karadag/issues</a>. Please do not include anything that could identify a patient.</p>
<h2>How to cite</h2>
<p>If you use this tool in a publication or presentation, you can cite it as:</p>
<p class="cite">Karadağ H. EkoKat: congenital-focused echocardiography and catheterization calculators [Internet]. 2026 [cited year month day]. Available from: {url}</p>
<h2>Version history</h2>
<p class="ver"><b>1.0</b> · {date} — First release: {n} calculators, {m} modules, Turkish and English interface, installable and usable offline.</p>
<h2>Typeface</h2>
<p>Atkinson Hyperlegible Next (Braille Institute) is used under the SIL Open Font License 1.1 (<a href="../../assets/fonts/OFL.txt">licence text</a>). It was designed for legibility in low vision and keeps 1, l and I, and 0 and O, clearly apart.</p>
</article>''',
}


# ----------------------------------------------------------------------------- yardımcılar
def esc(s):
    return html.escape(s, quote=True)


def base_for(path):
    depth = path.count('/')
    return './' if depth == 0 else '../' * depth


def render(lang, gbase, hbase):
    r = subprocess.run(['node', str(ROOT / 'tools' / 'render.js'), lang, gbase, hbase, str(SRC)],
                       capture_output=True, text=True, check=True)
    return json.loads(r.stdout)


def head(lang, key, path, title, desc, base, ver, extra=''):
    other = 'en' if lang == 'tr' else 'tr'
    trp, enp = PAGES['tr'][key], PAGES['en'][key]
    manifest = 'manifest.webmanifest' if lang == 'tr' else 'manifest-en.webmanifest'
    return f'''<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{SITE_URL}{path}">
<link rel="alternate" hreflang="tr" href="{SITE_URL}{trp}">
<link rel="alternate" hreflang="en" href="{SITE_URL}{enp}">
<link rel="alternate" hreflang="x-default" href="{SITE_URL}{trp}">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0b1110" media="(prefers-color-scheme: dark)">
<meta name="color-scheme" content="light dark">
<link rel="manifest" href="{base}{manifest}">
<link rel="icon" href="{base}assets/icons/favicon.svg" type="image/svg+xml">
<link rel="icon" href="{base}assets/icons/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="{base}assets/icons/apple-touch-icon.png">
<meta name="apple-mobile-web-app-title" content="EkoKat">
<meta property="og:type" content="website">
<meta property="og:site_name" content="EkoKat">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{SITE_URL}{path}">
<meta property="og:image" content="{SITE_URL}assets/og-{lang}.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="{'tr_TR' if lang == 'tr' else 'en_US'}">
<meta property="og:locale:alternate" content="{'en_US' if lang == 'tr' else 'tr_TR'}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="{base}assets/fonts/atkinson-hyperlegible-next-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{base}assets/app.css?v={ver}">
<script src="{base}assets/app.js?v={ver}" defer></script>{extra}
</head>'''


def topbar(lang, key, base, with_search=True):
    t = T[lang]
    other = 'en' if lang == 'tr' else 'tr'
    alt = PAGES[other][key]
    srch = (f'<label class="srch"><span class="sr">{t["search"]}</span><input id="q" type="search" '
            f'placeholder="{esc(t["search_ph"])}" autocomplete="off" enterkeyhint="search"></label>') if with_search else ''
    cur = ' aria-current="page"' if key == 'about' else ''
    return f'''<a class="skip" href="#main">{t["skip"]}</a>
<header class="top">
  <a class="brand" href="{base}{PAGES[lang]["home"]}">{LOGO}<span><span class="bn">EkoKat</span></span></a>
  {srch}
  <nav class="tnav" aria-label="{t["site_nav"]}"><a href="{base}{PAGES[lang]["about"]}"{cur}>{t["about"]}</a><a class="lng" href="{base}{alt}" hreflang="{other}" lang="{other}" title="{esc(t["switch"])}" data-alt>{other.upper()}</a></nav>
</header>'''


def patient_panel(lang, R):
    t = T[lang]
    return f'''<details class="pt" id="ptBox" open>
  <summary><span class="pth">{t["patient"]}</span><span id="chip" class="chip">{R["chip"]}</span><span class="ptx">{t["pt_hint"]}</span></summary>
  <form id="pt" class="ptf" autocomplete="off" onsubmit="return false">{R["ptForm"]}</form>
  <div class="pta"><button type="button" class="btn gh" id="ptReset">{t["pt_reset"]}</button><button type="button" class="btn gh" id="ptClear">{t["pt_clear"]}</button><p class="ptn">{t["pt_note"]}</p></div>
</details>'''


def footer(lang, base):
    t = T[lang]
    P = PAGES[lang]
    return f'''<footer class="foot"><div class="fw0">
  <p><b>EkoKat</b> · {t["disclaimer"]}</p>
  <p class="fl0"><a href="{base}{P["home"]}">{t["home"]}</a><a href="{base}{P["kaynak"]}">{t["refs"]}</a><a href="{base}{P["about"]}">{t["about"]}</a><a href="{REPO}/issues" rel="noopener">{t["feedback"]}</a><button type="button" class="lnk" data-install hidden>{t["install"]}</button></p>
  <p class="fv">{t["version"]} {VERSION} · {DATE[lang]}</p>
</div></footer>'''


def shell(lang, R, cur, view, base):
    t = T[lang]
    return f'''<div class="shell">
  <nav id="nav" class="nav" aria-label="{t["modules"]}">{R["navs"][cur]}</nav>
  <main id="main" tabindex="-1">
    <noscript><p class="warn">{t["noscript"]}</p></noscript>
    <div id="view">{view}</div>
    <div id="sres" hidden></div>
  </main>
</div>'''


def home_main(lang, R):
    t = T[lang]
    P = PAGES[lang]
    hb = './' if lang == 'tr' else '../'
    n, r = R['calcCount'], R['refCount']
    facts = ''.join(f'<li>{f.format(r=r)}</li>' for f in t['facts'])
    steps = ''.join(f'<li><b>{a}</b><p>{b}</p></li>' for a, b in t['steps'])
    inst = ''.join(f'<div><b>{a}</b><p>{b}</p></div>' for a, b in t['inst'])
    ah = R['aortaHead']
    nxt = f'<p>{R["aortaNext"][0]}: {R["aortaNext"][1]}</p>' if R['aortaNext'] else ''
    aort, kat = hb + P['aort'], hb + P['kateter']
    rd = t['strip_read']
    read = ''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a, b in rd)
    return f'''<main id="main" class="home" tabindex="-1">
  <section class="hero">
    <div>
      <h1>{t["h1"]}</h1>
      <p class="lead">{t["lead"].format(n=n)}</p>
      <div class="cta"><a class="btn" href="{aort}#aorta">{t["cta1"]}</a><a class="btn gh" href="{kat}#hemo">{t["cta2"]}</a></div>
      <label class="srch hsrch"><span class="sr">{t["search"]}</span><input id="q" type="search" placeholder="{esc(t["search_ph"])}" autocomplete="off" enterkeyhint="search"></label>
      <ul class="facts">{facts}</ul>
    </div>
    <figure class="strip">
      {pullback.svg(lang)}
      <figcaption><dl>{read}</dl></figcaption>
    </figure>
  </section>
  <div id="sres" hidden></div>
  <div id="view">
    <section class="sec" id="modules"><h2>{t["mod_h"]}</h2><p>{t["mod_p"]}</p>{R["tiles"]}</section>
    <section class="sec" id="featured"><h2>{t["feat_h"]}</h2><p>{t["feat_p"]}</p>
      <div class="show"><div><h3>{t["show_h"]}</h3><p>{t["show_p"]}</p>
        <p class="sr0">{ah["l"]}: <b>{ah["v"]}</b> {ah["u"]}</p><span class="tag {ah["f"]}">{ah["g"]}</span>{nxt}
        <a class="go" href="{aort}#aorta">{t["open_calc"]}</a></div>
        <div class="rul">{R["ruler"]}</div></div>
      <div class="show sh2"><div><h3>{t["demo_t"]}</h3><p>{t["demo_c"]}</p><a class="go" href="{kat}#hemo">{t["open"]}</a></div>
        <div class="demo">{R["oxi"]}</div></div>
      {R["featured"]}</section>
    <section class="sec"><h2>{t["how_h"]}</h2><ol class="steps">{steps}</ol></section>
    <section class="sec" id="install"><h2>{t["inst_h"]}</h2><p>{t["inst_p"]}</p><div class="inst">{inst}</div>
      <button type="button" class="btn" data-install hidden>{t["install"]}</button><p class="priv">{t["priv"]}</p></section>
  </div>
</main>'''


def jsonld(lang, R):
    d = {
        '@context': 'https://schema.org', '@type': 'WebApplication', 'name': 'EkoKat',
        'url': SITE_URL + PAGES[lang]['home'], 'inLanguage': lang, 'applicationCategory': 'HealthApplication',
        'operatingSystem': 'Any', 'isAccessibleForFree': True,
        'description': T[lang]['home_desc'].format(n=R['calcCount']),
        'author': {'@type': 'Person', 'name': 'Hüseyin Karadağ'},
        'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'TRY'},
    }
    return '\n<script type="application/ld+json">' + json.dumps(d, ensure_ascii=False) + '</script>'


def write(path, text):
    f = OUT / path / 'index.html' if (path == '' or path.endswith('/')) else OUT / path
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(text, encoding='utf-8')
    return f


def font_css():
    out = []
    for sub, w in FONTS:
        out.append(f'@font-face{{font-family:"Atkinson Hyperlegible Next";font-style:normal;font-weight:{w};font-display:swap;'
                   f'src:url(fonts/{FONT_FILE.format(sub=sub, w=w)}) format("woff2");unicode-range:{RANGES[sub]}}}')
    return '\n'.join(out) + '\n'


# ----------------------------------------------------------------------------- derleme
def main():
    if OUT.exists():
        shutil.rmtree(OUT)
    (OUT / 'assets').mkdir(parents=True)

    # Varlıklar
    shutil.copytree(SRC / 'assets' / 'fonts', OUT / 'assets' / 'fonts')
    shutil.copytree(SRC / 'assets' / 'icons', OUT / 'assets' / 'icons')
    for og in ('og-tr.png', 'og-en.png'):
        shutil.copy(SRC / 'assets' / og, OUT / 'assets' / og)

    css = font_css() + (SRC / 'style.css').read_text(encoding='utf-8')
    app = '\n'.join((SRC / f).read_text(encoding='utf-8') for f in ['core.js', 'refs.js', 'defs1.js', 'defs2.js', 'defs3.js', 'boot.js'])
    js = (SRC / 'calc.js').read_text(encoding='utf-8') + "\n;(function(){\n'use strict';\n" + app + '\n})();\n'
    (OUT / 'assets' / 'app.css').write_text(css, encoding='utf-8')
    (OUT / 'assets' / 'app.js').write_text(js, encoding='utf-8')
    ver = hashlib.sha1((css + js).encode('utf-8')).hexdigest()[:10]

    pages = []
    for lang in ('tr', 'en'):
        t = T[lang]
        P = PAGES[lang]
        gbase = '../' if lang == 'tr' else '../../'
        hbase = './' if lang == 'tr' else '../'
        R = render(lang, gbase, hbase)
        R['navs'] = R['nav']
        groups = {g['key']: g for g in R['groups']}
        n = R['calcCount']

        # Ana sayfa
        path = P['home']
        doc = (head(lang, 'home', path, t['home_title'], t['home_desc'].format(n=n), hbase, ver, jsonld(lang, R))
               + f'\n<body class="pg-home" data-base="{hbase}" data-group="" data-page="home">\n'
               + topbar(lang, 'home', hbase, with_search=False) + '\n' + home_main(lang, R) + '\n' + footer(lang, hbase) + '\n</body>\n</html>\n')
        write(path, doc)
        pages.append(('home', lang, path))

        # Modül sayfaları
        for key in CALC_GROUPS + ['kaynak']:
            path = P[key]
            g = groups[key]
            title = f'{g["name"]} · EkoKat'
            desc = g['desc']
            body = topbar(lang, key, gbase) + '\n'
            if key != 'kaynak':
                body += patient_panel(lang, R) + '\n'
            body += shell(lang, R, key, R['views'][key], gbase) + '\n' + footer(lang, gbase)
            doc = (head(lang, key, path, title, desc, gbase, ver)
                   + f'\n<body class="pg-mod" data-base="{gbase}" data-group="{key}" data-page="{key}">\n' + body + '\n</body>\n</html>\n')
            write(path, doc)
            pages.append((key, lang, path))

        # Hakkında
        path = P['about']
        about = ABOUT[lang].format(n=n, m=len(CALC_GROUPS), repo=REPO, url=SITE_URL, date=DATE[lang])
        doc = (head(lang, 'about', path, t['about_title'], t['about_desc'], gbase, ver)
               + f'\n<body class="pg-about" data-base="{gbase}" data-group="" data-page="about">\n'
               + topbar(lang, 'about', gbase) + '\n' + shell(lang, R, 'about', about, gbase) + '\n' + footer(lang, gbase) + '\n</body>\n</html>\n')
        write(path, doc)
        pages.append(('about', lang, path))

    # 404 (her derinlikte sunulabilir: mutlak yollar)
    nf = f'''<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sayfa bulunamadı · Page not found · EkoKat</title>
<meta name="robots" content="noindex">
<link rel="icon" href="{BASEPATH}assets/icons/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="{BASEPATH}assets/app.css?v={ver}">
</head>
<body>
<header class="top"><a class="brand" href="{BASEPATH}">{LOGO}<span><span class="bn">EkoKat</span></span></a></header>
<main class="nf">
<h1>{T["tr"]["nf_title"]}</h1><p>{T["tr"]["nf_p"]}</p>
<p lang="en"><b>{T["en"]["nf_title"]}.</b> {T["en"]["nf_p"]}</p>
<div class="cta"><a class="btn" href="{BASEPATH}">Ana sayfa</a><a class="btn gh" href="{BASEPATH}en/" lang="en">English home</a></div>
</main>
</body>
</html>
'''
    (OUT / '404.html').write_text(nf, encoding='utf-8')

    # Web uygulaması bildirimleri
    for lang, fname in (('tr', 'manifest.webmanifest'), ('en', 'manifest-en.webmanifest')):
        P = PAGES[lang]
        sc = [('aort', '#aorta', T[lang]['cta1']), ('kateter', '#hemo', T[lang]['cta2']),
              ('zskor', '', 'PHN z' if lang == 'en' else 'PHN z-skorları'), ('konjenital', '', 'Congenital' if lang == 'en' else 'Konjenital')]
        man = {
            'id': P['home'] or './', 'name': 'EkoKat', 'short_name': 'EkoKat',
            'description': T[lang]['tagline'], 'lang': lang, 'dir': 'ltr',
            'start_url': P['home'] or './', 'scope': './', 'display': 'standalone',
            'background_color': '#ffffff', 'theme_color': '#ffffff', 'categories': ['medical', 'health', 'education'],
            'icons': [
                {'src': 'assets/icons/icon-192.png', 'sizes': '192x192', 'type': 'image/png', 'purpose': 'any'},
                {'src': 'assets/icons/icon-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'any'},
                {'src': 'assets/icons/icon-maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'},
            ],
            'shortcuts': [{'name': name, 'url': P[k] + h, 'icons': [{'src': 'assets/icons/icon-192.png', 'sizes': '192x192'}]} for k, h, name in sc],
        }
        (OUT / fname).write_text(json.dumps(man, ensure_ascii=False, indent=2), encoding='utf-8')

    # Site haritası
    urls = []
    for key in ['home'] + CALC_GROUPS + ['kaynak', 'about']:
        for lang in ('tr', 'en'):
            alts = ''.join(f'<xhtml:link rel="alternate" hreflang="{l}" href="{SITE_URL}{PAGES[l][key]}"/>' for l in ('tr', 'en'))
            urls.append(f'  <url><loc>{SITE_URL}{PAGES[lang][key]}</loc><lastmod>{DATE_ISO}</lastmod>{alts}</url>')
    (OUT / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + '\n'.join(urls) + '\n</urlset>\n', encoding='utf-8')
    (OUT / '.nojekyll').write_text('', encoding='utf-8')

    # Servis çalışanı: önbellek listesi ve içerik sürümü
    pre = ['./'] + sorted({p for _, _, p in pages if p}) + ['404.html', 'manifest.webmanifest', 'manifest-en.webmanifest',
                                                            'assets/app.css', 'assets/app.js']
    pre += sorted('assets/fonts/' + f.name for f in (OUT / 'assets' / 'fonts').glob('*.woff2'))
    pre += ['assets/icons/' + n for n in ('favicon.svg', 'favicon-32.png', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png')]
    h = hashlib.sha1()
    for f in sorted(OUT.rglob('*')):
        if f.is_file():
            h.update(str(f.relative_to(OUT)).encode())
            h.update(f.read_bytes())
    swv = h.hexdigest()[:12]
    sw = (SRC / 'sw.js').read_text(encoding='utf-8').replace('__VER__', swv).replace('__LIST__', json.dumps(pre, indent=1))
    (OUT / 'sw.js').write_text(sw, encoding='utf-8')

    total = sum(f.stat().st_size for f in OUT.rglob('*') if f.is_file())
    print(f'docs/ hazır: {len(pages)} sayfa, {len(pre)} önbellek girdisi, {total / 1024:.0f} KB, sürüm {swv}')


if __name__ == '__main__':
    main()
