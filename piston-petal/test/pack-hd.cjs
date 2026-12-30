// Convert approved RGBA poses into tight, padded WebP atlases. No per-frame scaling.
const sharp=require('sharp'),fs=require('fs'),path=require('path');
const dir=process.argv[2],dest='img/hd/',N=704;
const horizontalFlip=new Set([]);
const reorder={};
async function cut(id){
 let {data,info:{width:w,height:h}}=await sharp(path.join(dir,id+'.png')).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const marks=new Int32Array(w*h),q=new Int32Array(w*h),parts=[];
 for(let j=0;j<w*h;j++){
  if(marks[j]||data[j*4+3]<26)continue;
  let tag=parts.length+1,lo=w,top=h,hi=0,bottom=0,end=1;
  q[0]=j;marks[j]=tag;
  for(let i=0;i<end;i++){
   const a=q[i],x=a%w,y=Math.floor(a/w);
   lo=Math.min(x,lo);hi=Math.max(x,hi);top=Math.min(y,top);bottom=Math.max(y,bottom);
   for(const t of [a-1,a+1,a-w,a+w])if(t>=0&&t<w*h&&!marks[t]&&data[4*t+3]>=26){marks[t]=tag;q[end++]=t}
  }
  parts.push({tag,lo,top,hi,bottom,n:end});
 }
 const main=parts.filter(p=>p.n>2500).sort((a,b)=>b.n-a.n),slots=[];
 for(const p of main){const s=Number(p.lo+p.hi>w)+2*Number(p.top+p.bottom>h);if(!slots[s])slots[s]=p;}
 if(slots.filter(Boolean).length!==4)throw Error(id+' '+JSON.stringify(main.slice(0,5)));
 let result=[];
 for(let j=0;j<4;j++){
  const p=slots[reorder[id]?.[j]??j],width=p.hi-p.lo+1,height=p.bottom-p.top+1;
  const raw=Buffer.alloc(width*height*4);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
   let a=(p.top+y)*w+p.lo+x;
   if(marks[a]===p.tag)data.copy(raw,(y*width+x)*4,a*4,a*4+4);
  }
  let I=sharp(raw,{raw:{width,height,channels:4}});
  if(horizontalFlip.has(id+j))I=I.flop();
  let b=await I.resize(N-12,N-12,{fit:'inside',withoutEnlargement:true}).png().toBuffer({resolveWithObject:true});
  result.push({input:b.data,w:b.info.width,h:b.info.height});
 }
 return result;
}
(async()=>{
 for(const key of process.argv.slice(3)){
  try{
   let meta=[];
   for(const group of ['A','B','C']){
    const id=key+group;if(!fs.existsSync(path.join(dir,id+'.png')))continue;
    let cells=await cut(id);
    let pieces=cells.map(({input,w,h},i)=>{let left=N*(i%2)+6,top=N*(i>>1)+6;meta.push([left,top,w,h]);return {input,left,top}});
    await sharp({create:{width:N*2,height:N*2,channels:4,background:'#00000000'}}).composite(pieces).webp({quality:94,alphaQuality:100,smartSubsample:true}).toFile(dest+id+'.webp');
   }
   fs.writeFileSync(dir+'/'+key+'.json',JSON.stringify(meta));console.log(key,meta.length);
  }catch(e){console.error(e.message)}
 }
})();
