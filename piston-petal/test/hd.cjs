// node test/hd.cjs /tmp/hd — render a move gallery and exercise both facings
const {G,cv}=require('./load.js'),fs=require('fs'),assert=require('node:assert/strict');
const out=process.argv[2]||'/tmp/piston-hd';
const keys=G.FTLIST;
(async()=>{
 await G.load();
 await Promise.all(keys.flatMap(key=>["","A","B","C"].map(suffix=>cv.loadImage(__dirname+"/../img/hd/"+key+suffix+".webp").then(im=>assert(im.width>=1080)))));
 const matrix=cv.createCanvas(8*322,keys.length*182),x=matrix.getContext('2d');
 x.fillStyle='#181421';x.fillRect(0,0,matrix.width,matrix.height);
 const rows=[];
 for(const [row,key] of keys.entries()){
  const F=G.FT[key];assert.equal(G.hdFrames[key].length,12);
  for(const [col,m] of F.list.entries())for(const side of [1,-1]){
   const {s,v,c}=G.board({a:key,b:keys[(row+1)%keys.length]});
   v.setQ(.5);
   const f=s.f[0],d=Math.min(m.want||140,200);
   f.x=-side*d/2;s.f[1].x=-f.x;
   function step(input=0){s.step(input,0);v.tick(s);s.events.length=0;}
   for(let j=0;j<20;j++)step();
   if(m.air)for(let j=0;j<17;j++)step(j<14?G.B4.U:0);
   f.buf={c:m.sup?'X':'S',id:m.id,hv:true,t:s.frame};
   let shown=false,hits=0,marks=0,frames=new Set();
   const put=v.put;v.put=function(q,b){if(q.k==='signature'&&q.key===key)marks++;return put.call(this,q,b);};
   for(let j=0;j<300;j++){
    s.step(0,0);v.tick(s);
    const pose=v.pose[0],impact=s.events.find(e=>e.i===1&&(e.type==='hit'||e.type==='stick')||m.id==='s4'&&e.type==='grab');
    if(impact){
     hits++;frames.add(pose.hd.i);
     if(!(m.sup&&f.c.sup.swap)&&!/^s[45]$/.test(m.id))assert.equal(f.face,side,key+' '+m.id+' facing');else assert.equal(f.face,Math.sign(s.f[1].x-f.x)||f.face,key+' faces the target after swapping');
     if(side===1&&!shown&&(!m.sup||impact.big)){
      v.draw(s,{hud:true,nolamp:1,a:.7});
      x.drawImage(c,col*322,row*182,320,180);shown=true;
     }
    }
    s.events.length=0;
   }
   rows.push({key,move:m.id,side,hits,marks,frames:[...frames]});
   if(!hits||!marks)console.log('review',rows.at(-1));
  }
  console.log(key,'done');
 }
 fs.writeFileSync(out+'.jpg',matrix.toBuffer('image/jpeg',92));
 fs.writeFileSync(out+'.json',JSON.stringify(rows,null,1));
 assert(rows.every(r=>r.hits&&r.marks));console.log(rows.length,'passed');
})().catch(e=>{console.error(e);process.exitCode=1});

