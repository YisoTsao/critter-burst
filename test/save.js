// 存讀檔測試：隨時存、亂跑、讀回來重跑，要和沒存過的一模一樣
const G=require('../js/sim.js');require('../js/ai.js');
const canon=s=>{const seen=new Map();const w=(v,d)=>{if(v===undefined||v===null)return null;if(typeof v!=='object')return Object.is(v,-0)?0:v;if(d>5)return '…';if(Array.isArray(v))return v.map(x=>w(x,d+1));if(v.c&&v.c.moves)return d>1?'F'+v.i:Object.fromEntries(Object.keys(v).filter(k=>k!=='c'&&k!=='lag'&&k!=='contactAI'&&v[k]!=null).sort().map(k=>[k,k==='move'||k==='armorAt'?v[k].id+v[k].hv:w(v[k],d+1)]));return Object.fromEntries(Object.keys(v).filter(k=>v[k]!=null).sort().map(k=>[k,w(v[k],d+1)]))};const o={};for(const k of Object.keys(s).filter(k=>!['o','events'].includes(k)&&s[k]!=null).sort())o[k]=w(s[k],1);return JSON.stringify(o)};
let bad=0,n=0;const R=()=>Math.random();const t0=Date.now();
for(let m=0;m<60;m++){const a=G.ORDER[m%10],b=G.ORDER[(m*3+(m/10|0))%10];const o={seed:m+1,meter:60,rounds:2,time:30};const s=new G.Sim(a,b,o),r=new G.Sim(a,b,o);const ai=[new G.AI(r,0,3),new G.AI(r,1,2)];
 for(let f=0;f<6000&&r.phase!=='done';f++){const i=[ai[0].next(),ai[1].next()];r.step(...i);r.events.length=0;
  if(f%3===0){const S=s.save(),d=1+(R()*12|0);for(let k=0;k<d;k++)s.step(R()*2048|0,R()*2048|0);s.load(S)}
  s.step(...i);s.events.length=0;n++;if(s.hash()!==r.hash()||(f%7===0&&canon(s)!==canon(r))){bad++;console.log('不同',a,b,f);if(f%7===0){const x=canon(s),y=canon(r);let q=0;while(x[q]===y[q])q++;console.log(x.slice(q-60,q+60),'\n',y.slice(q-60,q+60))}break}}}
console.log(n, '格，不同', bad, Date.now() - t0, 'ms'); process.exit(bad ? 1 : 0);
