/* THE FIGHT CARD ON STANDBY (2026-12-12): the see-through card, and how it comes and goes.
   Every other screen in standby.html is left exactly as it is. ?card=old turns this off.

   The motion is the corner file's.
   A board is a list of pieces in reading order. In: each piece opens off the left edge.
   Out: the same list run backwards at a little over half the time, last piece first.
   Only transform, clip-path, opacity and filter move, so nothing re-lays-out. */
const CARDFX=(()=>{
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
return {D} })();


(()=>{
if(new URLSearchParams(location.search).get('card')==='old') return
const el=$('v-card'), root=document.documentElement
const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
const key=n=>String(n||'').trim().toLowerCase()
const OLD={ renderCard, showView, hideView }
// A UBA card on a UBA night. GFL, Contender and Underground keep the card they have.
let league='UBA'
const isNew=()=>!root.dataset.series && league==='UBA'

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
  if(u) im.src=u; else im.style.display='none' }) }
// long names get smaller, never cut and never over the next thing
function fit(box,sel){ box.querySelectorAll(sel).forEach(e=>{ e.style.fontSize=''; const p=e.parentElement; if(!p.clientWidth) return
  let f=parseFloat(getComputedStyle(e).fontSize), min=f*.45; const over=()=>e.scrollWidth>p.clientWidth+1||p.scrollWidth>p.clientWidth+1
  while(over() && f>min){ f-=2; e.style.fontSize=f+'px' } }) }
const fitAll=()=>{ if(!isNew()) return; fit($('cardContent'),'.fkn b'); fitTitle() }
// the event name stops short of the date beside it
function fitTitle(){ const t=$('cardTitle'), d=$('cardDate'); t.style.cssText='white-space:nowrap;width:max-content'; if(!d.offsetWidth) return
  let f=84; while(t.offsetWidth>1240-d.offsetWidth-30&&f>40) t.style.fontSize=(f-=2)+'px' }


let turn=0
async function card(ev,bouts,filter,scored){
  OLD.renderCard(ev,bouts,filter,scored)          // heading, CUR and the results it keeps
  const my=++turn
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
    fill(box); fitAll()
  }
  draw()
  const names=fights.flatMap(b=>[b.fighter_a_name,b.fighter_b_name]), missing=names.some(n=>!PPL.has(key(n)))
  if(missing){ await people(names); if(my===turn&&isNew()) later(draw) }
}

/* A card that is arriving is never redrawn under its own entrance: the redraw
   waits for the pieces to land. */
let busy=0, pend=null, args=null, run=null
function later(fn){ const ms=busy-performance.now(); ms>0 ? setTimeout(()=>later(fn),ms+30) : fn() }
function dress(){ const n=isNew(); if(el.classList.contains('nc')===n) return false
  settle(); el.classList.toggle('nc',n); $('cardTitle').style.cssText=''; turn++; return true }
window.renderCard=function(ev,...a){ args=[ev,...a]; league=lgOfName(ev&&ev.name); dress()
  return isNew() ? card(ev,...a) : OLD.renderCard(ev,...a) }
new MutationObserver(()=>{ if(dress() && args) window.renderCard(...args) }).observe(root,{attributes:true,attributeFilter:['data-series']})
dress()

/* ── MOTION ── */
function settle(){ if(!run) return; const r=run; run=null; clearTimeout(r.t); r.an.forEach(a=>a.cancel())
  el.querySelectorAll('.fxgh').forEach(g=>g.remove())
  el.querySelectorAll('[data-cut]').forEach(t=>{ if(t.querySelector('.fxl')) t.textContent=t.textContent; delete t.dataset.cut }) }
function play(dir){ settle(); let r
  try{ r=dir>0?CARDFX.D.in(el,'card'):CARDFX.D.out(el,'card') }catch(e){ console.warn('[standby] card motion',e); return 0 }
  run={ an:r.an, t:dir>0?setTimeout(settle,r.ms+260):0 }; return r.ms }
let gone=0
window.hideView=function(v){
  if(v!==el) return OLD.hideView(v)
  clearTimeout(pend)
  if(!isNew()) { el.style.visibility=''; return OLD.hideView(v) }
  if(!el.classList.contains('on')) return
  if(el.style.visibility==='hidden'){ el.classList.remove('on'); el.style.visibility=''; syncPromo(); return }   // never got up
  settle()
  const r=el.getBoundingClientRect(), p=el.parentElement.getBoundingClientRect(), k=p.width/el.parentElement.offsetWidth||1
  const ms=play(-1)
  Object.assign(el.style,{position:'absolute',top:(r.top-p.top)/k+'px',left:(r.left-p.left)/k+'px',width:r.width/k+'px'})
  el.classList.remove('on'); el.classList.add('out'); syncPromo()
  gone=performance.now()+ms
  clearTimeout(el._voutT)
  el._voutT=setTimeout(()=>{ el.classList.remove('out'); el.style.position=el.style.top=el.style.left=el.style.width=''; settle() },ms)
}
window.showView=function(v){
  if(v!==el || !isNew()) return OLD.showView(v)
  clearTimeout(pend)
  const go=()=>{ settle(); OLD.showView(el); el.style.visibility='hidden'
    // the screen before it fades most of the way out first, so the two never mix
    pend=setTimeout(()=>{ el.style.visibility=''; if(!el.classList.contains('on')) return
      fitAll(); busy=performance.now()+play(1)+260 }, document.querySelector('.view.out')?400:30) }
  const wait=gone-performance.now()
  wait>0 ? pend=setTimeout(go,wait+20) : go()
}
})()
