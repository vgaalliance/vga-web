/* ── THE CORNER FILE: the dossier, as drawn between rounds ─────────────────
   What it says is corner-core.js; this only draws it and moves it. Loaded by
   overlay.html as its own file so that a mistake in here cannot take the other
   pop-ups down: if it is missing or throws, the overlay draws the old name bar.
   Flush with the left edge. Slim rows of one fixed height, hung from the top, so
   nothing above the last rows shifts from one fighter to the next.
   The way out is the way in played backwards, a little faster. */
window.CORNER=(()=>{
  const FONT="https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,600;0,700;0,900;1,900&display=swap"
  const link=document.createElement('link'); link.rel='stylesheet'; link.href=FONT; document.head.append(link)
  const css=document.createElement('style'); css.textContent=`
#cfile{position:fixed;left:0;top:231px;width:560px;z-index:6;pointer-events:none;display:none;gap:5px;transform:perspective(1300px) rotateY(9deg);transform-origin:left center}
#cfile.on{display:grid}
#cfile>*{position:relative;transform-origin:0 50%;padding:0 30px 0 44px;display:flex;align-items:center;justify-content:space-between;overflow:hidden;font-family:'Barlow Condensed',sans-serif;
 border-top:1px solid rgba(255,255,255,.3);border-bottom:1px solid rgba(255,255,255,.14);background:linear-gradient(80deg,rgba(0,229,255,.16),rgba(155,48,255,.34) 45%,rgba(255,255,255,.12)),rgba(50,19,108,.92)}
#cfile.champ>*{background:linear-gradient(80deg,rgba(255,206,84,.26),rgba(255,170,60,.12) 45%,rgba(255,255,255,.1)),rgba(66,20,118,.94)}
#cfile .cf-name{height:136px}#cfile .cf-tag{height:52px;gap:14px}#cfile .cf-row{height:56px}
#cfile .cf-edge{position:absolute;top:0;bottom:0;right:0;width:8px;background:linear-gradient(180deg,#00e5ff,#9b30ff,#ff33cc);box-shadow:0 0 18px rgba(204,102,255,.85)}
#cfile.champ .cf-edge{background:linear-gradient(180deg,#fff1c2,#ffce54,#f0932c);box-shadow:0 0 20px rgba(255,206,84,.9)}
#cfile .cf-nm{font-weight:900;font-style:italic;text-transform:uppercase;color:#fff;white-space:nowrap;line-height:.98;text-shadow:.035em 0 0 #ff33cc,-.035em 0 0 rgba(0,229,255,.9),0 0 26px rgba(155,48,255,.6)}
#cfile.champ .cf-nm{text-shadow:.035em 0 0 #f0932c,-.035em 0 0 rgba(255,241,194,.75),0 0 26px rgba(255,180,60,.55)}
#cfile .cf-nm i{display:inline-block;font-style:inherit;white-space:pre}#cfile .cf-ln{display:block;overflow:hidden;padding:0 .08em;margin-left:-.08em;width:max-content}
#cfile .cf-tag{font-weight:900;line-height:1;letter-spacing:.03em;text-transform:uppercase;white-space:nowrap;background:#f5f0ff;border:0;color:#22104a}
#cfile.champ .cf-tag{background:linear-gradient(80deg,#f0a92c,#ffce54 55%,#ffe9a8);color:#2b1600}
#cfile .cf-tag span{display:flex;align-items:center;flex:none}#cfile .cf-tag img{width:47px;height:28px;object-fit:cover;flex:none;margin-right:14px}
#cfile .cf-l{font-weight:600;font-size:29px;line-height:1;letter-spacing:.06em;text-transform:uppercase;color:#e2d2ff;white-space:nowrap}
#cfile .cf-row b{font-weight:900;font-size:44px;line-height:1;color:#fff;white-space:nowrap;text-transform:none;letter-spacing:.02em}
#cfile .cf-pips{display:flex}#cfile .cf-pip{display:inline-flex;width:46px;height:40px;align-items:center;justify-content:center;font-weight:900;font-size:28px;line-height:1;color:#fff;background:#77689a;margin-left:5px}
#cfile .cf-pip.W{background:#1fb866}#cfile .cf-pip.L{background:#d63355}#cfile .cf-pip.na{background:rgba(255,255,255,.16);color:#e2d2ff;font-weight:700;font-size:23px}
#cfile .cf-high b{font-weight:700;letter-spacing:normal;line-height:1.1}
/* the two cards that sit in this corner without taking turns wait until it has gone */
body.cfile-on #odds{opacity:0 !important}`; document.head.append(css)
  const box=document.createElement('div'); box.id='cfile'; document.body.append(box)
  // the faces are asked for now, not on the first press, so the first one is measured in the real font
  const fonts=()=>Promise.all(["italic 900 40px","900 40px","700 40px","600 40px"].map(f=>document.fonts.load(f+" 'Barlow Condensed'"))).catch(()=>{})
  link.onload=fonts

  const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
  function draw(d){
    const flag=d.country&&window.VGA_flagUrl?window.VGA_flagUrl(d.country,160):null
    box.classList.toggle('champ',!!d.champ)
    box.innerHTML=`<div class="cf-name"><div class="cf-nm">${CORNERCORE.lines(d.name).map(l=>`<span class="cf-ln">${[...l].map(k=>`<i>${esc(k)}</i>`).join('')}</span>`).join('')}</div><span class="cf-edge"></span></div>
<div class="cf-tag"><span>${flag?`<img src="${esc(flag)}" alt="" onerror="this.remove()">`:''}${esc(d.tag)}</span><span>${esc(d.p4p)}</span></div>
<div class="cf-row"><span class="cf-l">${esc(d.recordLabel)}</span><b>${esc(d.record)}</b></div>
<div class="cf-row"><span class="cf-l">${esc(d.formLabel)}</span><span class="cf-pips">${(d.form||[]).map(r=>`<span class="cf-pip ${r==='N/A'?'na':esc(r)}">${esc(r)}</span>`).join('')}</span></div>
${(d.facts||[]).map(([l,v])=>`<div class="cf-row"><span class="cf-l">${esc(l)}</span><b>${esc(v)}</b></div>`).join('')}
<div class="cf-row cf-high"><b>${esc(d.highlight)}</b><span class="cf-edge"></span></div>`
    const fit=(el,w,z,min,h)=>{ el.style.fontSize=z+'px'; while((w()>484||(h&&el.offsetHeight>h))&&z>min) el.style.fontSize=(--z)+'px' }
    const q=s=>box.querySelector(s), nm=q('.cf-nm'), tag=q('.cf-tag'), hi=q('.cf-high b')
    fit(nm,()=>Math.max(...[...nm.querySelectorAll('.cf-ln')].map(l=>l.offsetWidth)),124,28,128)
    fit(tag,()=>tag.children[0].offsetWidth+tag.children[1].offsetWidth+(d.p4p?16:0),32,19)
    fit(hi,()=>hi.offsetWidth,38,20)
  }

  const M={
    bar:[{clipPath:'inset(0 calc(100% - 10px) 100% 0)',filter:'brightness(3.5)'},{offset:.42,clipPath:'inset(0 calc(100% - 10px) 0% 0)',filter:'brightness(3)'},{clipPath:'inset(0 0% 0% 0)',filter:'brightness(1)'}],
    slide:[{transform:'translateX(-104%)',filter:'brightness(2)'},{transform:'none',filter:'brightness(1)'}],
    let:[{transform:'translateY(105%) skewX(-18deg)'},{transform:'none'}],
    up:[{transform:'translateY(115%)'},{transform:'none'}],
    flip:[{transform:'scaleY(0)',filter:'brightness(3)'},{transform:'none',filter:'brightness(1)'}],
    fade:[{opacity:0},{opacity:1}] }
  // [what, move, starts at, takes, gap between each]
  const STEPS=[['.cf-name','bar',0,560],['.cf-nm i','let',240,420,20],['.cf-tag','slide',340,420],['.cf-row','slide',420,420,60],['.cf-pip','flip',760,260,70]]
  const OUT=.55
  let anims=[], up=false, gen=0, timer=null
  function play(dir){
    anims.forEach(a=>a.cancel()); anims=[]
    const l=STEPS.flatMap(([s,m,at,d,gap=0])=>[...box.querySelectorAll(s)].map((e,n)=>[e,M[m],at+n*gap,d]))
    const end=Math.max(...l.map(x=>x[2]+x[3]))
    for(const [e,fr,at,d] of l){
      const kf=dir>0?fr:fr.map(k=>k.offset!=null?{...k,offset:1-k.offset}:k).reverse()
      anims.push(e.animate(kf,{duration:dir>0?d:d*OUT,delay:dir>0?at:(end-at-d)*OUT,easing:dir>0?'cubic-bezier(.16,1,.3,1)':'cubic-bezier(.6,0,.9,.35)',fill:'both'})) }
    return dir>0?end:end*OUT
  }
  const wait=ms=>new Promise(r=>setTimeout(r,ms))
  async function hide(){
    clearTimeout(timer)
    if(!up) return
    up=false; const me=++gen
    await wait(play(-1)+30)
    if(me!==gen) return                       // another fighter was fired while this one left
    box.classList.remove('on'); document.body.classList.remove('cfile-on')
  }
  async function show(d,hold){
    const me=++gen; clearTimeout(timer)
    if(up){ up=false; await wait(play(-1)+60); if(me!==gen) return }   // the other fighter leaves first
    await Promise.race([fonts(),wait(1200)]); if(me!==gen) return
    box.classList.add('on'); document.body.classList.add('cfile-on'); up=true
    draw(d); play(1)
    timer=setTimeout(hide,hold||14000)
  }
  return { show, hide, isUp:()=>up, box }
})()
