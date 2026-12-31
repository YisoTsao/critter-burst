// Each atlas is A/B/C in reading order. Positions are measured from the standing root.
// The simulation owns travel, air time and hit boxes. Artwork never changes collision.
(function(G){
const profiles = [
  ['celia','瑟莉亞','Celia','#fd91aa','#6e193f',920,3.8,18, '截招後以重掌反擊','Parry into a palm strike',
    '封緘掌 朱印升擊 簽字掃腿 斜落紅章 終局裁決','Seal Palm|Red Stamp|Signature Sweep|Scarlet Drop|Final Verdict',[1,1,4,1,5], 'parry'],
  ['tao','拓','Tao','#ffac49','#953928',900,4.5,19.2,'跑酷突進與空中追擊','Fast rushes and air pursuit',
    '跨欄衝拳 蹬牆升踢 滑壘 碎步飛踢 越城疾風','Vault Rush|Wall Kick|Slide|Sky Step|City Sprint',[2,3,6,7,6,3],'vault'],
  ['wuchen','悟塵','Wuchen','#ffc958','#773720',1040,3.05,18.8,'金剛護體與近身掌勁','Armored palms at close range',
    '金剛掌 破雲腿 伏虎掃 沉鐘落 羅漢震山','Diamond Palm|Cloud Break|Tiger Sweep|Bell Drop|Mountain Quake',[1,1,2,1],'armor'],
  ['yan','燕','Yan','#fff054','#283469',925,4.25,19,'連續突進壓制','Chain fast rushing strikes',
    '逆風拳 拔風膝 低空切 裂風踢 風眼連破','Headwind|Gale Knee|Low Cut|Wind Rift|Eye of the Storm',[1,3,1,6,1,5],'rush'],
  ['mina','米娜','Mina','#ff784e','#7b162b',1000,3.2,18.8,'重拳破防與撞牆追擊','Wall slams and heavy guard pressure',
    '熔爐掌 鍛鋼踢 赤鐵掃 炎槌落 百鍊紅蓮','Furnace|Forge Kick|Iron Sweep|Hammerfall|Crimson Bloom',[1,4,2,1,1],'forge'],
  ['lio','里歐','Lio','#9edaff','#335487',895,4,19.4,'高跳與二段空中突進','High jumps and air dash',
    '掛索拳 攀峰踢 冰坡滑 索降踢 雪線崩落','Tether|Peak Rise|Ice Slide|Rappel|Avalanche',[2,5,7,3,6],'air'],
  ['vesper','暮弦','Vesper','#62ffec','#145364',910,4.15,19,'閃身穿過攻擊再回踢','Evade and kick on the offbeat',
    '錯拍掌 旋律升踢 弧光掃 舞空踢 月下終曲','Offbeat|Crescendo|Arc Sweep|Air Waltz|Moonlit Finale',[4,6,3,6,5,6,7],'phase']
];
const base=G.FT.mech;
const heights=[242,252,237,257,278,259,256,220,246,263,263,252];
const pivot=[.5,.37,.43,.29,.34,.36,.35,.46,.5,.5,.5,.5];
const cells=heights.map((h,i)=>({a:[i%4*480,(i>>2)*480,480,480],o:[0,0]}));
const clamp=t=>Math.max(0,Math.min(1,t));
const HUE={celia:155,tao:165,wuchen:190,yan:150,mina:200,lio:120,vesper:135}, SKIN={celia:[.6],tao:[.68],wuchen:[.78],yan:[.7],mina:[.9],lio:[.62],vesper:[.62]}; // 轉多少度、飽和度低於多少算皮膚
function attack(f){
  const {id,d}=f.move, t=f.t;
  if(t<d.su) return /K|s2|s3|as/.test(id)?2:0;
  if(t>(d.hits.length?d.hits[d.hits.length-1].f[1]:d.su+4)+2) return f.air?2:0;
  if(id==='s2') return t<10?2:5;
  if(id==='s3') return t>27?5:4;
  if(id==='as') return t<d.su+3?7:6;
  if(id==='s1') return t>20&&t<24?0:1;
  if(id==='cHP') return 2;
  if(id.endsWith('P')||id==='LP2') return 1;
  if(id[0]==='c') return 4;
  if(id[0]==='j') return id==='jHK'?6:3;
  return id==='LK'?2:3;
}
function frame(f,seq){
  switch(f.st){
    case 'intro': return f.t<32?8:0;
    case 'win': return 11;
    case 'throw': return 1;
    case 'throwing': return f.t<7?1:f.t<17?8:4;
    case 'launch': case 'thrown': case 'cine': return 9;
    case 'down': return 10;
    case 'wake': return f.t<5?10:f.t<10?4:0;
    case 'air': case 'airdash': return 2;
    case 'atk': return attack(f);
    case 'super': {
      const t=f.sup.t, ticks=f.c.sup.ticks;
      if(t<9 || t>f.c.sup.finish+10) return 0;
      if(f.sup.hit!=='hit') return t<27?1:0;
      const j=ticks.findIndex(n=>n>=t-3);
      return j<0?seq.at(-1):ticks[j]-t>3?2:seq[j];
    }
    default: return 0;
  }
}
function pose(f,s,tt,m,seq){
  const i=frame(f,seq), moving=/^walk/.test(f.st);
  if(moving && m.last!=null) m.distance=(m.distance||0)+Math.abs(f.x-m.last);
  m.last=f.x;
  const stride=moving?(m.distance||0)%64:0;
  const lean=f.st==='hit'?-.22*(1-clamp(f.t/f.stun)):f.st==='dash'?.16:f.st==='bdash'?-.13:f.st==='block'?-.09:0;
  const crouch=f.crouch||['jsq','land','crouch'].includes(f.st);
  const sy=crouch&&i!==4?.73:f.st==='idle'?1+.011*Math.sin(f.t*.105):1;
  const front=[0,1].map(j=>{
    const u=(stride+32*j)%64;
    return [moving?(u<32?16-u:u-48)*(f.st==='walkB'?-1:1):0,moving&&u>32?.9*Math.min(u-32,64-u):0];
  });
  const foot=(j)=>[(j?-53:53)+front[j][0],front[j][1]];
  const dx=[1,3,4,5,6].includes(i)?12:0;
  return {spr:i,sy,sx:1,dx,dy:i===9?35:0,lean,front,a:1,
    F:[i===1?136:63,149],B:[-20,142],f: i===4?[154,20]:i===5?[94,219]:[3,6,7].includes(i)?[145,115]:foot(0),
    b:foot(1),headG:[10,209],vL:[-25,120],vR:[24,120],aL:[-32,150],aR:[32,150],wa:0};
}
function mix(a,b,t){
  if(a.spr!==b.spr)return t<.5?a:b;
  const p={...b};
  for(const k of ['sy','dx','dy','lean']) p[k]=a[k]+(b[k]-a[k])*t;
  p.front=b.front.map((v,j)=>v.map((n,k)=>a.front[j][k]+(n-a.front[j][k])*t));
  return p;
}
function makeRig(scale){
  const rig={solve:p=>p,mix,tween:mix};
  // Split at the stance gap. Upper strips stay connected at the hips, lower strips track each foot.
  const strips=[];
  function strip(x,y,w,h,leg){strips.push({a:[x,y,w,h],o:[x,y],leg});}
  strip(0,0,480,305,-1);
  for(let j=0;j<2;j++) strip(j?0:240,305,240,175,j);
  rig.draw=(x,p,alt)=>{
    const im=alt&&rig.alt||rig.img;if(!im)return;
    const i=p.spr, k=heights[i]*scale/472;
    x.save();x.translate(p.dx,p.dy);x.scale(k,-k*p.sy);
    x.transform(1,0,-p.lean,1,0,0);
    x.translate(-480*pivot[i],-476);
    function paint(cell){
      if(x.isRec)x.mesh(im,cell,1);
      else x.drawImage(im,...cell.a,...cell.o,cell.a[2],cell.a[3]);
    }
    if(i===0){
      for(const piece of strips){
        x.save();
        if(piece.leg>=0){
          const [dx,dy]=p.front[piece.leg],a=dx/(k*171),b=-dy/(k*171);
          x.transform(1,0,a,1+b,-305*a,-305*b);
        }
        paint(piece);x.restore();
      }
    }else paint(cells[i]);
    x.restore();
  };
  return rig;
}
// 數字和機制在 kits.js；這裡只是還沒裝上之前的底
function movesFor(names){
  const moves={};
  for(const [id,d] of Object.entries(base.rules.moves)){
    const m=moves[id]={...d,hits:d.hits.map(h=>({...h,box:h.box.slice()}))};
    if(m.kind==='S')m.name=names[['s1','s2','s3','as'].indexOf(d.id)];
  }
  return moves;
}
function finisher(seq,name,index){
  const ticks=seq.map((_,j)=>17+j*(6+index%3)+(j===seq.length-1?18:0)),finish=ticks.at(-1);
  return {...base.rules.sup,name,ticks,finish,end:finish+4,len:finish+41,lock:finish+36,
    freeze:32+index,blockEnd:29,whiff:30,dmg:315+index%3*8,
    show:seq.map((n,j)=>[ticks[j],n,n===4?'lo':n===5?'air':'hi']),
    tw:seq.map((_,j)=>j===seq.length-1?4:1),
    path:seq.map((n,j)=>[ticks[j]-3,n===1?107:n===2?80:134]),
    cine(s,f,v,t){const i=ticks.findIndex(n=>n>=t);v.y+=((seq[i]===5||seq[i]===7?60:0)-v.y)*.28;}
  };
}
function effects(color,deep,seq,index){
  const ring=(v,x,y,r)=>v.fx.add({k:'ring',x,y,r0:6,r1:r,fy:1,w:5,col:color,life:12});
  return {
    pal:{main:color,mid:deep,ring:color,spark:color,text:color},
    hits:Object.fromEntries(['LK','HK','cLK','cHK','jLK','jHK','s2','s3','as'].map(id=>[id,{k:'f',p:id.includes('L')?1:2}])),
    stick:Object.fromEntries(seq.map(n=>[n,{k:n===1?'F':n===2?'K':'f',p:2}])),
    backdrop(v,x,{a,T},w,h){
      x.save();x.globalAlpha=a;
      const g=x.createRadialGradient(w*.5,h*.52,2,w*.5,h*.52,w*.62);
      g.addColorStop(0,color);g.addColorStop(.51,deep);g.addColorStop(1,'#12101f');
      x.fillStyle=g;x.fillRect(0,0,w,h);
      x.translate(w/2,h/2);x.rotate(T*.0015);x.strokeStyle=color;x.globalAlpha*=.26;
      for(let j=0;j<22;j++){x.rotate(Math.PI/11);x.lineWidth=1+j%4;x.strokeRect(116+index*8,0,680,12+j%3*20);}
      x.restore();
    },
    cutin(v,x,{u,alt,out},f){
      G.panel(x,[[0,220],[1280,82],[1280,427],[0,641]],u*4,-680,0,out,()=>{
        G.sunrays(x,380,300,deep,color,u);
        x.save();x.translate(390+u*110,375);x.scale(6,-6);G.drawHead(x,f.key,'a',alt);x.restore();
        x.save();if(f.i){x.translate(1280,0);x.scale(-1,1);}
        x.font='900 65px sans-serif';x.textAlign='center';x.lineWidth=12;x.strokeStyle='#180e22';x.fillStyle='white';
        const name=G.tr(f.c.sup.name),cx=f.i?380:900;
        x.strokeText(name,cx,334,590);x.fillText(name,cx,334,590);x.restore();
      });
    },
    emit(v,f,{t,id,m,L}){if(m&&m.kind==='S'&&m.hits.some(h=>h.f[0]===t))ring(v,...L(id==='s1'||id==='s4'?'F':'f'),65);},
    superFx(v,f,{t,L}){const j=f.c.sup.ticks.indexOf(t);if(j>=0)ring(v,...L(seq[j]===1?'F':'f'),110);},
    finale(v,f,q){ring(v,...q,290);v.fx.spark(...q,42,color,22,{sp:2,g:.45});}
  };
}
profiles.forEach(([key,name,en,c,deep,hp,walkF,jump,info,description,zh,english,seq,kind],i)=>{
  const names=zh.split(' '), labels=english.split('|');
  G.EN[name]=en;G.EN[info]=description;names.forEach((n,j)=>G.EN[n]=labels[j]);
  const rules={...base.rules,hp,walkF,jump,walkB:walkF*.8,dash:walkF*4.1,airDash:kind==='air',
    intro:60,beats:{},moves:movesFor(names),sup:finisher(seq,names[4],i)};
  const ai={like:{...base.ai.like,mid:{...base.ai.like.mid,air:kind==='air'||kind==='vault'?5:1.5,s3:kind==='phase'?6:2}},ender:['s1','s2','s3']};
  G.addFighter({key,name,info,ai,rules,badge:'crest'+i,el:{name,c,deep,hot:'#fff5db',rgb:c.slice(1).match(/../g).map(h=>parseInt(h,16))},img:{src:'img/'+key+'.webp',pack:key},
    rig:makeRig([1,.99,1.06,1,1.04,1.02,1][i]),pose:(f,s,t,m)=>pose(f,s,t,m,seq),
    list:base.list.map((m,j)=>({...m,name:names[j],note:j===0?info:j===2?'':m.note})),throwName:'過肩摔',
    fx:effects(c,deep,seq,i),
    head(x,face,r){x.scale(1,-1);x.drawImage(r.img,[223,237,235,250,258,238,230][i]-68,3,136,136,-54,-51,108,108);},
    // 第二種配色：衣服和頭髮換顏色，膚色留著。先整張轉色相，再把皮膚的地方照原樣放回去
    tint(im){const w=im.width,h=im.height,canvas=G.mk(w,h),x=canvas.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const D=x.getImageData(0,0,w,h),a=D.data,A=HUE[key]||155,c=Math.cos(A*Math.PI/180),s=Math.sin(A*Math.PI/180),
      m=[.213+c*.787-s*.213,.715-c*.715-s*.715,.072-c*.072+s*.928,.213-c*.213+s*.143,.715+c*.285+s*.14,.072-c*.072-s*.283,.213-c*.213-s*.787,.715-c*.715+s*.715,.072+c*.928+s*.072];
      for(let i=0;i<a.length;i+=4){if(!a[i+3])continue;const r=a[i],g=a[i+1],b=a[i+2],mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;if(d<14)continue;
        const hue=r===mx?(g-b)/d*60:180,S=d/mx,k=hue>4&&hue<37&&mx>70?1-Math.max(0,Math.min(1,(S-SKIN[key][0])/.1)):0;if(k>=1)continue;const q=1-k;
        a[i]+=(r*m[0]+g*m[1]+b*m[2]-r)*q;a[i+1]+=(r*m[3]+g*m[4]+b*m[5]-g)*q;a[i+2]+=(r*m[6]+g*m[7]+b*m[8]-b)*q;}
      x.putImageData(D,0,0);return canvas;}
  });
});
})(globalThis.G);
