import sys
from PIL import Image
f=sys.argv[1] if len(sys.argv)>1 else ''
for n,ks in enumerate([['fire','light'],['qi','flash','volt']]):
  o=Image.new('RGB',(2560,len(ks)*2*360))
  for r,k in enumerate(ks):
    for c,m in enumerate(['S1','S2','S3','as']):
      im=Image.open(f'/tmp/s_{k}_{m}{f}.png').convert('RGB'); o.paste(im,((c%2)*1280,(r*2+c//2)*360))
  o.save(f'/tmp/join{n}{f}.jpg',quality=88)
