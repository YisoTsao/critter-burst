# 用 weasyprint 粗看選單排版（不是瀏覽器：沒有 clip-path、部分特效）
import re,sys,weasyprint,pymupdf
css=open('style.css').read(); W=int(sys.argv[1]) if len(sys.argv)>1 else 1280; H=W*9//16; u=W/100
css=re.sub(r'([\d.]+)cqw',lambda m:f'{float(m[1])*u:.2f}px',css); css=re.sub(r'max\(([\d.]+)px,([\d.]+)px\)',lambda m:f'{max(float(m[1]),float(m[2]))}px',css)
css=css.replace('width:min(100vw,calc(100dvh*16/9))',f'width:{W}px;height:{H}px').replace('height:100dvh',f'height:{H}px').replace("aspect-ratio:16/9;","")
css+=f'@page{{size:{W}px {H}px;margin:0}}#ui{{height:{H}px;width:{W}px}}.scr{{height:{H}px;width:{W}px}}#stage canvas#cv{{display:none}}.card canvas{{background:#0004}}body,button{{font-family:"WenQuanYi Zen Hei"}}'
for n in ['title','moves','set','pick','train','pause','result']:
    try: h=open(f'/tmp/dom_{n}.html').read()
    except: continue
    weasyprint.HTML(string=f'<style>{css}</style><body><main id=app>{h}</main>').write_pdf('/tmp/l.pdf'); pymupdf.open('/tmp/l.pdf')[0].get_pixmap(dpi=96).save(f'/tmp/lay_{n}.png')
