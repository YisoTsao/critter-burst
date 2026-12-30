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
  if(t<d.su-2||t>end+3)return neutral;
  if(t<d.su)return f.air?4:d.crouch?3:9;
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
  if(t<8||t>s.finish+10)return 0;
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
  const i=cell(f),t=f.t,air=f.air,hit=f.st==='hit';
  const kick=[2,5,6,7].includes(i),attacking=kick||i===1||i===10;
  const lean=hit?-.25*(1-clamp(t/(f.stun||12))):f.st==='dash'?.18:f.st==='bdash'?-.13:f.st==='block'?-.08:0;
  let sy=1,dy=0,tilt=0,dx=0;
  if(walk)sy=1-.014*Math.abs(Math.sin(m.phase*Math.PI/32));
  if(f.st==='idle'||f.st==='intro')sy=1+.009*Math.sin(t*.105);
  if(f.st==='crouch')sy=1+.12*(1-clamp(t/4))+.008*Math.sin(t*.11);
  if(f.st==='land')sy=.92+.2*clamp(t/5);
  if(f.st==='jsq')sy=1.08-.12*Math.sin(Math.PI*t/4);
  if(i===4){tilt=Math.max(-.14,Math.min(.14,-f.vx*f.face*.013));dy=12+Math.min(14,Math.abs(f.vy)*.7);}
  if(i===8){tilt=Math.max(-.26,Math.min(.26,f.vy*.014));dy=27;}
  if(air&&i===1)tilt=.14;
  if(attacking&&f.st==='atk'){
   const d=f.move.d;
   dx=(d.hv?11:6)*Math.max(0,1-Math.abs(t-d.su-1)/6);
  }
  const feet=[0,1].map(j=>{
   const u=(m.phase+32*j)%64;
   return walk?[u<32?16-u:u-48,u>32?.85*Math.min(u-32,64-u):0]:[0,0];
  });
  return {i,dx,dy,tilt,lean,sy,feet};
 }
 function blend(a,b,t){
  if(!a||!b||a.i!==b.i)return b;
  const h={...b};
  for(const k of ['dx','dy','tilt','lean','sy'])h[k]=lerp(a[k],b[k],t);
  h.feet=b.feet.map((p,j)=>p.map((v,i)=>lerp(a.feet[j][i],v,t)));
  return h;
 }
 const savedDraw=G.drawFighter, savedPose=G.getPose, savedHead=G.drawHead;
 const part=(x,y,w,h)=>({a:[x,y,w,h],o:[0,0]});
 const portrait=part(0,0,1080,1440);
 function paint(x,im,p){
  if(x.isRec)x.mesh(im,p,1);
  else x.drawImage(im,...p.a,0,0,p.a[2],p.a[3]);
 }
 const hd={};
 // Heights in game units for a 242-unit fighter. Wide poses use width instead.
 const sizes=[0,225,246,148,198,-252,263,-252,-259,232,152,-260,260];
 const pivot=[.5,.39,.29,.50,.48,.32,.32,.48,.50,.5,.38,.5,.50];
 function draw(x,key,h,alt){
  const data=hd[key],i=h.i,group=Math.floor((i-1)/4);
  const image=i?data.pages[group]:data.base;
  if(!image)return false;
  let im=image;
  if(alt){
   if(!data.tints.has(image))data.tints.set(image,G.FT[key].tint(image));
   im=data.tints.get(image);
  }
  const [height,split]=actors[key],p=i?data.cells[i-1]:portrait;
  const [, ,w,H]=p.a;
  const k=i?height/242*Math.abs(sizes[i])/(sizes[i]<0?w:H):height/1360;
  x.save();x.translate(h.dx,h.dy);
  if(h.tilt){x.translate(0,100);x.rotate(-h.tilt);x.translate(0,-100);}
  x.scale(k,-k*h.sy);x.transform(1,0,-h.lean,1,0,0);
  x.translate(-w*pivot[i],i?-H:-1400);
  if(!i&&h.feet.some(a=>a[0]||a[1])){
   paint(x,im,data.upper);
   for(let j=0;j<2;j++){
    const [dx,dy]=h.feet[j],leg=data.legs[j],len=k*(1400-split);
    x.save();x.translate(leg.a[0],split);
    x.transform(1,0,dx/len,1-dy/len,0,0);
    paint(x,im,leg);x.restore();
   }
  }else paint(x,im,p);
  x.restore();return true;
 }
 for(const key of Object.keys(actors)){
  const F=G.FT[key],R=F.rig,[,split]=actors[key];
  hd[key]={pages:[],cells:clips[key].map(a=>part(...a)),tints:new WeakMap(),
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
 G.prepareHD=function(key){
  const d=hd[key];
  if(!d?.get)return Promise.resolve();
  if(!d.pending)d.pending=Promise.all(['A','B','C'].map(async (suffix,i)=>{
   if(!d.pages[i])d.pages[i]=await d.get('img/hd/'+key+suffix+'.webp');
  })).catch(e=>{d.pending=null;console.warn('HD sprite fallback',key,e);});
  return d.pending;
 };
 G.getPose=function(f,s,t){
  const p=savedPose(f,s,t);
  if(!hd[f.key])return p;
  const h=movement(f);
  p.hd=h;
  const socket=({1:[136,158],2:[148,136],5:[158,20],6:[105,230],7:[125,24],10:[114,86]})[h.i];
  if(socket){
   p.sx=1;p.sy=h.sy;p.rot=h.tilt;p.dy=h.dy;
   const q=[socket[0]+h.dx,socket[1]];
   if(h.i===1||h.i===10)p.F=p.B=q;else p.f=p.b=q;
  }
  if(f.st==='walkF'||f.st==='walkB'){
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
  if(alt){
   if(!d.tints.has(im))d.tints.set(im,G.FT[key].tint(im));
   im=d.tints.get(im);
  }
  const [,,cx,cy,w]=actors[key];x.save();x.scale(1,-1);
  x.drawImage(im,cx-w/2,Math.max(0,cy-.44*w),w,w,-55,-59,110,110);x.restore();
 };
})(globalThis.G);

