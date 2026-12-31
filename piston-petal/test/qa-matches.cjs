// node test/qa-matches.cjs [輸出資料夾]：QA 報告的 36 場電腦對打（九人 × 四級，對機師）。沒打完或出錯就 exit 1
const path=require('path'),fs=require('fs');
for(const p of ['sim','ai','fx','duel/rules','duel/kit','duel/flow','duel/core','i18n','fighters/mech-data','fighters/mech','fighters/kohane-data','fighters/kohane-poses','fighters/kohane-rig','fighters/kohane','fighters/crew','fighters/kits']) require('../js/'+p+'.js');
const G=globalThis.G, results=[];
for(const k of G.FTLIST)for(const lv of [0,1,2,3]){
 const s=new G.Duel(k,'mech',{seed:17+lv,time:60,meter:40}); const a=new G.DuelAI(s,0,lv),b=new G.DuelAI(s,1,lv);let t=0,err=null,maxCombo=0,superCount=0,rounds=0;const casts={};
 try{for(;t<18000 && s.phase!=='done' && s.phase!=='over';t++){
 s.step(a.next(),b.next());for(const e of s.events){if(e.type==='super')superCount++;if(e.type==='round')rounds++;if(e.type==='cast')casts[e.id]=(casts[e.id]||0)+1;}s.events=[];
 for(const f of s.f){maxCombo=Math.max(maxCombo,f.combo);if(!Number.isFinite(f.hp)||!Number.isFinite(f.x)||!Number.isFinite(f.y))throw Error('non-finite state');}
 }}catch(e){err=String(e)}
 results.push({k,lv,t,phase:s.phase,round:s.round,win:s.wins,err,maxCombo,superCount,rounds,casts});
}
const out=process.argv[2];if(out){fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'match-results.json'),JSON.stringify(results,null,2));}console.log(results.map(r=>[r.k,r.lv,r.t,r.phase,r.round,r.win,r.err,r.maxCombo,r.superCount].join('\t')).join('\n'))

const good=results.filter(r=>!r.err&&(r.phase==='done'||r.phase==='over')).length;console.log('打完',good+'/'+results.length);process.exit(good===results.length?0:1);
