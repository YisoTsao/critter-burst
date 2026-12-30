import sys,os,glob,subprocess
from fontTools import subset
from fontTools.ttLib import TTFont
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); F=os.path.expanduser('~/w/node_modules/@fontsource/')
t=''.join(open(p,encoding='utf8').read() for p in glob.glob(R+'/js/*.js')+[R+'/index.html'])
# 註解裡的字也會算進來，多一點沒關係，先去掉整行註解
t='\n'.join(l.split('// ')[0] for l in t.split('\n'))
u={ord(c) for c in t if ord(c)>0x7f}|set(range(0x20,0x7f))
os.makedirs(R+'/fonts',exist_ok=True)
def sub(src,out,uni):
    f=TTFont(src); o=subset.Options(); o.flavor='woff2'; o.layout_features=['kern','liga']; s=subset.Subsetter(o); s.populate(unicodes=uni); s.subset(f); f.flavor='woff2'; f.save(out); print(out,os.path.getsize(out),len(set(f.getBestCmap())), 'missing' ,''.join(chr(c) for c in uni if c not in f.getBestCmap())[:80])
for w,n in ((500,'500Medium/NotoSansTC_500Medium'),(700,'700Bold/NotoSansTC_700Bold'),(900,'900Black/NotoSansTC_900Black')): sub(R+'/node_modules/@expo-google-fonts/noto-sans-tc/'+n+'.ttf',R+f'/fonts/zh-{w}.woff2',{c for c in u if c>0x7f})
# 英文字型另外裝在 ~/w，沒有就保留原本的檔案
if not os.path.isdir(F): sys.exit()
la=set(range(0x20,0x7f))|{0xa0,0xb7,0xd7,0x2019,0x2026,0x2190,0x2191,0x2192,0x2193,0x25bc}
sub(F+'lilita-one/files/lilita-one-latin-400-normal.woff2',R+'/fonts/lilita.woff2',la)
for w in (700,900): sub(F+f'nunito/files/nunito-latin-{w}-normal.woff2',R+f'/fonts/nunito-{w}.woff2',la)
