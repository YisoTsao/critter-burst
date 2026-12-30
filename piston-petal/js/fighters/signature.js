// Hit-driven ornaments, separate from the simulated actors and their collision boxes.
(function(G){
 const tau=Math.PI*2;
 const themes={
  mech:['gear',12,'#ff9a31'], kohane:['petal',5,'#ff80b4'], celia:['seal',4,'#ff4883'],
  tao:['chevron',3,'#ff982b'],wuchen:['lotus',8,'#ffc947'],yan:['bolt',6,'#ffed43'],
  mina:['ember',9,'#ff4e29'],lio:['ice',6,'#76ceff'],vesper:['orbit',3,'#28ffe8']
 };
 function mark(x,shape,r){
  x.beginPath();
  if(shape==='gear'){x.rect(r*.73,-r*.105,r*.26,r*.21);}
  if(shape==='petal'||shape==='lotus'){
   x.moveTo(.34*r,0);x.bezierCurveTo(.58*r,-.28*r,.94*r,-.21*r,r,0);
   x.bezierCurveTo(.94*r,.21*r,.58*r,.28*r,.34*r,0);
  }
  if(shape==='seal'){x.moveTo(.43*r,-.45*r);x.lineTo(.84*r,-.45*r);x.lineTo(.84*r,.45*r);x.lineTo(.77*r,.45*r);x.lineTo(.77*r,-.37*r);x.lineTo(.43*r,-.37*r);}
  if(shape==='ice'||shape==='ember'){
   x.moveTo(r*.24,0);x.lineTo(r*.72,-r*.088);x.lineTo(r,0);x.lineTo(r*.63,r*.055);
  }
  if(shape==='bolt'){x.moveTo(.2*r,0);x.lineTo(.67*r,-.14*r);x.lineTo(.61*r,0);x.lineTo(r*1.22,-.14*r);x.lineTo(.48*r,.14*r);x.lineTo(.53*r,0);}
  if(shape==='chevron'){x.moveTo(.74*r,-.36*r);x.lineTo(r,0);x.lineTo(.74*r,.36*r);x.lineTo(.86*r,0);}
  if(shape==='orbit'){x.ellipse(0,0,r,r*.38,0,0,tau);x.stroke();return;}
  x.closePath();x.fill();
 }
 G.PART.draw.signature=function(x,q,u){
  const [shape,n,col]=themes[q.key],r=q.r*(.24+.76*(1-(1-u)**3));
  x.save();x.translate(q.x,q.y);x.scale(q.dir,1);x.rotate(q.spin*u);
  x.globalCompositeOperation='lighter';
  for(let j=0;j<n;j++){
   x.rotate(tau/n);x.globalAlpha=(1-u)**.8*.78;x.fillStyle=x.strokeStyle=col;x.lineWidth=3;
   const d=shape==='ember'?r*(1+.24*Math.sin(j*9)):r;
   mark(x,shape,d);x.globalAlpha=(1-u)*.67;x.strokeStyle=x.fillStyle='#fff8dc';x.lineWidth=1;
   mark(x,shape,d*.86);
  }
  if(shape==='gear'||shape==='seal'||shape==='lotus'){
   x.strokeStyle=col;x.lineWidth=5*(1-u)+1;x.beginPath();x.arc(0,0,r*.7,0,tau);x.stroke();
  }
  x.restore();
 };
 function burst(v,f,x,y,r,life,back=false){
  v.put({k:'signature',key:f.key,dir:f.face,x,y,r:r*(v.calm?.6:1),life,spin:v.calm?0:1.25},back);
 }
 for(const key of Object.keys(themes)){
  const fx=G.FT[key].fx;
  function wrap(name,fn){const old=fx[name];fx[name]=function(...a){old?.apply(this,a);fn(...a);};}
  if(key!=='mech'&&key!=='kohane')wrap('backdrop',(v,x,{a,T,f,t},w,h)=>{
   const [shape,n,col]=themes[key],dir=f.face||1;
   const phase=v.calm?0:T*.008*dir;
   x.save();x.translate(w*.5,h*.51);
   x.globalCompositeOperation='lighter';
   const pulse=v.calm?0:Math.max(0,1-Math.abs(t-f.c.sup.finish)/10);
   for(const side of [-1,1]){
    x.save();x.translate(side*w*.39,-side*h*.21);
    x.rotate(phase*side);x.strokeStyle=x.fillStyle=col;
    for(let i=0;i<n;i++){
     x.rotate(tau/n);x.lineWidth=5;x.globalAlpha=.39*a;
     mark(x,shape,281+pulse*55);
     x.globalAlpha=.18*a;x.lineWidth=2;mark(x,shape,241+pulse*55);
    }
    x.restore();
   }
   x.rotate(-phase);x.strokeStyle=x.fillStyle=col;
   for(let j=0;j<n;j++){
    x.rotate(tau/n);x.globalAlpha=a*(.27+pulse*.32);x.lineWidth=5;
    mark(x,shape,402+45*pulse);
   }
   x.restore();
  });
  wrap('cast',(v,f,e)=>{
   const low=e.id==='s3',up=e.id==='s2';
   burst(v,f,f.x,f.y+(low||up?32:98),e.hv?95:67,14,true);
  });
  wrap('hit',(v,f,{q,id,p})=>{
   const special=f.move?.d.kind==='S';
   if(special||p>1)burst(v,f,...q,special?91:55,13);
  });
  wrap('supergo',(v,f)=>burst(v,f,f.x,f.y+116,206,21,true));
  wrap('stuck',(v,f,h,q,i)=>burst(v,f,...q,74+9*(i%3),12));
  wrap('finale',(v,f,q)=>{
   burst(v,f,...q,236,26);burst(v,f,...q,322,32,true);
   if(!v.calm)for(let j=0;j<12;j++)v.put({k:'line',x:q[0],y:q[1],a:j*tau/12,l:135+j%3*59,w:5+j%2*4,c:themes[key][2],life:12+j%3*3},true);
  });
 }
})(globalThis.G);

