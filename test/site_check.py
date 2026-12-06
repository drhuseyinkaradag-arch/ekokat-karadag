"""Çok sayfalı site kontrolü (Playwright): sitenin GitHub Pages'teki gibi /ekokat-karadag/ altında sunulması,
konsol hataları, hesaplama hataları, yatay taşma, hasta bilgisinin sayfalar arası korunması, arama,
derin bağlantı, dil geçişi ve servis çalışanı ile internetsiz açılış. Ekran görüntüleri shots/site/ altına."""
import json
import socket
import subprocess
import sys
import tempfile
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent.parent
docs = root / 'docs'
shots = root / 'shots' / 'site'
shots.mkdir(parents=True, exist_ok=True)

tmp = Path(tempfile.mkdtemp())
(tmp / 'ekokat-karadag').symlink_to(docs)
with socket.socket() as s:
    s.bind(('127.0.0.1', 0))
    port = s.getsockname()[1]
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(port), '--bind', '127.0.0.1'], cwd=tmp,
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(0.8)
B = f'http://localhost:{port}/ekokat-karadag/'
import os
if os.environ.get('LIVE'):
    B = os.environ['LIVE']

PAGES = ['', 'aort/', 'kateter/', 'girisim/', 'konjenital/', 'rastelli-nikaidoh/', 'biventrikuler/', 'z-skor/', 'darlik/', 'yetersizlik/', 'fonksiyon/', 'basinc/',
         'hacim/', 'temel/', 'kaynaklar/', 'hakkinda/', 'en/', 'en/aorta/', 'en/cath/', 'en/intervention/', 'en/congenital/', 'en/rastelli-nikaidoh/', 'en/biventricular/',
         'en/z-scores/', 'en/stenosis/', 'en/regurgitation/', 'en/function/', 'en/pressure/', 'en/volume-flow/', 'en/basics/',
         'en/references/', 'en/about/']
errs, fails = [], []


def check(cond, msg):
    print(('ok   ' if cond else 'HATA ') + msg)
    if not cond:
        fails.append(msg)


try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        for vname, vw, vh, scheme in [('desk', 1366, 900, 'light'), ('mob', 390, 844, 'light'), ('dark', 1366, 900, 'dark')]:
            ctx = b.new_context(viewport={'width': vw, 'height': vh}, color_scheme=scheme, device_scale_factor=1,
                                service_workers='block')
            pg = ctx.new_page()
            pg.on('console', lambda m, v=vname: errs.append(f'{v} {m.type}: {m.text} @ {pg.url}') if m.type in ('error', 'warning') else None)
            pg.on('pageerror', lambda e, v=vname: errs.append(f'{v} pageerror: {e} @ {pg.url}'))
            pg.on('requestfailed', lambda r, v=vname: errs.append(f'{v} istek başarısız: {r.url}'))
            pg.on('response', lambda r, v=vname: errs.append(f'{v} HTTP {r.status}: {r.url}') if r.status >= 400 else None)
            todo = PAGES if vname == 'desk' else ['', 'aort/', 'kateter/', 'z-skor/', 'hakkinda/', 'en/', 'en/cath/']
            for path in todo:
                pg.goto(B + path)
                pg.wait_for_load_state('networkidle')
                n = pg.eval_on_selector_all('#view .card', 'els => els.length')
                bad = pg.eval_on_selector_all('.warn', "els => els.map(e => e.textContent).filter(t => /Hesaplama hatası|Calculation error/.test(t))")
                wide = pg.evaluate('document.documentElement.scrollWidth > window.innerWidth + 1')
                fig = pg.eval_on_selector_all('.fig svg', 'els => els.map(e => e.childElementCount)')
                print(f'{vname:5s} /{path:22s} kart={n:2d} hata={len(bad)} taşma={wide} şekil={fig}')
                if bad or wide:
                    fails.append(f'{vname} /{path}: hata={bad} taşma={wide}')
                if fig and min(fig) == 0:
                    fails.append(f'{vname} /{path}: şekil çizilmedi')
                if (vname == 'desk' and path in ('', 'aort/', 'kateter/', 'hakkinda/', 'en/', 'kaynaklar/')) or vname != 'desk':
                    nm = (path.strip('/').replace('/', '-') or 'home')
                    pg.screenshot(path=str(shots / f'{vname}-{nm}.png'), full_page=(path in ('', 'en/') and vname == 'desk'))
            if vname == 'desk':
                # Hasta bilgisi sayfalar arasında korunur
                pg.goto(B + 'aort/')
                pg.fill('#pt-h', '150')
                pg.fill('#pt-w', '40')
                pg.wait_for_timeout(200)
                chip = pg.inner_text('#chip')
                pg.goto(B + 'kateter/')
                pg.wait_for_load_state('networkidle')
                check(pg.input_value('#pt-h') == '150' and pg.input_value('#pt-w') == '40', 'Hasta boy/kilo kateter sayfasında korundu')
                check(pg.inner_text('#chip') == chip, f'Hasta özeti aynı: {chip!r}')
                bsa_card = pg.input_value('#hemo-hr')
                check(bsa_card != '', 'Kateter kartlarında bağlı alan dolu')
                pg.goto(B + 'en/cath/')
                pg.wait_for_load_state('networkidle')
                check(pg.input_value('#pt-h') == '150', 'Hasta bilgisi EN sayfada da korundu')
                pg.goto(B + 'aort/')
                pg.click('#ptReset')
                pg.wait_for_timeout(150)
                check(pg.input_value('#pt-h') == '182', 'Örnek hasta yeniden yüklendi')
                # Kart etkileşimi: tanı değişince sonuç güncellenir
                pg.select_option('#aorta-dx', 'lds')
                pg.select_option('#aorta-geneL', 'TGFBR2')
                pg.wait_for_timeout(150)
                big = pg.inner_text('#aorta .big').replace('\n', ' | ')
                check('Sınıf' in big or 'öneri' in big, 'LDS TGFBR2 özeti: ' + big)
                # Arama (ana sayfa): sonuçlar görünür, temizleyince içerik döner
                pg.goto(B)
                pg.fill('#q', 'gorlin')
                pg.wait_for_timeout(450)
                res = pg.eval_on_selector_all('#sres .card h3', 'els => els.map(e => e.textContent)')
                check(len(res) >= 1 and pg.is_hidden('#view'), f'Arama "gorlin": {res}')
                dup = pg.evaluate("(() => { const ids = [...document.querySelectorAll('[id]')].map(e => e.id); return ids.filter((x, i) => ids.indexOf(x) !== i); })()")
                check(not dup, f'Yinelenen kimlik yok {dup[:5]}')
                pg.fill('#sres #s-gorlin-co', '3,5')
                pg.wait_for_timeout(150)
                check('Gorlin' in pg.inner_text('#sres #s-gorlin .big'), 'Arama sonucundaki kart hesaplıyor')
                pg.fill('#q', '')
                pg.wait_for_timeout(350)
                check(pg.is_visible('#view') and pg.is_hidden('#sres'), 'Arama temizlenince ana sayfa döndü')
                # Modül sayfasında arama: değerler korunur
                pg.goto(B + 'kateter/')
                pg.fill('#hemo-svc', '60')
                pg.fill('#q', 'nakata')
                pg.wait_for_timeout(400)
                pg.fill('#q', '')
                pg.wait_for_timeout(350)
                check(pg.input_value('#hemo-svc') == '60', 'Arama sonrası kart değerleri korundu')
                # Derin bağlantı
                pg.goto(B + 'konjenital/#rtof')
                pg.wait_for_timeout(500)
                top = pg.evaluate("document.getElementById('rtof').getBoundingClientRect().top")
                check(0 <= top < 200, f'Derin bağlantı karta kaydırdı (top={top:.0f})')
                # Dil geçişi aynı karta götürür
                pg.click('a.lng')
                pg.wait_for_load_state('networkidle')
                check(pg.url.endswith('/en/congenital/#rtof') and pg.evaluate('document.documentElement.lang') == 'en', 'Dil geçişi: ' + pg.url)
                check('Repaired tetralogy' in pg.inner_text('#rtof h3'), 'EN kart başlığı İngilizce')
                # EN sayı biçimi
                v = pg.inner_text('#rtof .rows')
                check('0.' in v or '1.' in v, 'EN ondalık nokta kullanılıyor')
                # Kopyala metni
                ctx.grant_permissions(['clipboard-read', 'clipboard-write'])
                pg.click('#rtof [data-act=copy]')
                pg.wait_for_timeout(200)
                clip = pg.evaluate('navigator.clipboard.readText()')
                check('Patient:' in clip and 'EkoKat' in clip, 'Kopyalanan metin: ' + clip.split('\n')[0])
            ctx.close()

        # Servis çalışanı: kurulum, internetsiz açılış
        ctx = b.new_context(viewport={'width': 390, 'height': 844})
        pg = ctx.new_page()
        pg.on('pageerror', lambda e: errs.append(f'sw pageerror: {e}'))
        pg.goto(B)
        pg.wait_for_load_state('networkidle')
        pg.wait_for_function('navigator.serviceWorker && navigator.serviceWorker.controller !== null || navigator.serviceWorker.ready.then(() => true)', timeout=15000)
        pg.evaluate('navigator.serviceWorker.ready')
        pg.wait_for_timeout(1500)
        cached = pg.evaluate("caches.keys().then(ks => Promise.all(ks.map(k => caches.open(k).then(c => c.keys()).then(r => r.length))))")
        check(bool(cached) and cached[0] >= 40, f'Önbellek girdileri: {cached}')
        ctx.set_offline(True)
        for path in ['en/stenosis/', 'basinc/', 'hakkinda/', 'kateter/?x=1']:
            pg.goto(B + path)
            pg.wait_for_timeout(300)
            check(pg.title().endswith('EkoKat') and pg.eval_on_selector_all('#view .card, .prose', 'e => e.length') > 0, f'İnternetsiz açıldı: /{path} — {pg.title()}')
        pg.goto(B + 'olmayan-sayfa/')
        check('bulunamadı' in pg.content(), 'İnternetsizken bilinmeyen sayfa 404 gösterir')
        ctx.set_offline(False)
        ctx.close()
        b.close()
finally:
    srv.terminate()

errs = [e for e in errs if 'favicon.ico' not in e and 'Service Worker registration blocked by Playwright' not in e]
print('\nKONSOL/İSTEK:', json.dumps(errs, ensure_ascii=False, indent=1) if errs else 'temiz')
print('SONUÇ:', 'BAŞARILI' if not fails and not errs else f'{len(fails)} hata')
sys.exit(1 if fails else 0)
