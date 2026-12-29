# 手機排版粗看：weasyprint 排 test/touch.js 1、2、3 存下來的畫面。不是瀏覽器，只看大小、溢出和重疊。用法：python3 test/layout_phone.py 寬 高 名稱...
import re,sys,os,base64,weasyprint,pymupdf
css=open('style.css').read(); css=re.sub(r'(?<![\w#.-])button(?![\w-])','.bt',css); W,H=int(sys.argv[1]),int(sys.argv[2])
def ev(css,W,H,SW):
    css=re.sub(r'env\([^)]*\)','0px',css); css=re.sub(r'@media[^{]*\{(?:[^{}]*\{[^}]*\})*\}|@keyframes[^{]*\{(?:[^{}]*\{[^}]*\})*\}','',css)
    for a,b in {'--w':W,'--h':H,'--sl':0,'--sr':0,'--sb':0}.items(): css=re.sub(r'var\(%s(,[^()]*)?\)'%a,f'{b}px',css)
    css=css.replace('var(--u)',f'({H}px/100)')
    un=lambda s:re.sub(r'([\d.]+)(cqw|vw|dvh|vh|px)',lambda m:str(float(m[1])*{'cqw':SW/100,'vw':W/100,'dvh':H/100,'vh':H/100,'px':1}[m[2]]),s)
    out='';i=0
    for m in re.finditer(r'(?<![\w-])(calc|min|max|clamp)\(',css):
        if m.start()<i: continue
        d=0;j=m.end()-1
        while True:
            d+={'(':1,')':-1}.get(css[j],0); j+=1
            if d==0: break
        ex=css[m.start():j]
        if '%' in ex or re.search(r'\dem|minmax',ex): v=re.sub(r'calc\(100% - .*\)','100%',ex)
        else:
            v=f"{eval(un(ex),{'calc':lambda x:x,'min':min,'max':max,'clamp':lambda a,b,c:max(a,min(b,c))}):.2f}px"
        out+=css[i:m.start()]+v; i=j
    out+=css[i:]
    return re.sub(r'([\d.]+)cqw',lambda m:f'{float(m[1])*SW/100:.2f}px',out)
os.makedirs('/tmp/lay',exist_ok=True)
for n in sys.argv[3:]:
    h=open('/tmp/tdom_'+n+(str(W) if W!=844 else '')+'.html').read(); h=re.sub(r'<noscript>.*?</noscript>','',h,flags=re.S); h=re.sub(r'<button class="',r'<div class="bt ',h); h=h.replace('<button','<div class="bt"').replace('</button>','</div>'); menu='menu-on' in h[:200]; pw,ph=(W,H) if n!='turn' else (H,W)
    SW=pw if menu else min(pw,ph*16/9); SH=ph if menu else SW*9/16; c=ev(css,pw,ph,SW); SS=max(118,min(ph*.42,190)); BW=max(140,min(ph*.48,216))
    img=f'/tmp/tcv_{ {"title":"title","fight":"fight","train":"train_s1","result":"result"}.get(n,"title") }.png'
    c+=f'@page{{size:{pw}px {ph}px;margin:0}}html,body{{width:{pw}px;height:{ph}px}}[hidden]{{display:none!important}}#stage{{width:{SW}px!important;height:{SH}px!important;aspect-ratio:auto!important}}#cv{{display:none}}#stage{{background:url(file://{img}) center/cover}}.card canvas{{background:#0003;width:100%}}*{{font-family:"WenQuanYi Zen Hei"!important}}.lnk{{display:block!important;line-height:32px;min-height:0!important;height:34px;white-space:nowrap}}.menu>.bt,.go{{line-height:26px}}.card{{display:flex}}.goal .bt{{line-height:2.5em}}#stick{{height:{SS}px}}#stick i{{height:{SS*.4}px}}#stick u{{height:{SS*.18}px}}#btns{{height:{BW/1.12}px}}#btns .A,#btns .B{{height:{BW*.43}px;line-height:{BW*.41}px;text-align:center;display:block}}#btns .T{{height:{BW*.31}px;line-height:{BW*.29}px;text-align:center;display:block}}.touch #train,.touch #hint,.touch #pauseBtn{{transform:none;left:0;right:0;text-align:center}}.ph{{height:136px}}.cards{{display:flex}}.card{{flex:1}}.goal .seq{{display:flex}}.ar{{fill:#fff}}'
    weasyprint.HTML(string=f'<style>{c}</style>'+h,base_url='/').write_pdf('/tmp/lay/l.pdf'); d=pymupdf.open('/tmp/lay/l.pdf'); d[0].get_pixmap(dpi=144).save(f'/tmp/lay/{n}_{W}.png'); print(n,W,H,'頁數',len(d))
