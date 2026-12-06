"""Ana sayfa imzası: kayıt kâğıdında EKG ve PA→RV→RA geri çekme basınç trasesi (SVG).
Değerler örnek hastanın kateter panelindeki değerlerdir (PA ort 22, PA diyastolik 12, RA ort 5)."""
import math

W, H = 640, 300
X0, X1 = 48, 632
NB = 7
BW = (X1 - X0) / NB
BASE, K = 280, 2.9          # 0 mmHg y konumu, piksel/mmHg
ECG_Y = 70


def pa(t, s=42, d=12):
    t = (t - 0.10) % 1
    if t < 0.14:
        return d + (s - d) * math.sin(math.pi / 2 * t / 0.14)
    if t < 0.34:
        return s - (s - d) * 0.42 * ((t - 0.14) / 0.20) ** 1.4
    n = s - (s - d) * 0.42
    if t < 0.37:
        return n - (s - d) * 0.10 * (t - 0.34) / 0.03
    if t < 0.43:
        return n - (s - d) * 0.10 + (s - d) * 0.07 * math.sin(math.pi * (t - 0.37) / 0.12)
    v0 = n - (s - d) * 0.06
    return d + (v0 - d) * math.exp(-(t - 0.43) * 2.6)


def rv(t, s=42, ed=5):
    t = (t - 0.10) % 1
    if t < 0.06:
        return ed + (s - ed) * (t / 0.06) ** 1.6
    if t < 0.30:
        return s - 4 * ((t - 0.06) / 0.24 - 0.35) ** 2 * 3 + 1.5
    if t < 0.40:
        return 1 + (s - 6 - 1) * (1 - (t - 0.30) / 0.10) ** 1.8
    return 1 + (ed - 1) * (1 - math.exp(-(t - 0.40) * 5)) + (1.5 if 0.86 < t < 0.98 else 0) * math.sin(math.pi * (t - 0.86) / 0.12)


def ra(t):
    t = (t - 0.10) % 1
    g = lambda c, w, a: a * math.exp(-((t - c) / w) ** 2)
    return 3.2 + g(0.96, 0.05, 3.8) + g(-0.04, 0.05, 3.8) + g(0.08, 0.025, 1.2) + g(0.50, 0.07, 3.0) + 1.0 * (1 - abs(t - 0.5) * 2)


def ecg(t):
    g = lambda c, w, a: a * math.exp(-((t - c) / w) ** 2)
    return g(0.0, 0.025, 4) + g(0.085, 0.006, -3) + g(0.10, 0.009, 30) + g(0.115, 0.007, -8) + g(0.33, 0.045, 7) - g(1.0, 0.025, -4) * 0


def path(fn, y_of):
    pts = []
    x = X0
    while x <= X1:
        b = min(int((x - X0) / BW), NB - 1)
        t = (x - X0) / BW - b
        pts.append((x, y_of(fn(b, t))))
        x += 1.5
    return 'M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in pts)


def pressure(b, t):
    return pa(t) if b < 3 else rv(t) if b < 5 else ra(t)


def svg(lang):
    tr = lang == 'tr'
    ecg_d = path(lambda b, t: ecg((t - 0.02) % 1), lambda v: ECG_Y - v)
    prs_d = path(pressure, lambda v: BASE - v * K)
    cut = [X0 + 3 * BW, X0 + 5 * BW]
    labels = [
        (X0 + 1.5 * BW, 'PA', '42/12' + (', ort 22' if tr else ', mean 22')),
        (X0 + 4 * BW, 'RV', '42/5'),
        (X0 + 6 * BW, 'RA', 'ort 5' if tr else 'mean 5'),
    ]
    s = [f'<svg viewBox="0 0 {W} {H}" role="img" aria-label="{"PA, RV ve RA geri çekme basınç trasesi" if tr else "PA, RV and RA pull-back pressure tracing"}">']
    s.append(f'<text class="chl e" x="10" y="34">{"EKG" if tr else "ECG"}</text>')
    s.append(f'<text class="chl p" x="10" y="108">mmHg</text>')
    for v in (0, 25, 50):
        y = BASE - v * K
        s.append(f'<line class="scl" x1="34" x2="42" y1="{y:.0f}" y2="{y:.0f}"/><text class="sc" x="30" y="{y + 4:.0f}" text-anchor="end">{v}</text>')
    for x in cut:
        s.append(f'<line class="cut" x1="{x:.0f}" x2="{x:.0f}" y1="104" y2="{BASE + 6}"/>')
    for x, a, v in labels:
        s.append(f'<text class="lb" x="{x:.0f}" y="116" text-anchor="middle">{a}</text><text class="lv" x="{x:.0f}" y="133" text-anchor="middle">{v}</text>')
    s.append(f'<path class="tr ecg draw" pathLength="1" d="{ecg_d}"/>')
    s.append(f'<path class="tr prs draw d2" pathLength="1" d="{prs_d}"/>')
    s.append('</svg>')
    return ''.join(s)


if __name__ == '__main__':
    import sys
    print(svg(sys.argv[1] if len(sys.argv) > 1 else 'tr'))
