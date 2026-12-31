// node test/qa-rules.cjs [輸出資料夾]：QA 報告的 274 項出招檢查，移植自外部 QA 腳本，檢查內容不變。給資料夾就寫 JSON，有沒出來的招就 exit 1
const path=require('path'),fs=require('fs');
for(const p of ['sim','ai','fx','duel/rules','duel/kit','duel/flow','duel/core','i18n','fighters/mech-data','fighters/mech','fighters/kohane-data','fighters/kohane-poses','fighters/kohane-rig','fighters/kohane','fighters/crew','fighters/kits']) require('../js/'+p+'.js');
const G=globalThis.G,B=G.B4;const results=[], manifest=[];
const en=x=>G.EN[x]??x;
for(const k of G.FTLIST){const c=G.CH[k],r=G.FT[k];manifest.push({key:k,name:en(c.name),hp:c.hp,walkF:c.walkF,walkB:c.walkB,dash:c.dash,jump:c.jump,airDash:c.airDash,bot:c.bot,botAir:c.botAir,cmd:c.cmd,moves:Object.entries(c.moves).map(([id,m])=>({id,name:m.name?en(m.name):undefined,kind:m.kind,su:m.su,ac:m.ac,re:m.re,len:m.len,air:!!m.air,hits:m.hits?.map(h=>({f:h.f,damage:h.dmg,lv:h.lv,box:h.box,hs:h.hs,bs:h.bs,kx:h.kx,ky:h.ky,armor:h.armor,wb:h.wb})),armor:m.armor})),super:{name:en(c.sup.name),dmg:c.sup.dmg,len:c.sup.len,at:c.sup.at,ticks:c.sup.ticks,finish:c.sup.finish,lock:c.sup.lock,freeze:c.sup.freeze,box:c.sup.box}})}
function fixture(k,side=0,meter=100,dist=95){const f=[k,'mech'];if(side)f.reverse();const s=new G.Duel(f[0],f[1],{seed:17,training:true,time:60,meter});const a=s.f[side],v=s.f[1-side];a.man=v.man=true;a.x=(side?1:-1)*dist/2;v.x=-a.x;a.face=side?-1:1;v.face=-a.face;s.events=[];return {s,a,v,side}}
function execTest(k,expected,command,{side=0,dist=95,meter=100,guard=false,air=false,frames=260,hv=false}={}){
 const {s,a,v}=fixture(k,side,meter,dist);const ev=[],snap=[];let minimum=v.hp,maxCombo=0;
 const back=v.face>0?B.L:B.R;
 const step=input=>{s.step(...(side?[guard?back:0,input]:[input,guard?back:0]));minimum=Math.min(minimum,v.hp);maxCombo=Math.max(maxCombo,v.combo);for(const e of s.events)ev.push({frame:s.frame,type:e.type,i:e.i,id:e.id,name:e.name,hv:e.hv,dmg:e.dmg,el:e.el});s.events=[];};
 if(air){step(B.U);for(let i=0;i<8;i++)step(0)}
 for(const [m,n] of command)for(let i=0;i<n;i++)step(m);
 for(let i=0;i<frames;i++)step(0);
 const actions=ev.filter(e=>e.i===side&&['cast','swing','super','nometer','throw'].includes(e.type));
 const hits=ev.filter(e=>e.i===1-side&&['hit','block','superhit','throw','thrown'].includes(e.type));
 const act=expected==='super'?actions.some(e=>e.type==='super'):expected==='nometer'?actions.some(e=>e.type==='nometer'):actions.some(e=>e.id===expected&&(hv===false||e.hv));
 return {k,side,expected,hv,dist,guard,meter,air,activated:act,actions,hitEvents:hits.length,events:ev.filter(e=>['superhit','superend','block','hit','nometer','throw','wall','bounce','cast','swing','super'].includes(e.type)),damage:+(v.c.hp-minimum).toFixed(2),meterAfter:a.meter,maxCombo,end:a.st,phase:s.phase};
}
const simple=[['LP',B.LP],['LK',B.LK],['HP',B.HP],['HK',B.HK],['cLP',B.D|B.LP],['cLK',B.D|B.LK],['cHP',B.D|B.HP],['cHK',B.D|B.HK],['jLP',B.LP,true],['jLK',B.LK,true],['jHP',B.HP,true],['jHK',B.HK,true]];
for(const k of G.FTLIST){const c=G.CH[k];
 for(const [id,b,air] of simple)results.push(execTest(k,id,[[b,1]],{air,frames:80}));
 const mapped=c.bot.map((id,i)=>[id,[0,B.D,B.R,B.L][i]]).filter(([v,i],n,a)=>a.findIndex(q=>q[0]===v)===n);
 for(const [id,dir] of mapped){for(const heavy of [false,true]){results.push(execTest(k,id,[[dir|(heavy?B.SH:B.S),1]],{hv:heavy,frames:100}));const mirrored=dir===B.R?B.L:dir===B.L?B.R:dir;results.push(execTest(k,id,[[mirrored|(heavy?B.SH:B.S),1]],{side:1,hv:heavy,frames:100}));}}
 for(const heavy of [false,true])results.push(execTest(k,c.botAir[0],[[heavy?B.SH:B.S,1]],{air:true,hv:heavy,frames:120}));
 results.push(execTest(k,'super',[[B.X,1]],{dist:100,meter:100,frames:350}));
 results.push(execTest(k,'super',[[B.X,1]],{dist:100,meter:100,guard:true,frames:350}));
 results.push(execTest(k,'super',[[B.X,1]],{dist:900,meter:100,frames:350}));
 results.push(execTest(k,'nometer',[[B.X,1]],{dist:100,meter:40,frames:100}));
}
const out=process.argv[2];if(out){fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'move-manifest.json'),JSON.stringify(manifest,null,2));fs.writeFileSync(path.join(out,'rules-results.json'),JSON.stringify(results,null,2));}
for(const k of G.FTLIST){const a=results.filter(r=>r.k===k);console.log(k,a.length,'activated',a.filter(x=>x.activated).length,'failed',a.filter(x=>!x.activated).map(x=>[x.expected,x.side,x.hv,x.actions]),'sup',a.filter(r=>r.expected==='super').map(r=>({dmg:r.damage,guard:r.guard,dist:r.dist,hit:r.hitEvents,combo:r.maxCombo,after:r.meterAfter,end:r.end})))}

const okN=results.filter(x=>x.activated).length;console.log('出招',okN+'/'+results.length);process.exit(okN===results.length?0:1);
