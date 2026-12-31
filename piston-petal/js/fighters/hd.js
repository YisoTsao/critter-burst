// Render registered HD poses in actor space. The simulation owns position, gravity,
// facing and hit stop. HD metadata is kept outside the original rigs' IK solvers.
(function(G){
 const actors={
  // stature, leg split on the 1080 x 1440 portrait, avatar crop
  mech:[242,930,630,191,385], kohane:[238,930,575,264,390],
  celia:[242,950,475,186,377], tao:[240,850,598,191,365],
  wuchen:[256,970,526,151,311], yan:[242,850,609,180,375],
  mina:[251,870,498,181,367], lio:[247,930,563,164,340], vesper:[242,910,483,155,338]
 };
 const clips=G.hdFrames;
 const clamp=n=>Math.max(0,Math.min(1,n));
 const lerp=(a,b,t)=>a+(b-a)*t;
 // A: straight, side kick, crouch, leap. B: sweep, rise, dive, launch.
 // C: block, low punch, knockdown, victory.
 function strike(f){
  const {id,d}=f.move,t=f.t;
  const active=d.hits||[],end=active.at(-1)?.f[1]??d.su+4;
  const neutral=f.air?4:d.crouch?3:0;
  // 按下去的第一格就換成預備姿勢，還不能動的時候也不先裝作站好，手感才不會慢半拍
  if(t<d.su-(f.air?2:0))return f.air?4:d.crouch?3:9;
  if(t>end+3)return !f.air&&t<d.len-5?(d.crouch?3:9):neutral;
  if(id==='s2')return f.key==='yan'&&t<d.su+4?4:6;
  if(id==='s3')return f.key==='kohane'?2:t>27?6:5;
  if(id==='as')return 7;
  if(id==='s1'&&f.key==='kohane')return t%10<5?2:6;
  if(id==='s1'&&active.length>1&&active.some((h,i)=>i&&t<h.f[0]&&t>=h.f[0]-2))return 9;
  if(id[0]==='c')return id.endsWith('P')?10:5;
  if(id[0]==='j')return id.endsWith('P')?1:7;
  if(id.includes('K'))return 2;
  return 1;
 }
 function special(f){
  const t=f.sup.t,s=f.c.sup;
  if(t<8)return 9; // 起手的定格也看得到架式
  if(t>s.finish+10)return 0;
  if(f.sup.hit!=='hit')return t<26?(f.key==='kohane'?2:1):0;
  const h=s.show.find(([time])=>time>=t-2)||s.show.at(-1);
  if(h[0]-t>3)return f.air?4:9;
  if(typeof h[1]==='number')return [0,1,2,2,5,6,7,7][h[1]];
  if(f.key==='kohane')return ({a:2,b:5,u:6,k:2,d:7,v:6,F:7})[h[1]]||2;
  return ({j:1,c:1,n:10,k:2,s:5,u:6,F:1})[h[1]]||1;
 }
 function cell(f){
  switch(f.st){
   case 'atk':return strike(f);
   case 'super':return special(f);
   case 'air':case 'airdash':return 4;
   case 'crouch':case 'land':case 'jsq':return 3;
   case 'block':case 'hit':return f.crouch?3:9;
   case 'throw':return 1;
   case 'throwing':return f.t<9?1:f.t<16?6:5;
   case 'down':return 11;
   case 'launch':case 'thrown':case 'cine':return 8;
   case 'wake':return f.t<5?11:f.t<12?3:0;
   case 'win':return 12;
   default:return 0;
  }
 }
 const memory=new WeakMap();
 function movement(f){
  const m=memory.get(f)||{x:f.x,phase:0},walk=f.st==='walkF'||f.st==='walkB';
  const delta=Math.max(-6,Math.min(6,(f.x-m.x)*f.face));
  if(walk)m.phase=(m.phase+delta+64)%64;
  m.x=f.x;memory.set(f,m);
  if(walk)m.dist=(m.dist||0)+delta;else m.dist=0;
  const i=G.clipCell(f,m,cell(f)),named=typeof i==='string',t=f.t,air=f.air,hit=f.st==='hit';
  const kick=[2,5,6,7].includes(i),attacking=kick||i===1||i===10;
  const lean=named&&f.st!=='block'?0:hit?-.25*(1-clamp(t/(f.stun||12))):f.st==='dash'?.18:f.st==='bdash'?-.13:f.st==='block'?-.08:0;
  let sy=1,dy=0,tilt=0,dx=0;
  if(walk&&!named)sy=1-.014*Math.abs(Math.sin(m.phase*Math.PI/32));
  if(!named&&(f.st==='idle'||f.st==='intro'))sy=1+.009*Math.sin(t*.105);
  if(f.st==='crouch')sy=1+.12*(1-clamp(t/4))+.008*Math.sin(t*.11);
  if(f.st==='land')sy=.92+.2*clamp(t/5);
  if(f.st==='jsq')sy=1.08-.12*Math.sin(Math.PI*t/4);
  if(i===4){tilt=Math.max(-.14,Math.min(.14,-f.vx*f.face*.013));dy=12+Math.min(14,Math.abs(f.vy)*.7);}
  if(i===8){tilt=Math.max(-.26,Math.min(.26,f.vy*.014));dy=27;}
  if(air&&i===1)tilt=.14;
  if(named){tilt=0;dy=0;}
  const J=G.clipJig&&G.clipJig(f);let pv=100;if(J){tilt+=J.tilt;dy+=J.dy;dx+=J.dx;pv=J.pv;}
  if(attacking&&f.st==='atk'){
   const d=f.move.d;
   dx=(d.hv?11:6)*Math.max(0,1-Math.abs(t-d.su-1)/6);
  }else if(!named&&!air&&f.st==='atk'&&t<f.move.d.su){ // 出手前往後收一點
   const k=Math.sin(Math.PI*(t+1.5)/(f.move.d.su+1.5));dx=-8*k;sy*=1-.035*k;
  }
  const feet=[0,1].map(j=>{
   const u=(m.phase+32*j)%64;
   return walk&&!named?[u<32?16-u:u-48,u>32?.85*Math.min(u-32,64-u):0]:[0,0];
  });
  const step=walk&&named;return {i,dx,dy,tilt,lean,sy,pv,feet:step?m.feet:feet,slip:step?m.slip:0};
 }
 function blend(a,b,t){
  if(!a||!b||a.i!==b.i)return b;
  const h={...b};
  for(const k of ['dx','dy','tilt','lean','sy','slip'])h[k]=lerp(a[k],b[k],t);
  h.feet=b.feet.map((p,j)=>p.map((v,i)=>lerp(a.feet[j][i],v,t)));
  return h;
 }
 // Where a cell sits: page image, source rect, units per pixel, foot point in the cell.
 const more=G.hdMore;
 function geom(key,i){
  if(typeof i==='string'){const M=more[key],a=M.cells[i];return {part:part(a[0],a[1],a[2],a[3]),k:a[6]||M.k,ax:a[4],ay:a[5],page:3+(a[7]||0)};}
  const [height]=actors[key],p=i?hd[key].cells[i-1]:portrait,[, ,w,H]=p.a;
  return {part:p,k:i?height/242*Math.abs(sizes[i])/(sizes[i]<0?w:H):height/1360,ax:w*pivot[i],ay:i?H:1400,page:i?Math.floor((i-1)/4):-1};
 }
 G.hdGeom=geom;
 // How far the drawn figure reaches from its foot point: front, back, height (game units).
 G.hdBox=function(key,h){
  const i=h.i,{part:p,k,ax}=geom(key,i),[height]=actors[key],[, ,w,H]=p.a,lean=Math.abs(h.tilt)*120;
  return {f:k*(i?w-ax:w*.32)+h.dx+lean,b:k*(i?ax:w*.32)-h.dx+lean,h:(i?k*H:height)*h.sy+h.dy};
 };
 // Tallest airborne cell: the camera makes room for it at take-off instead of when the kick appears.
 const air={};
 G.hdAir=key=>!hd[key]?262:air[key]||(air[key]=Math.max(...[4,6,7,8].map(i=>G.hdBox(key,{i,dx:0,dy:i===8?27:i===4?26:0,tilt:0,lean:0,sy:1}).h)));
 const savedDraw=G.drawFighter, savedPose=G.getPose, savedHead=G.drawHead;
 const part=(x,y,w,h)=>({a:[x,y,w,h],o:[0,0]});
 const portrait=part(0,0,1080,1440);
 function paint(x,im,p){
  if(x.isRec)x.mesh(im,p,1);
  else x.drawImage(im,...p.a,0,0,p.a[2],p.a[3]);
 }
 const hd={};
 // 同角色對打的第二種配色。動作圖染完交給顯示卡就不留在記憶體；大張的那一張頭像也要用，留著
 function tinted(key,image,once){
  const T=hd[key].tints;let t=T.get(image);if(t)return t;
  const B=G.body&&G.body(),gl=once&&B&&B.ok&&!G.texData,I=gl?G.shrink(image):image;
  t=G.FT[key].tint(I);
  if(gl){if(I!==image){t.lw=image.width;t.lh=image.height;I.width=I.height=1;}t.once=1;}
  T.set(image,t);return t;
 }
 // 開打前先染好，不要等到第一次出那一招（大招也是）才染，手機會停一兩秒
 G.hdTint=async function(key,rest){
  const B=G.body&&G.body();
  for(const im of G.hdPages(key)){const t=tinted(key,im,im!==hd[key].base);if(B&&B.ok)B.image(t);await rest();}
 };
 G.dropTints=function(){for(const k in hd){const B=G.body&&G.body();if(B&&B.ok)for(const t of hd[k].tints.values())B.free(t);hd[k].tints.clear();}};
 // Heights in game units for a 242-unit fighter. Wide poses use width instead.
 const sizes=[0,225,246,148,198,-252,263,-252,-259,232,152,-260,260];
 const pivot=[.5,.39,.29,.50,.48,.32,.32,.48,.50,.5,.38,.5,.50];
 function draw(x,key,h,alt){
  const data=hd[key],i=h.i,{part:p,k,ax,ay,page}=geom(key,i);
  const image=i?data.pages[page]:data.base;
  if(!image)return /^idle/.test(i)&&!!data.base&&draw(x,key,{...h,i:0},alt); // 動作圖還沒到：先站大張的那一張，不換回舊畫風
  const im=alt?tinted(key,image,i!==0):image;
  const split=actors[key][1];
  x.save();x.translate(h.dx,h.dy);
  if(h.tilt){const c=h.pv==null?100:h.pv;x.translate(0,c);x.rotate(-h.tilt);x.translate(0,-c);}
  x.scale(k,-k*h.sy);x.transform(1,0,-h.lean,1,0,0);
  x.translate(-ax,-ay);
  if(!i&&h.feet.some(a=>a[0]||a[1])){
   paint(x,im,data.upper);
   for(let j=0;j<2;j++){
    const [dx,dy]=h.feet[j],leg=data.legs[j],len=k*(1400-split);
    x.save();x.translate(leg.a[0],split);
    x.transform(1,0,dx/len,1-dy/len,0,0);
    paint(x,im,leg);x.restore();
   }
  }else if(h.slip){ // the planted foot stays put: legs lean from the waist, upper body untouched
   const [a,b,w,H]=p.a,cut=Math.round(ay-118/k);paint(x,im,part(a,b,w,cut));
   x.save();x.translate(0,cut);x.transform(1,0,h.slip/k/(H-cut),1,0,0);paint(x,im,part(a,b+cut,w,H-cut));x.restore();
  }else paint(x,im,p);
  x.restore();return true;
 }
 // 選單用的大張站姿：原畫 1360 像素高，放大也清楚。切成橫條，胸口以上跟著呼吸起伏、頭和頭髮慢慢晃，腳不動
 const STRIPS=14, band=o=>Array.from({length:STRIPS},(_,i)=>{const y=Math.round(i*1440/STRIPS),h=Math.round((i+1)*1440/STRIPS)-y;return part(0,y,1080,i<STRIPS-1?h+o:h);}),bands=band(0),bands2=band(2); // 2D 畫布的邊會有細縫，多疊兩個像素
 const ease=t=>{t=clamp(t);return t*t*(3-2*t);};
 G.drawPortrait=function(x,key,t,alt){
  const data=hd[key];if(!data||!data.base)return false;
  const im=alt?tinted(key,data.base,false):data.base,k=actors[key][0]/1360,b=Math.sin(t*.052),w=Math.sin(t*.026+1);
  const Y=y=>{const v=(1400-y)/1360;return (1400-y)*k+3.4*b*ease((v-.42)/.34);},X=y=>{const v=Math.max(0,(1400-y)/1360);return (1.6*b+2.6*w)*v*v;};
  for(const p of x.isRec?bands:bands2){
   const y0=p.a[1],h=p.a[3],a=Y(y0),z=Y(y0+h),p0=X(y0),p1=X(y0+h);
   x.save();x.transform(k,0,(p1-p0)/h,(z-a)/h,-540*k+p0,a);paint(x,im,p);x.restore();
  }
  return true;
 };
 for(const key of Object.keys(actors)){
  const F=G.FT[key],R=F.rig,[,split]=actors[key];
  hd[key]={pages:[],cells:clips[key].map(a=>part(...a)),tints:new Map(),
   upper:part(0,0,1080,split),legs:[part(540,split,540,1440-split),part(0,split,540,1440-split)]};
  const tween=R.tween;
  if(tween)R.tween=function(a,b,t){
   const p=tween.call(this,a,b,t);
   if(!b.hd)return p;
   return {...p,hd:blend(a.hd,b.hd,t)};
  };
 }
 G.loadHD=async function(key,get){
  const data=hd[key];
  data.base=await get('img/hd/'+key+'.webp');
  data.get=get;
 };
 const pagesOf=key=>['A','B','C',...(more[key]?.page||'')];
 G.prepareHD=function(key){
  const d=hd[key];
  if(!d?.get)return Promise.resolve();
  if(!d.pending)d.pending=Promise.all(pagesOf(key).map(async (suffix,i)=>{
   if(!d.pages[i])d.pages[i]=await d.get('img/hd/'+key+suffix+'.webp');
  })).catch(e=>{d.pending=null;console.warn('HD sprite fallback',key,e);});
  return d.pending;
 };
 G.hdReady=key=>!hd[key]||!!hd[key].base&&pagesOf(key).every((_,i)=>hd[key].pages[i]);
 // One art style for a whole fight: both fighters use HD, or both use the rig. null unlocks (menus).
 G.hdLock=function(keys){
  for(const k in hd)hd[k].use=undefined;
  if(!keys)return true;
  const on=keys.every(G.hdReady);
  for(const k of keys)if(hd[k])hd[k].use=on;
  return on;
 };
 G.hdPages=key=>hd[key]?[hd[key].base,...hd[key].pages].filter(Boolean):[];
 G.getPose=function(f,s,t){
  const p=savedPose(f,s,t);
  if(!hd[f.key])return p;
  if(hd[f.key].use===false){delete p.hd;return p;} // rigs reuse pose objects
  const h=movement(f);
  p.hd=h;
  const own=typeof h.i==='string'&&more[f.key].sk?.[h.i];
  if(own){p.sx=p.sy=1;p.rot=0;p.dy=0;if(own.F)p.F=p.B=[own.F[0]+h.dx,own.F[1]];if(own.f){p.f=p.b=p.aL=p.aR=[own.f[0]+h.dx,own.f[1]];}const E=own.E||own.F&&[own.F[0]-46,own.F[1]-4];if(E)p.vL=p.vR=[E[0]+h.dx,E[1]];}
  if(h.slip!=null&&typeof h.i==='string'&&f.st.startsWith('walk')){p.f=h.feet[0][1]?[0,40]:[h.feet[0][0],9.5];p.b=h.feet[1][1]?[0,40]:[h.feet[1][0],9.5];}
  // 拳頭、腳尖、兩腳的位置：從每張圖的輪廓量出來的（test/sockets.cjs 產生 hd-sockets.js）
  const S=typeof h.i==='number'&&G.hdSockets?.[f.key]?.[h.i];
  if(S){
   p.sx=1;p.sy=h.sy;p.rot=h.tilt;p.dy=h.dy;
   const q=([X,Y])=>[X+h.dx+h.lean*Y,Y];
   if(S.l)p.f=q(S.l);
   if(S.r)p.b=q(S.r);
   if(S.F)p.F=p.B=q(S.F);
   if(S.f)p.f=q(S.f);
  }
  if((f.st==='walkF'||f.st==='walkB')&&typeof h.i!=='string'){
   p.f=[55+h.feet[0][0],h.feet[0][1]];
   p.b=[-55+h.feet[1][0],h.feet[1][1]];
  }
  return p;
 };
 G.drawFighter=function(x,f,p,v,o){
  if(!p.hd||!draw(x,f.key,p.hd,o?.alt))savedDraw(x,f,p,v,o);
 };
 G.drawHead=function(x,key,face,alt){
  const d=hd[key];if(!d?.base)return savedHead(x,key,face,alt);
  let im=d.base;
  if(alt)im=tinted(key,im,false);
  const [,,cx,cy,w]=actors[key];x.save();x.scale(1,-1);
  x.drawImage(im,cx-w/2,Math.max(0,cy-.44*w),w,w,-55,-59,110,110);x.restore();
 };
})(globalThis.G);

