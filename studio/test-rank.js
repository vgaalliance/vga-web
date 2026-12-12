// node studio/test-rank.js: the cases are the real UBA Toronto (17) card.
const R=require('./rank-core.js')
let n=0,bad=0
const eq=(a,b,m)=>{ n++; if(JSON.stringify(a)!==JSON.stringify(b)){ bad++; console.log('✗',m,'\n   got',JSON.stringify(a),'want',JSON.stringify(b)) } }
const d=(s,wc,rank,level='pro')=>({scope:'weight_class',weight_class:wc,rank,fighter_slug:s,level})
const p=(s,rank)=>({scope:'overall',weight_class:null,rank,fighter_slug:s,level:'pro'})
const belt=(s,wc,o={})=>({kind:'weight_class',is_interim:false,weight_class:wc,level:'pro',holder_slug:s,...o})
const ix=R.index(
  [d('jaybocka','middleweight',1),d('iron','light_heavyweight',6),d('two','heavyweight',2),d('two','middleweight',9),
   d('kid','lightweight',3,'amateur'),p('jaybocka',9),p('tynado',3),p('bing',11)],
  [belt('tynado','middleweight'),belt('bing',null,{kind:'special'}),belt('tmp','heavyweight',{is_interim:true}),
   belt('kam','middleweight'),belt('kam','light_heavyweight'),belt('am','lightweight',{level:'amateur'})])
const f=(slug,o={})=>R.fix({slug,level:'pro',weight_class:'middleweight',rank:14,is_champion:false,...o},ix)
eq([f('jaybocka').rank,f('jaybocka').p4p],[1,9],'division place first, pound for pound beside it')
eq([f('gone').rank,f('gone').p4p],[null,null],'an old place from the card never survives')
eq([f('tynado').rank,f('tynado').p4p,f('tynado').is_champion,f('tynado').champ_divs],[null,3,true,['middleweight']],'a champion has no division number')
eq([f('bing',{is_champion:true}).is_champion,f('bing').p4p],[false,11],'the BMF belt is not a division belt')
eq(f('tmp').is_champion,false,'an interim belt is not the champion')
eq(f('kam').champ_divs,['middleweight','light_heavyweight'],'a double champion keeps both')
eq([f('iron').rank,f('iron').rank_weight_class],[6,'light_heavyweight'],'ranked in a division that is not their own')
eq([f('two').rank,f('two').rank_weight_class],[9,'middleweight'],'ranked in two: their own division speaks')
eq(f('kid').rank,null,'a pro never wears an amateur place')
eq(f('kid',{level:'amateur',weight_class:'lightweight'}).rank,3,'an amateur has their own ladder')
eq(f('am').is_champion,false,'an amateur belt is not a pro belt')
eq(f('JAYBOCKA ').rank,1,'slug case and spaces do not matter')
eq([R.fix({slug:'jaybocka',rank:9,is_champion:true},null).rank,R.fix({slug:'x',is_champion:true},null).is_champion],[null,false],'lists unreadable: no rank, never an old one')
eq(R.fix(null,ix),null,'no card, no crash')
eq(R.fix({slug:'up',level:'pro'},R.index([{...d('up','lightweight',9),prev_rank:11}],[])).prev_rank,11,'the place before this one rides along')
;(async()=>{
  let calls=0,fail=true
  const sb={from:t=>({select:async()=>{calls++;return fail?{data:null,error:{message:'down'}}:{data:t==='rankings_public'?[d('a','heavyweight',4)]:[],error:null}}})}
  console.warn=()=>{}
  eq((await R.fixAll(sb,[{slug:'a',rank:9}]))[0].rank,null,'a failed read shows nothing'); fail=false
  eq((await R.fixAll(sb,[{slug:'a',rank:9}]))[0].rank,4,'and is tried again on the next press')
  const c=calls; await R.fixAll(sb,[{slug:'a'}]); eq(calls,c,'a good read is shared')
  // no graphic may go back to printing the card's own rank
  const fs=require('fs')
  for(const g of ['control.html','overlay.html','vo-highlight.html','fan-cam.html','vertical.html','rankings-at-stake.html']){
    const s=fs.readFileSync(__dirname+'/'+g,'utf8')
    eq([/src="rank-core\.js(\?v=\d+)?"/.test(s),s.includes('RANKCORE.')],[true,true],g+' reads its ranks and belts through rank-core.js')
  }
  console.log(bad?`\n${bad} of ${n} FAILED`:`rank: ${n} assertions passed`); process.exit(bad?1:0)
})()
