/* ── A fighter's RANK and BELT, for every graphic that prints one ──
   Tested in test-rank.js. One rule, one file, because it was fixed screen by
   screen before and came back on the screens nobody had opened.

   fighter_cards gives two fields that are easy to misread:
   · `rank` is the POUND-FOR-POUND place, never the division one. It also keeps
     a fighter's LAST place after they drop off the list. Printed as "Ranked",
     it put the #1 middleweight on air as #9.
   · `is_champion` is true for ANY belt. The BMF holder has it too, and read as
     a division champion they take the division from whoever really holds it.

   So rank comes from rankings_public (the newest list only), belts from
   titles_public, and fix() writes them over the card:
     rank              place in the division, or null (a champion has none)
     prev_rank         their place on the list before this one, or null
     p4p               pound-for-pound place, or null when not on the list
     rank_weight_class the division they are ranked in (not always their own)
     is_champion       holds a full division belt at their own level
     champ_divs        which divisions, because a fighter can hold two
   A pro is only ever matched with the pro lists, an amateur with theirs.
   If the lists cannot be read, the graphic shows NO rank. Never an old one. */
(function(root, factory){
  if(typeof module==='object' && module.exports) module.exports=factory()
  else root.RANKCORE=factory()
})(typeof self!=='undefined'?self:this, function(){
  const lvl = v => v==='amateur' ? 'amateur' : 'pro'
  const key = (level, slug) => lvl(level)+'|'+String(slug||'').trim().toLowerCase()

  function index(rankings, titles){
    const ix={ div:new Map(), p4p:new Map(), belts:new Map() }
    for(const r of rankings||[]){
      if(!r.fighter_slug || !(+r.rank>0)) continue
      const k=key(r.level, r.fighter_slug)
      if(r.scope==='overall') ix.p4p.set(k, +r.rank)
      else if(r.scope==='weight_class'){
        if(!ix.div.has(k)) ix.div.set(k, [])
        ix.div.get(k).push({ rank:+r.rank, prev:+r.prev_rank||null, wc:r.weight_class })
      }
    }
    for(const t of titles||[]){
      if(t.kind!=='weight_class' || t.is_interim || !t.holder_slug) continue
      const k=key(t.level, t.holder_slug)
      ix.belts.set(k, [...(ix.belts.get(k)||[]), t.weight_class])
    }
    return ix
  }

  // writes the true values over a fighter_cards row (which must carry slug and level)
  function fix(card, ix){
    if(!card) return card
    const none={ rank:null, prev_rank:null, p4p:null, rank_weight_class:null, is_champion:false, champ_divs:[] }
    if(!ix) return Object.assign(card, none)
    const k=key(card.level, card.slug), belts=ix.belts.get(k)||[]
    const own=(ix.div.get(k)||[]).slice().sort((a,b)=>
      (b.wc===card.weight_class)-(a.wc===card.weight_class) || a.rank-b.rank)[0]
    return Object.assign(card, none, {
      p4p: ix.p4p.get(k)||null, is_champion: belts.length>0, champ_divs: belts,
      rank: !belts.length && own ? own.rank : null,
      prev_rank: !belts.length && own ? own.prev : null,
      rank_weight_class: belts[0] || (own ? own.wc : null) })
  }

  // One read shared by everything on the page, kept a minute. A failed read is
  // not kept: the next press tries again.
  let held=null, at=0
  async function load(sb){
    if(held && Date.now()-at<60e3) return held
    at=Date.now()
    const mine=held=(async()=>{
      const [r,t]=await Promise.all([
        sb.from('rankings_public').select('level,scope,weight_class,rank,prev_rank,fighter_slug'),
        sb.from('titles_public').select('kind,is_interim,weight_class,level,holder_slug')])
      if(r.error||t.error||!r.data||!t.data) throw new Error((r.error||t.error||{}).message||'no data')
      return index(r.data, t.data)
    })().catch(e=>{ console.warn('[ranks] could not read the rankings, showing no rank:', e.message)
      if(held===mine) held=null
      return null })
    return mine
  }
  async function fixAll(sb, cards){
    const ix=await load(sb)
    for(const c of cards||[]) fix(c, ix)
    return cards
  }
  return { index, fix, load, fixAll }
})
