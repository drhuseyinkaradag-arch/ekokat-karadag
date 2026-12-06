#!/usr/bin/env python3
"""Uygulama simgelerini ve paylaşım görsellerini (Open Graph) Playwright ile üretir.
Çıktı: src/assets/icons/*.png, favicon.svg ve src/assets/og-tr.png, og-en.png.
Yalnızca logo veya renkler değiştiğinde çalıştırın; build.py bu dosyaları kopyalar."""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'src' / 'assets'
ICONS = OUT / 'icons'
ICONS.mkdir(parents=True, exist_ok=True)

NAVY = '#17211f'
GREEN = '#3fd69b'
RED = '#ff5a64'
TRACE = 'M5 27h7l3-9 4 17 4-24 4 16h12'


def mark(scale, cx=256, cy=256, stroke=2.6):
    """44 birimlik logo izini (cx, cy) merkezine, verilen ölçekle yerleştirir."""
    return (f'<g transform="translate({cx} {cy}) scale({scale}) translate(-22 -22)">'
            f'<path d="{TRACE}" fill="none" stroke="{GREEN}" stroke-width="{stroke}" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<circle cx="33" cy="27" r="3.4" fill="{RED}"/></g>')


def icon_svg(size=512, rounded=True, scale=10.6):
    rx = 112 if rounded else 0
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="{size}" height="{size}">'
            f'<rect width="512" height="512" rx="{rx}" fill="{NAVY}"/>{mark(scale)}</svg>')


FAVICON = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44"><rect width="44" height="44" rx="10" fill="{NAVY}"/>'
           f'<path d="{TRACE}" fill="none" stroke="{GREEN}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>'
           f'<circle cx="33" cy="27" r="3.8" fill="{RED}"/></svg>')


def og_html(title, sub, bullets):
    font = (OUT / 'fonts').as_uri()
    lis = ''.join(f'<li>{b}</li>' for b in bullets)
    return f'''<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:P;font-weight:400;src:url({font}/atkinson-hyperlegible-next-latin-400-normal.woff2)}}
@font-face{{font-family:P;font-weight:400;src:url({font}/atkinson-hyperlegible-next-latin-ext-400-normal.woff2);unicode-range:U+0100-02BA}}
@font-face{{font-family:P;font-weight:700;src:url({font}/atkinson-hyperlegible-next-latin-800-normal.woff2)}}
@font-face{{font-family:P;font-weight:700;src:url({font}/atkinson-hyperlegible-next-latin-ext-800-normal.woff2);unicode-range:U+0100-02BA}}
html,body{{margin:0;width:1200px;height:630px}}
body{{background:linear-gradient(rgb(63 214 155 / .08) 1px,transparent 1px) 0 0/40px 40px,linear-gradient(90deg,rgb(63 214 155 / .08) 1px,transparent 1px) 0 0/40px 40px,{NAVY};color:#fff;font-family:P,sans-serif;display:flex;flex-direction:column;justify-content:space-between;padding:72px 84px;box-sizing:border-box;position:relative;overflow:hidden}}
.top{{display:flex;align-items:center;gap:26px}}
.top svg{{width:112px;height:112px;flex:none}}
h1{{margin:0;font-size:84px;line-height:1;letter-spacing:-.02em;font-weight:700}}
h1 span{{font-weight:400;opacity:.9}}
p{{margin:28px 0 0;font-size:38px;line-height:1.25;max-width:960px;opacity:.95}}
ul{{display:flex;gap:16px;margin:0;padding:0;list-style:none}}
li{{font-size:26px;padding:10px 20px;border-radius:10px;border:2px solid rgb(255 255 255 / .22)}}
.ecg{{position:absolute;right:-40px;bottom:150px;opacity:.13}}
</style></head><body>
<svg class="ecg" width="760" height="330" viewBox="0 -1 44 25"><path d="M0 14h12l3-9 4 17 4-21 4 13h17" fill="none" stroke="{GREEN}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
<div><div class="top"><svg viewBox="0 0 44 44"><rect width="44" height="44" rx="11" fill="#fff" fill-opacity=".08"/><path d="{TRACE}" fill="none" stroke="{GREEN}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="33" cy="27" r="3.4" fill="{RED}"/></svg>
<h1>EkoKat <span>Karadağ</span></h1></div><p>{sub}</p></div>
<ul>{lis}</ul></body></html>'''


def main():
    (ICONS / 'favicon.svg').write_text(FAVICON, encoding='utf-8')
    jobs = [
        ('icon-512.png', icon_svg(512, True, 10.6), 512),
        ('icon-192.png', icon_svg(192, True, 10.6), 192),
        ('icon-maskable-512.png', icon_svg(512, False, 7.6), 512),
        ('apple-touch-icon.png', icon_svg(180, False, 9.4), 180),
        ('favicon-32.png', FAVICON.replace('viewBox="0 0 44 44"', 'viewBox="0 0 44 44" width="32" height="32"'), 32),
    ]
    with sync_playwright() as p:
        b = p.chromium.launch()
        for name, svg, size in jobs:
            pg = b.new_page(viewport={'width': size, 'height': size})
            pg.set_content(f'<html><body style="margin:0;background:transparent">{svg}</body></html>')
            pg.screenshot(path=str(ICONS / name), omit_background=True, clip={'x': 0, 'y': 0, 'width': size, 'height': size})
            pg.close()
        for lang, sub, bl in [
            ('tr', 'Konjenital ağırlıklı ekokardiyografi ve kalp kateterizasyonu hesaplayıcıları',
             ['Aort cerrahi eşiği', 'Fick ve şant', 'PHN z-skorları', 'İnternetsiz']),
            ('en', 'Congenital-focused echocardiography and cardiac catheterization calculators',
             ['Aortic surgical thresholds', 'Fick and shunts', 'PHN z-scores', 'Works offline']),
        ]:
            pg = b.new_page(viewport={'width': 1200, 'height': 630})
            tmp = OUT / f'_og-{lang}.html'
            tmp.write_text(og_html('EkoKat Karadağ', sub, bl), encoding='utf-8')
            pg.goto(tmp.as_uri())
            pg.evaluate('document.fonts.ready')
            pg.wait_for_timeout(300)
            pg.screenshot(path=str(OUT / f'og-{lang}.png'))
            pg.close()
            tmp.unlink()
        b.close()
    for f in sorted(list(ICONS.iterdir()) + [OUT / 'og-tr.png', OUT / 'og-en.png']):
        print(f.relative_to(ROOT), f.stat().st_size)


if __name__ == '__main__':
    main()
