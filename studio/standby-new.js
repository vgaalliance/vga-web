/* STANDBY FX — the corner file's motion for full boards.
   A board is a list of pieces in reading order. In: each piece opens off the left edge.
   Out: the same list run backwards at a little over half the time, last piece first.
   Only transform, clip-path, opacity and filter move, so nothing re-lays-out. */
window.FX=(()=>{
const IN='cubic-bezier(.16,1,.3,1)',OUT='cubic-bezier(.6,0,.9,.35)'
const K={
 door:[{transform:'perspective(1500px) rotateY(88deg)',opacity:0,filter:'brightness(1.8)'},{offset:.08,opacity:1},{transform:'perspective(1500px) rotateY(0deg)',opacity:1,filter:'brightness(1)'}],
 bar:[{clipPath:'inset(0 calc(100% - 12px) 100% 0)',filter:'brightness(2)'},{offset:.4,clipPath:'inset(0 calc(100% - 12px) 0% 0)',filter:'brightness(1.8)'},{clipPath:'inset(-30% -8% -30% -8%)',filter:'brightness(1)'}],
 wide:[{clipPath:'inset(-10% 100% -10% 0)',filter:'brightness(2)'},{clipPath:'inset(-10% -4% -10% -4%)',filter:'brightness(1)'}],
 slide:[{translate:'-70px 0',opacity:0,filter:'brightness(2)'},{translate:'0 0',opacity:1,filter:'brightness(1)'}],
 rise:[{translate:'0 26px',opacity:0},{translate:'0 0',opacity:1}],
 let:[{transform:'translateY(105%) skewX(-18deg)'},{transform:'none'}],
 walkL:[{translate:'-620px 0',opacity:0},{offset:.15,opacity:1},{translate:'0 0',opacity:1}],
 walkR:[{translate:'620px 0',opacity:0},{offset:.15,opacity:1},{translate:'0 0',opacity:1}],
 pop:[{scale:'2.2',opacity:0},{scale:'1',opacity:1}],
 line:[{transform:'scale(0,.03)',filter:'brightness(4)'},{offset:.45,transform:'scale(1,.03)',filter:'brightness(4)'},{transform:'none',filter:'brightness(1)'}],
 fade:[{opacity:0},{opacity:1}]}
/* the body of each board, in reading order. [selector, move, starts at ms, ms each, ms between] */
const B={
 card:[['.fk','bar',200,600],['.fkr.m .fkf:not(.r) img','walkL',420,640],['.fkr.m .fkf.r','fade',420,400],['.fkr.m .fkn,.fkr.m .fkv','slide',520,380,70],['.fks','wide',640,400,160],['.fkr:not(.m)','door',600,460,85],['.fkp','slide',900,380]],
 cshome:[['.csh-when','slide',240,400],['.csh-rules>*:not(.lad),.lad>*','door',340,440,60],['.csh-up .fig.l','walkL',420,680],['.csh-up .fig.r','walkR',420,680],['.csh-up .x','pop',760,360],['.csh-up .lab','rise',520,400],['.csh-card>*:not(.csh-slots),.csh-slots>*','door',560,440,60]],
 gymwar:[['.gw-when','slide',240,400],['.gw-hero','bar',320,620],['.gw-hero .ph.a','walkL',520,680],['.gw-hero .ph.b','walkR',520,680],['.gw-hero .x','pop',860,340],['.gw-f','door',640,460,70],['.gw-ph','slide',420,400],['.gw-row','door',480,440,55],['.gw-foot','slide',860,400]],
 bets:[['#bbBody>*','door',380,460,60]],
 poster:[['.fan img','walkL',320,700,90],['.card-vid','walkR',420,700],['.promo-cap','rise',800,360]],
 prize:[['.bn','door',280,520,110],['.bn .bv','slide',560,380,110],['.prize-shot','door',320,620],['.prize-side>*:not(.prize-awards)','slide',460,420,60],['.prow','door',680,440,70]],
 announce:[['.an','bar',240,600,120],['.an img','walkL',420,700,120],['.an .w>*','slide',600,380,45],['.an>svg','pop',760,340,80],['.ahk','slide',900,360],['.ah','door',980,480,110],['.ah svg','pop',1160,320,110]],
 ubarank:[['.tcol','bar',300,600,90],['.plr','rise',520,320,'col']],
 gflrank:[['.tcol','bar',300,600,90],['.plr','rise',520,320,'col']],
 rosters:[['.tcol','bar',300,600,60],['.plr','rise',520,320,'col']],
 champs:[['.rc','bar',260,620,110],['.rc img','walkL',440,700,110],['.rc .w>*','slide',720,380,50]],
 p4p:[['.p4prow','door',320,440,40]],
 fotm:[['.fmp','bar',240,640],['.fmp img','walkL',400,760],['.fmn','bar',440,560],['.fmn>*','slide',640,380,70],['.fmw','wide',760,440],['.fmt>*','door',820,460,90],['.fotm-name','bar',560,520]],
 next3:[['.nx','bar',240,640,140],['.nx img','walkL',420,720,140],['.nx .w>*','slide',640,380,50]],
 nextev:[['.cdate','slide',300,380],['.cbout','door',380,480,60]],
 callouts:[['.cc img','door',300,520,90]],
 chat:[['.ch-foot','slide',760,380]],
 cards:[['.sethead','slide',280,400],['.sart-c','door',360,480,45]],
 cardwall:[['.cwslot','door',320,620,110],['.cw-cap','rise',800,360]],
 cta:[['.ctarow>div','wide',320,520,120],['.ctastat','door',620,460,90]],
 standings:[['.conf-h','slide',280,380,60],['.srow','door',360,460,50]],
 playoff:[['.conf-h','slide',280,380,60],['.porow','door',360,440,45],['#poSwing>*','bar',720,480]],
 bracket:[['.bk-h','rise',280,360,30],['.bk-m','door',340,440,50],['.bk-nights,.bk-note','rise',820,360]],
 schedule:[['.lrow','door',320,460,60],['.pow','bar',440,560],['.powk','door',620,460,80]],
 teamvs:[['.side.l','walkL',300,640],['.side.r','walkR',300,640],['.mid','pop',640,360]],
 vsrosters:[['.vsrteam','bar',300,560,120],['.vsrbox','door',480,420,35]],
}
const HEAD=[['.eyebrow,.csh-head .eyebrow,.gw-eye,.bb-eye,.cdate','slide',0,380],['.title,.csh-title,.gw-title,.bb-title','bar',0,560],['.fxl','let',220,400,16]]
const q=(s,el)=>[...el.querySelectorAll(s)].filter(e=>e.offsetWidth||e.offsetHeight)
let slow=1
/* titles are cut into letters once, on the way up, and put back after */
function letters(el){ el.querySelectorAll('.title,.csh-title,.gw-title,.bb-title .t1').forEach(t=>{ if(t.dataset.cut||t.children.length) return
  t.dataset.cut=1; const words=t.textContent.split(' ')
  t.innerHTML=words.map(w=>`<span style="display:inline-block;overflow:hidden;vertical-align:bottom;padding:.06em .09em 0;margin:-.06em -.09em 0">${[...w].map(c=>`<i class="fxl" style="display:inline-block;font-style:inherit">${c.replace('<','&lt;')}</i>`).join('')}</span>`).join(' ') }) }
function list(el,id){ letters(el); const out=[]
 const hn=HEAD.length; [...HEAD,...(B[id]||[])].forEach(([s,m,at0,d,gap=0],li)=>{ const es=q(s,el), at=li<hn?at0:Math.max(0,at0-200)
  const g=gap==='col'?24:Math.min(gap,es.length>1?560/(es.length-1):gap)
  es.forEach((e,i)=>{ const n=gap==='col'?[...e.parentElement.children].indexOf(e):i; if(id!=='nextev'||!(s.includes('.cdate')&&m==='slide'&&at0===300)) out.push([e,m,at+n*g,d]) }) })
 return out }
const run=(e,m,d,delay,dir)=>{ if(m==='door'||m==='line') e.style.transformOrigin='0 50%'
 const fr=dir>0?K[m]:K[m].map(k=>({...k,...(k.offset!=null?{offset:1-k.offset}:{})})).reverse()
 return e.animate(fr,{duration:d*slow,delay:delay*slow,easing:dir>0?IN:OUT,fill:'both'}) }
/* cyan and pink ghosts that snap together behind a cut-out */
function ghosts(el,list,dir){ const an=[]; if(dir<0) return an
 for(const [e,m,at,d] of list){ if(!m.startsWith('walk')) continue
  const im=e.tagName==='IMG'?e:e.querySelector('img'); if(!im||im.closest('.fan')) continue
  for(const [c,x] of [['#00e5ff',-70],['#ff33cc',70]]){ const g=document.createElement('div'); g.className='fxgh'
   const cs=getComputedStyle(im); g.style.cssText=`position:absolute;left:${im.offsetLeft}px;top:${im.offsetTop}px;width:${im.offsetWidth}px;height:${im.offsetHeight}px;background:${c};pointer-events:none;-webkit-mask:url(${im.src}) ${cs.objectPosition}/${cs.objectFit==='fill'?'100% 100%':cs.objectFit} no-repeat;mask:url(${im.src}) ${cs.objectPosition}/${cs.objectFit==='fill'?'100% 100%':cs.objectFit} no-repeat;mix-blend-mode:screen`
   im.after(g); const base=e.tagName==='IMG'?(m==='walkL'?-620:620):0
   const a=g.animate([{transform:`translateX(${base+x}px)`,opacity:.9},{offset:.55,transform:`translateX(${x*.35}px)`,opacity:.8},{transform:'none',opacity:0}],{duration:(d+160)*slow,delay:at*slow,easing:IN,fill:'both'}); a.finished.then(()=>g.remove()).catch(()=>g.remove()); an.push(a) } }
 return an }
const total=l=>Math.max(0,...l.map(x=>x[2]+x[3]))
const D={ /* DOORS: the corner file */
 in(el,id,after){ const l=list(el,id).map((x,i,a)=>after&&x[0].matches('.eyebrow,.gw-eye,.bb-eye,.title,.csh-title,.gw-title,.bb-title,.fxl')?[x[0],x[1],x[2]+120,x[3]]:x); return {an:[...l.map(([e,m,at,d])=>run(e,m,d,at,1)),...ghosts(el,l,1)],ms:total(l)} },
 out(el,id){ const l=list(el,id),T=total(l),k=Math.min(.5,620/T); return {an:l.map(([e,m,at,d])=>run(e,m,d*k,(T-at-d)*k,-1)),ms:T*k} } }
/* the next page of a board that has several: each slot shuts and the next one opens in its place */
const page=(a,b)=>({an:[...a.map((e,i)=>run(e,'door',240,i*90,-1)),...b.map((e,i)=>run(e,'door',500,200+i*90,1))],ms:700+(b.length-1)*90})
return {D,page,q} })();


/* ══ STANDBY, THE NEW LOOK (2026-12-12) ═══════════════════════════════════
   Sits on top of standby.html and replaces a handful of its functions: the two
   that bring a board up and down, and the five boards that were redrawn. Every
   other board keeps its own code and only gets new colours (standby-new.css).
   UBA nights only; on any other night, and with ?look=old on the link, every
   original function runs untouched. */
(()=>{
{ const p=new URLSearchParams(location.search); if(p.get('look')==='old'||p.get('card')==='old') return }
const stage=$('stage'), root=document.documentElement
const on=()=>!(root.dataset.series)
const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
const key=n=>String(n||'').trim().toLowerCase()
const OLD={ renderCard, renderChamps, renderFotm, renderNext, showView, hideView }

/* ── PEOPLE: photo and record by name, read once each ── */
const PPL=new Map()
async function people(names){
  const want=[...new Set(names.filter(Boolean))].filter(n=>!PPL.has(key(n)))
  if(want.length){
    const { data, error }=await sb.from('fighter_cards').select('display_name,profile_photo_url,wins:headline_wins,losses:headline_losses,draws:headline_draws').in('display_name',want)
    if(error) return            // asked again next time, never remembered as "nobody"
    want.forEach(n=>PPL.set(key(n),null)); (data||[]).forEach(f=>PPL.set(key(f.display_name),f))
  }
}
const who=n=>PPL.get(key(n))||null
const recLine=n=>{ const f=who(n); if(!f) return ''; const t=(f.wins||0)+(f.losses||0)+(f.draws||0); return t ? recOf(f) : 'Debut' }

/* ── CUT-OUTS: photos come with different amounts of empty space round the
   fighter, so each is trimmed to the fighter once. A photo that cannot be read
   is used as it is. `face` is the head and shoulders, square. ── */
const CUT=new Map()
function cut(url,face){
  if(!url) return Promise.resolve(null)
  const k=(face?'f ':'b ')+url; if(CUT.has(k)) return CUT.get(k)
  const p=new Promise(done=>{ const im=new Image(); im.crossOrigin='anonymous'
    im.onerror=()=>done(null)
    im.onload=()=>{ try{
      const s=Math.min(1,320/Math.max(im.naturalWidth,im.naturalHeight)), w=Math.max(1,Math.round(im.naturalWidth*s)), h=Math.max(1,Math.round(im.naturalHeight*s))
      const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d',{willReadFrequently:true}); x.drawImage(im,0,0,w,h)
      const d=x.getImageData(0,0,w,h).data, A=(i,j)=>d[(j*w+i)*4+3]>24
      let l=w,r=-1,t=h,b=-1
      for(let j=0;j<h;j++) for(let i=0;i<w;i++) if(A(i,j)){ if(i<l)l=i; if(i>r)r=i; if(j<t)t=j; if(j>b)b=j }
      if(r<0) return done(url)
      let sx=l/s, sy=t/s, sw=(r-l+1)/s, sh=(b-t+1)/s, W, H
      const o=document.createElement('canvas')
      if(face){ // the head: the middle of the top slice, a square a bit over a third of the height
        let a=w,z=-1; const lim=Math.min(b,t+Math.max(1,Math.round((b-t+1)*.12)))
        for(let j=t;j<=lim;j++) for(let i=l;i<=r;i++) if(A(i,j)){ if(i<a)a=i; if(i>z)z=i }
        const q=sh*.36, cx=((a+z+1)/2)/s; W=H=300; o.width=W; o.height=H
        o.getContext('2d').drawImage(im,cx-q/2,sy-q*.05,q,q,0,0,W,H)
      } else { const m=Math.min(1,900/sh); W=Math.round(sw*m); H=Math.round(sh*m); o.width=W; o.height=H; o.getContext('2d').drawImage(im,sx,sy,sw,sh,0,0,W,H) }
      o.toBlob(bl=>done(bl?URL.createObjectURL(bl):url),'image/webp',.9)
    }catch(e){ done(url) } }
    im.src=url })
  CUT.set(k,p); p.then(u=>{ if(!u) CUT.delete(k) }); return p
}
// pictures land after the words: a board is never held back by a photo. One that
// lands while its board is arriving simply appears in its place.
function fill(box){ box.querySelectorAll('img[data-p]').forEach(async im=>{
  const u=await cut((who(im.dataset.p)||{}).profile_photo_url, im.dataset.f==='1')
  if(!im.isConnected) return
  if(u) im.src=u; else { im.style.display='none'; const n=im.nextElementSibling; if(n&&n.classList.contains('none')) n.hidden=false } }) }
const pic=(n,cls='')=>`<img data-p="${esc(n)}"${cls?` class="${cls}"`:''} alt=""><span class="none" hidden>${esc((String(n).trim()[0]||'?').toUpperCase())}</span>`
// long names get smaller, never cut and never over the next thing
function fit(box,sel){ box.querySelectorAll(sel).forEach(e=>{ e.style.fontSize=''; const p=e.parentElement; if(!p.clientWidth) return
  let f=parseFloat(getComputedStyle(e).fontSize), min=f*.45; const over=()=>e.scrollWidth>p.clientWidth+1||p.scrollWidth>p.clientWidth+1
  while(over() && f>min){ f-=2; e.style.fontSize=f+'px' } }) }
/* ── ANNOUNCEMENT: UBA 17's main event beside its name, and "Tonight" on the day.
   The board itself is static in standby.html, so a failed read costs the two
   fighters and nothing else. ── */
window.annFill=async function(){ try{
  const { data:evs }=await sb.from('events_public').select('id,name,event_date').ilike('name','UBA%17%').limit(1)
  const e=(evs||[])[0]; if(!e) return
  const day=d=>new Date(d).toLocaleDateString('en-US',{timeZone:'America/New_York'})
  $('annWhen').textContent=day(e.event_date)===day(Date.now())?'Tonight':'Sat · Dec 12'
  const { data }=await sb.from('event_matches').select('fighter_a_name,fighter_b_name,card_segment,bout_number').eq('event_id',e.id).order('bout_number')
  const l=(data||[]).filter(b=>b.fighter_a_name&&b.fighter_b_name), m=l.find(b=>(b.card_segment||'main_card')==='main_card')||l[0]
  if(!m) return
  const s=m.fighter_a_name+' vs '+m.fighter_b_name; if($('annMain').textContent===s) return
  await people([m.fighter_a_name,m.fighter_b_name])
  later('announce',()=>{ $('annMain').textContent=s; $('annPics').innerHTML=pic(m.fighter_a_name,'p1')+pic(m.fighter_b_name,'p2')
    $('annPics').querySelectorAll('.none').forEach(x=>x.remove()); fill($('annPics')) })
}catch(e){} }
annFill()          // read at load, so the fighters are already there on the first press

const FIT={ card:['#cardContent','.fkn b'], champs:['#champContent','.w .big'], fotm:['#fotmContent','.fmn .big,.fmt b'], next3:['#nextContent','.w .big,.w .m b'] }
const fitView=id=>{ const f=FIT[id]; if(!f||!on()) return; fit(document.querySelector(f[0]),f[1]); if(id==='card') fitTitle() }
// the event name stops short of the date beside it
function fitTitle(){ if(!$('v-card').classList.contains('nc')) return
   const t=$('cardTitle'), d=$('cardDate'); t.style.cssText='white-space:nowrap;width:max-content'; if(!d.offsetWidth) return
  let f=84; while(t.offsetWidth>1240-d.offsetWidth-30&&f>40) t.style.fontSize=(f-=2)+'px' }

const NEW={
/* ── THE FIGHT CARD ── */
async renderCard(ev,bouts,filter,scored){
  OLD.renderCard(ev,bouts,filter,scored)          // heading, CUR and the results it keeps
  const my=NEW._c=(NEW._c||0)+1
  const uba=lgOfName(ev.name)==='UBA'; $('v-card').classList.toggle('nc',uba)   // a GFL card keeps its own list
  if(!uba){ $('cardTitle').style.cssText=''; return }
  const won=(ev.id&&WINS[ev.id])||{}
  let open=(bouts||[]).map(b=>{ const t=b.match_id&&won[b.match_id]; return t?{...b,winner_corner:t.w,method:t.w?t.m:null}:b }).filter(b=>b.fighter_a_name&&b.fighter_b_name)
  if(filter&&filter!=='all') open=open.filter(b=>(b.card_segment||'main_card')===filter)
  const box=$('cardContent')
  if(!open.length){ box.innerHTML='<div class="fk"><div class="fksoon">Card soon</div></div>'; return }
  const seg=b=>b.card_segment||'main_card'
  const tiers=SEGS.filter(([k])=>open.some(b=>seg(b)===k))
  const rows=tiers.length>1 ? tiers.flatMap(([k,l],i)=>[...(i?[l]:[]),...open.filter(b=>seg(b)===k)]) : open
  const fights=rows.filter(r=>typeof r!=='string'), lead=(!filter||filter==='all'||filter==='main_card') ? fights[0] : null
  const cap=t=>{ const s=String(t||'').replace(/_/g,' ').toLowerCase(); return s.charAt(0).toUpperCase()+s.slice(1) }
  const draw=()=>{
    const n=fights.length-(lead?1:0), strips=rows.length-fights.length
    const h=Math.max(44,Math.min(82,Math.floor((800-(lead?163:0)-strips*48)/Math.max(1,n))-5))
    box.innerHTML=`<div class="fk${h<60?' slim':''}" style="--h:${h}px;--f:${Math.round(Math.min(46,h*.6))}px">`+rows.map(b=>{
      if(typeof b==='string') return `<div class="fks">${esc(cap(b))}</div>`
      const w=winOf(b), m=(w&&b.method)?METHOD(b.method):'', cls=c=>w?(w===c?' win':' lose'):'', big=b===lead
      const wc=b.off_record?'Off record':cap(b.weight_class), under=b.is_title_fight?(wc?wc+' title':(b.title_name||'Title fight')):wc
      const side=(n,c,r)=>`<span class="fkn${r}${cls(c)}"><b>${esc(n)}</b><small>${esc(recLine(n))}</small></span>`
      const face=(n,c,r)=>`<span class="fkf${r}${cls(c)}"><img data-p="${esc(n)}" data-f="1" alt=""></span>`
      return `<div class="fkr${big?' m':''}${b.is_title_fight?' t':''}${w?' done':''}${scored&&b.match_id===scored&&w?' hit':''}">${face(b.fighter_a_name,'a','')}${side(b.fighter_a_name,'a','')}<span class="fkv"><b>${esc(m||'VS')}</b><small>${esc(under)}</small></span>${side(b.fighter_b_name,'b',' r')}${face(b.fighter_b_name,'b',' r')}</div>`
    }).join('')+'</div>'
    const done=fights.filter(winOf).length
    if(done) box.innerHTML+=`<div class="fkp"><span>discord.gg/uba</span><span>${done} of ${fights.length} done</span></div>`
    fill(box); fitView('card')
  }
  draw()
  const names=fights.flatMap(b=>[b.fighter_a_name,b.fighter_b_name]), missing=names.some(n=>!PPL.has(key(n)))
  if(missing){ await people(names); if(my===NEW._c&&on()) later('card',draw) }
},
/* ── CHAMPIONS ── */
async renderChamps(champs,bmf){
  const my=NEW._h=(NEW._h||0)+1
  const all=[...UBA_DIVS.map(([w,l])=>{ const c=champIn(champs,w); return {d:l==='LIGHT HEAVY'?'Light heavyweight':l.charAt(0)+l.slice(1).toLowerCase(),c} }),
             ...(bmf||[]).map(b=>({d:/bmf/i.test(b.name||'')?'BMF':b.name,c:b,k:'bmf'}))]
  await people(all.map(x=>x.c&&x.c.display_name)); if(my!==NEW._h||!on()) return
  const box=$('champContent')
  later('champs',()=>{ box.innerHTML=`<div class="rcs${all.length>4?' five':''}">`+all.map(({d,c,k})=>`<div class="rc g ${c?'au':''} ${k||''}">${c?pic(c.display_name):''}<div class="sh"></div><div class="w"><span class="dv">${esc(d)}</span><span class="big">${c?esc(c.display_name):'Vacant'}</span><span class="rec">${c&&recOf(c)?esc(recOf(c))+'<small>Pro record</small>':'&nbsp;'}</span></div></div>`).join('')+'</div>'
    fill(box); fitView('champs') })
},
/* ── FIGHTER OF THE MONTH: the original reads and draws, this re-lays what it drew ── */
async renderFotm(f,champs,p4){
  await OLD.renderFotm(f,champs,p4)
  const box=$('fotmContent'); if(!f||!on()||!box.classList.contains('hero')) return
  await people([f.name])
  const tx=s=>(box.querySelector(s)||{}).textContent||''
  const stats=[...box.querySelectorAll('.fotm-stat')].map(s=>[s.querySelector('b').textContent,s.querySelector('span').textContent])
  const c=champs.find(x=>x.display_name===f.name), nick=tx('.fotm-nick').replace(/[“”]/g,'')
  const low=s=>s.charAt(0)+s.slice(1).toLowerCase()
  // no "champ" word anywhere: a champion is told by gold alone (Castle)
  const rank=((p4||[]).find(r=>r.fighter_name===f.name)||{}).rank
  const tiles=stats.filter(([v,l])=>l!=='DIVISION'||!c).map(([v,l])=>l==='CHAMPION'?(rank?['#'+rank,'Pound for pound']:[cap1(c.weight_class).replace('Light Heavyweight','Light heavy'),'Division']):[v,low(l)]).slice(0,3)
  later('fotm',()=>{ box.className='fotmx'
    box.innerHTML=`<div class="fm${f.tag?'':' notag'}"><div class="fmp g au">${pic(f.name)}</div><div class="fms"><div class="fmn g">${nick?`<span class="nk">${esc(nick)}</span>`:''}<span class="big">${esc(f.name)}</span></div>${f.tag?`<div class="fmw"><span>${esc(f.tag)}</span></div>`:''}<div class="fmt">${tiles.map(([v,l])=>`<div class="g"><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join('')}</div></div></div>`
    fill(box); fitView('fotm') })
},
/* ── WHAT'S NEXT ── */
async renderNext(evs){
  const my=NEW._n=(NEW._n||0)+1
  if(!evs||!evs.length){ OLD.renderNext(evs||[]); return }
  const mains=await Promise.all(evs.map(async e=>{ const { data }=await sb.from('event_matches').select('*').eq('event_id',e.id).order('bout_number')
    const l=(data||[]).filter(b=>b.fighter_a_name&&b.fighter_b_name); return l.find(b=>(b.card_segment||'main_card')==='main_card')||l[0]||null }))
  if(mains[0]) await people([mains[0].fighter_a_name,mains[0].fighter_b_name])
  if(my!==NEW._n||!on()) return
  const day=d=>new Date(d).toLocaleDateString('en-US',{timeZone:'America/New_York',weekday:'long',month:'short',day:'numeric'}).replace(',','')
  const when=d=>day(d)===day(Date.now())?'Tonight':day(d)
  const box=$('nextContent')
  later('next3',()=>{ box.innerHTML=`<div class="nxs${evs.length<2?' one':''}">`+evs.slice(0,3).map((e,i)=>{ const m=mains[i]
    return `<div class="nx g${i?' s':''}">${!i&&m?pic(m.fighter_a_name,'p1')+pic(m.fighter_b_name,'p2'):''}<div class="sh"></div><div class="w"><span class="t">${esc(when(e.event_date))}</span><span class="big">${esc(e.name)}</span><span class="m">${m?`<b>${esc(m.fighter_a_name)} vs ${esc(m.fighter_b_name)}</b>`:'Card to be announced'}</span></div></div>` }).join('')+'</div>'
    box.querySelectorAll('.none').forEach(x=>x.remove()); fill(box); fitView('next3') })
}}

/* A board that is arriving is never redrawn under its own entrance: the redraw
   waits for the pieces to land. */
let busy={ id:null, until:0 }
function later(id,fn){ const ms=busy.id===id?busy.until-performance.now():0; ms>0 ? setTimeout(()=>later(id,fn),ms+30) : fn() }

const ARGS={}
for(const k of ['renderCard','renderChamps','renderFotm','renderNext'])
  window[k]=(...a)=>{ ARGS[k]=a; return (on()?NEW:OLD)[k](...a) }
function dress(){ const n=on(); if(stage.classList.contains('new')===n) return
  $('cardTitle').style.cssText=''; $('v-card').classList.remove('nc')
  stage.classList.toggle('new',n); ['v-champs','v-fotm','v-next3'].forEach(i=>$(i).classList.toggle('rx',n))
  $('nextContent').className=n?'':'list'; $('champContent').className=n?'':'beltlist'
  for(const k in ARGS) Promise.resolve((n?NEW:OLD)[k](...ARGS[k])).catch(()=>{}) }
new MutationObserver(dress).observe(root,{attributes:true,attributeFilter:['data-series']})
dress()

/* ── MOTION ── */
let outEnd=0, pend=null
const live=new Map()      // view -> what its running motion needs undone
const uncut=el=>el.querySelectorAll('[data-cut]').forEach(t=>{ if(t.querySelector('.fxl')) t.textContent=t.textContent; delete t.dataset.cut })
function settle(el){ const r=live.get(el); if(!r) return; live.delete(el); clearTimeout(r.t); r.an.forEach(a=>a.cancel()); el.querySelectorAll('.fxgh').forEach(g=>g.remove()); uncut(el) }
function play(el,dir,after){ settle(el); const id=el.id.slice(2); let r
  try{ r=dir>0?FX.D.in(el,id,after):FX.D.out(el,id) }catch(e){ console.warn('[standby] motion',e); settle(el); return 0 }
  const o={ an:r.an, t:setTimeout(()=>settle(el),r.ms+(dir>0?260:0)) }; live.set(el,o); return r.ms }
window.hideView=function(el){
  if(!on()||el.id==='v-recap') return OLD.hideView(el)
  if(!el.classList.contains('on')) return
  settle(el)
  const r=el.getBoundingClientRect(), p=el.parentElement.getBoundingClientRect(), k=p.width/el.parentElement.offsetWidth||1
  const ms=play(el,-1)
  Object.assign(el.style,{position:'absolute',top:(r.top-p.top)/k+'px',left:(r.left-p.left)/k+'px',width:r.width/k+'px'})
  el.classList.remove('on'); el.classList.add('out'); syncPromo()
  outEnd=Math.max(outEnd,performance.now()+ms)
  // the timer that settles the motion also takes the board off, in one go: no frame
  // where the pieces are put back while the board is still up
  clearTimeout(el._voutT); const o=live.get(el); if(o) clearTimeout(o.t)
  el._voutT=setTimeout(()=>{ el.classList.remove('out'); el.style.position=el.style.top=el.style.left=el.style.width=''; settle(el) },ms)
}
window.showView=function(el){
  if(!el) return
  clearTimeout(pend)
  if(!on()||el.id==='v-recap') return OLD.showView(el)
  const go=()=>{ settle(el); OLD.showView(el); el.style.visibility='hidden'
    // two beats, so a board that measures itself as it opens has finished
    pend=setTimeout(()=>{ el.style.visibility=''; if(!el.classList.contains('on')) return
      const id=el.id.slice(2); fitView(id); const ms=play(el,1,after); busy={ id, until:performance.now()+ms+260 } },30) }
  const wait=outEnd-performance.now()-140, after=wait>0
  after ? pend=setTimeout(go,wait) : go()
}
const _hideAll=document.querySelectorAll.bind(document)
// 'off' pressed while a board is still waiting its turn: it must not come up
const oldShow=show
window.show=function(v,...a){ clearTimeout(pend); _hideAll('.view').forEach(e=>{ if(e.style.visibility==='hidden'&&e.classList.contains('on')){ e.classList.remove('on'); e.style.visibility='' } }); return oldShow(v,...a) }

/* ── CALLOUTS: the last two weeks, the posts as they were bought, three columns a
   page. A page stays until the deck's Callouts button is pressed again, or 25s. ── */
const CO_LONG=25000, W3=573, H3=790, GAP=22
const RUDE=/\b(shi+t?|ass|bih|hoe|fuck\w*|fkn|bitch\w*|pussy|puss|cum|dick|whooped|gay|sybau|bath water|butt|scum|ahh)\b/i
$('v-callouts').classList.add('cox')
let pages=[[]], sig='', LIST=[]
function coLay(){
  const t=((CUR&&CUR.bouts)||[]).map(b=>[key(b.fighter_a_name),key(b.fighter_b_name)].sort().join('|'))
  const ok=LIST.filter(c=>!coBad.has(c.image_url)), hot=c=>t.includes([key(c.buyer_name),key(c.target_name)].sort().join('|'))
  const cols=[]; let open=null
  for(const c of [...ok.filter(hot),...ok.filter(c=>!hot(c))]){ const im=coImgs.get(c.image_url), w=im&&im.naturalWidth, h=im&&im.naturalHeight; if(!w) continue
    const tall=Math.min(H3,W3*h/w)
    if(w/h<1.15){ cols.push([c]); continue }
    if(!open||open.h+GAP+tall>H3){ open={h:tall,l:[c]}; cols.push(open.l) } else { open.l.push(c); open.h+=GAP+tall } }
  const out=[]; for(let i=0;i<cols.length;i+=3) out.push(cols.slice(i,i+3))
  return out.length?out:[[]]
}
const nPages=()=>Math.max(1,pages.length)   // standby.html's coPages is a const: it cannot be swapped, so nothing here calls it
window.coStep=()=>{ if(nPages()>1) coPaint((coAt+1)%nPages()) }
window.coDots=()=>{ $('coDots').innerHTML='' }
window.loadCallouts=async function(){ try{
  const { data, error }=await sb.from('callouts_public').select('id,buyer_name,target_name,message,image_url,posted_at')
    .gte('posted_at',new Date(Date.now()-14*864e5).toISOString()).order('posted_at',{ascending:false}).limit(60)
  if(error||!Array.isArray(data)) return
  const next=data.filter(c=>c&&c.image_url&&!RUDE.test(c.message||'')), s=next.map(c=>c.id).join()
  if(s===sig) return
  await Promise.all(next.map(c=>Promise.race([coPreload(c.image_url),new Promise(r=>setTimeout(r,20000))])))
  sig=s; LIST=next; CO=next; pages=coLay(); if(coAt>=pages.length) coAt=0; coLayout()
}catch(e){} }
const pageEl=p=>{ const d=document.createElement('div'); d.className='cp'+(pages[p].length<3?' few':''); d.innerHTML=pages[p].map(c=>`<div class="cc">${c.map(x=>`<img src="${esc(x.image_url)}" alt="${esc((x.buyer_name||'')+' calls out '+(x.target_name||''))}">`).join('')}</div>`).join(''); return d }
window.coPaint=function(p){
  if(!pages[p]||!pages[p].length) return false
  const box=$('coBox'); box.className='co-box'
  let wrap=box.querySelector('.cps'); const was=coLive&&wrap&&[...wrap.querySelectorAll('.cp')].pop()
  if(!wrap){ box.innerHTML='<div class="cps"></div>'; wrap=box.firstChild }
  const nu=pageEl(p)
  if(was&&coSince){ settle($('v-callouts')); wrap.querySelectorAll('.cp').forEach(x=>{ if(x!==was) x.remove() }); wrap.append(nu)
    const r=FX.page([...was.querySelectorAll('img')],[...nu.querySelectorAll('img')])
    setTimeout(()=>{ was.remove() },r.ms); Promise.all(r.an.map(a=>a.finished)).then(()=>r.an.forEach(a=>a.cancel())).catch(()=>{}) }
  else { wrap.innerHTML=''; wrap.append(nu) }
  coAt=p; coSince=Date.now(); return true
}
const arm=()=>{ clearTimeout(coTimer); coTimer=setTimeout(()=>{ if(coLive){ coStep(); arm() } },CO_LONG) }
window.coCycle=function(){
  if(!$('v-callouts').classList.contains('on')){ clearTimeout(coTimer); coTimer=null
    if(coLive&&CO.length&&Date.now()-coSince>5000) coAt=(coAt+1)%nPages()
    coLive=false; return }
  if(coLive) return
  if(pages.length) pages=coLay()
  coSince=0; coPaint(coAt%nPages()); coLive=true; arm()
}
window.coNext=()=>{ coStep(); if(coLive) arm() }
loadCallouts()
})()
