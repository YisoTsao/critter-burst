# 重做 fonts/：只留遊戲裡真的用到的字。改了畫面上的中文就要重跑：python3 test/fonts.py（字型來源在 ~/lab 的 @fontsource 套件，都是 OFL 授權）
import re, glob, os, io
from fontTools import subset, merge
from fontTools.ttLib import TTFont
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); S = os.environ.get('CANVAS_DIR', '/root/lab') + '/node_modules/@fontsource/'
def text():
    t = ''
    for f in glob.glob(R + '/js/**/*.js', recursive=True) + [R + '/index.html']:
        s = open(f, encoding='utf8').read(); s = re.sub(r'^\s*//.*$', '', s, flags=re.M); s = re.sub(r'(?<=[;{}),])\s*//.*$', '', s, flags=re.M); t += s
    return sorted(set(c for c in t if ord(c) > 0x2000))
def save(font, out):
    font.flavor = 'woff2'; font.save(R + '/fonts/' + out); print(out, os.path.getsize(R + '/fonts/' + out))
def cut(path, chars):
    o = subset.Options(); o.layout_features = ['kern', 'liga', 'calt']; o.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]; o.notdef_outline = True; f = TTFont(path); f.flavor = None; s = subset.Subsetter(o); s.populate(unicodes=[ord(c) for c in chars]); s.subset(f); return f
C = text(); print(len(C), '個字')
def tc(w, out):
    left = set(C); parts = []
    for f in sorted(glob.glob(S + f'noto-sans-tc/files/noto-sans-tc-*-{w}-normal.woff2')):
        m = TTFont(f, lazy=True).getBestCmap(); u = [c for c in left if ord(c) in m]
        if u: left -= set(u); p = f'/tmp/_tc{len(parts)}.ttf'; cut(f, u).save(p); parts.append(p)
    m = merge.Merger().merge(parts); save(m, out); print('沒有的字：', ''.join(left))
LAT = [chr(c) for c in range(32, 127)] + list('·’“”–…×©')
save(cut(S + 'alfa-slab-one/files/alfa-slab-one-latin-400-normal.woff2', LAT), 'display.woff2')
save(cut(S + 'barlow-condensed/files/barlow-condensed-latin-600-normal.woff2', LAT), 'ui.woff2'); save(cut(S + 'barlow-condensed/files/barlow-condensed-latin-800-normal.woff2', LAT), 'ui-bold.woff2')
tc(900, 'tc.woff2'); tc(700, 'tc-ui.woff2')
