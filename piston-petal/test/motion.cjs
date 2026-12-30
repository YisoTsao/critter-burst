const {G,cv}=require('./load.js'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
 await G.load();const B=G.B4;
 const out=cv.createCanvas(10*156,9*178),x=out.getContext('2d');
 let planted=0,peak=0;
 for(const [row,k] of G.FTLIST.entries()){
  for(const side of [1,-1]){
   const s=new G.Duel(k,G.FTLIST[(row+1)%9],{training:true}),f=s.f[0];
   f.x=-side*180;s.f[1].x=side*180;
   const fore=side===1?B.R:B.L,back=side===1?B.L:B.R;
   function run(input,n,want,col){
    const start=f.x;let last,seen=false;
    for(let i=0;i<n;i++){
     s.step(input,0);s.events.length=0;
     const p=G.getPose(f,s,s.frame);assert.equal(f.face,side,k+' '+want);
     if(f.st===want)seen=true;
     if(want.startsWith('walk')&&f.st===want){
      const current=p.hd.feet.map(([dx,y])=>[f.x+side*dx,y]);
      if(last)current.forEach(([u,y],j)=>{if(y===0&&last[j][1]===0){planted++;peak=Math.max(peak,Math.abs(u-last[j][0]));}});
      last=current;
     }
     if(i===n-1&&col!==undefined){
      const left=(col+(side<0?5:0))*156,top=row*178;
      x.save();x.fillStyle=row%2?'#464056':'#61617b';x.fillRect(left,top,155,177);
      x.translate(left+78,top+168-Math.min(26,f.y*.12));x.scale(.58*side,-.58);
      G.drawFighter(x,f,p,{},{});x.restore();
     }
    }
    assert(seen,k+' missing '+want);
    if(want.startsWith('walk'))assert((f.x-start)*side*(want==='walkF'?1:-1)>0);
   }
   run(0,18,'idle',0);run(fore,27,'walkF',1);run(back,27,'walkB',2);
   run(B.D,12,'crouch',3);run(0,9,'idle');run(B.U,15,'air',4);
   run(0,52,'land');assert.equal(f.y,0);assert.equal(f.st,'idle');
  }
 }
 console.log({planted,peak});assert(peak<.01);
 fs.writeFileSync(process.argv[2]||'/tmp/walk.jpg',out.toBuffer('image/jpeg',94));
})();
