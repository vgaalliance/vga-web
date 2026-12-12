/* ── The CORNER FILE (the dossier between rounds): what each row says ──
   DOM-free and DB-free, tested in test-corner.js. Drawn by corner-file.js.

   THE SAME FIVE STATS FOR EVERY FIGHTER (Castle, 2026-12-12): name, flag + division
   rank with P4P beside it, then record, the last three fights as boxes (newest
   first), KO wins, height, stance, and one highlight line. What nobody entered reads N/A; a
   row is never dropped. Reach is left out: half the fighters have none.

   · The boxes are the fights BEHIND THE RECORD ABOVE THEM: a pro's GFL fights
     are left out, or a 2-0 stands next to four boxes. A pro who has not fought
     as a pro yet shows the GFL record and the GFL fights, and both say GFL.
   · Many fights from before UBA are only a number in the record, not a row. When
     the record is all wins (or all losses) those fights are known anyway, so the
     empty boxes are filled. A mixed record is never guessed at: that box is N/A.
   · A No Contest and a cancelled bout are not results, so they get no box.
   · The highlight is the first of these that is true. The last one always is. */
(function(root, factory){
  if(typeof module==='object' && module.exports) module.exports=factory()
  else root.CORNERCORE=factory()
})(typeof self!=='undefined'?self:this, function(){
  const NAME={ lightweight:'Lightweight', middleweight:'Middleweight', light_heavyweight:'Light heavyweight', heavyweight:'Heavyweight' }
  const div=w=>NAME[w]||String(w||'').replace(/_/g,' ')
  const rec=(w,l,d)=>`${+w||0}-${+l||0}`+(+d>0?`-${+d}`:'')
  const cap=s=>s ? String(s).charAt(0).toUpperCase()+String(s).slice(1) : ''
  const feet=h=>+h>=36 && +h<=96 ? `${Math.floor(Math.round(+h)/12)}'${Math.round(+h)%12}"` : String(h||'').trim()
  const result=f=>/no contest|cancel/i.test(f.method||'') ? null : f.won===true ? 'W' : f.won===false ? 'L' : 'D'

  /* card    a fighter_cards row after RANKCORE.fix (rank, prev_rank, p4p, champ_divs …)
     fights  fighter_matches, newest first; opp_rank is the opponent's division place now
     o       { tonight, opp, event, title, titleDiv, gym } about the next fight and the gym */
  // the same three for everybody, N/A when nobody entered it: the card never changes size
  const facts=(c,ko)=>[['KO wins',ko],['Height',feet(c.height)||'N/A'],['Stance',cap(c.stance)||'N/A']]
  /* The overlay works the facts out itself, from the rest of the same message, so a
     control link still running an older file cannot change which rows show. One old
     enough to send no facts also sent its boxes oldest first. */
  function complete(d){
    const c=d.corner, form=c.facts ? c.form : (c.form||[]).slice().reverse().slice(0,3)
    while(form.length<3) form.push('N/A')
    return { ...c, form, facts:facts(d, c.ko || (+d.ko>0 ? String(+d.ko) : 'N/A')) }
  }
  function corner(card, fights, o){
    o=o||{}
    const am=card.level==='amateur', n=(+card.wins||0)+(+card.losses||0)+(+card.draws||0)
    const amN=(+card.am_wins||0)+(+card.am_losses||0)+(+card.am_draws||0)
    const gfl=!am && n===0 && amN>0
    const mine=(fights||[]).filter(f=>!f.off_record && result(f) && (f.bout_level==='amateur')===(am||gfl))
    let run=0; while(mine[run] && result(mine[run])==='W') run++
    const form=mine.slice(0,3).map(result), [W,L,D]=(gfl?[card.am_wins,card.am_losses,card.am_draws]:[card.wins,card.losses,card.draws]).map(x=>+x||0)
    // KOs: a 0 is only said when every win is on file. Wins carried in from before UBA
    // came without their KOs, so for those a 0 is not known to be true.
    const won=mine.filter(f=>result(f)==='W'), kos=gfl ? won.filter(f=>/^T?KO$/i.test(f.method||'')).length : +card.ko_wins||0
    const ko=kos>0 ? String(kos) : won.length>=W ? '0' : 'N/A'
    const only=W&&!L&&!D ? 'W' : L&&!W&&!D ? 'L' : null
    while(only && form.length<Math.min(3,W+L)) form.push(only)
    while(form.length<3) form.push('N/A')
    const best=mine.filter(f=>result(f)==='W' && +f.opp_rank>0).sort((a,b)=>a.opp_rank-b.opp_rank)[0]
    const up=card.rank && card.prev_rank ? card.prev_rank-card.rank : 0
    const belts=card.champ_divs||[]
    const defends=belts.length && (!o.titleDiv || belts.includes(o.titleDiv))
    const highlight =
        o.tonight && o.title ? (defends ? 'Defends the title tonight' : 'Title shot tonight')
      : n===0 && o.tonight   ? (am ? 'First GFL fight tonight' : 'Pro debut tonight')
      : !(+card.losses) && +card.wins>1 ? (am ? 'Unbeaten in GFL' : 'Unbeaten as a pro')
      : run>=3               ? `${run} wins in a row`
      : up>=2                ? `Up ${up} spots to #${card.rank}`
      : best                 ? `Beat #${best.opp_rank} ${best.opponent_name}`
      : o.gym                ? (/\bgym\b/i.test(o.gym) ? `Trains at ${o.gym}` : `Trains at ${o.gym} gym`)
      : o.opp                ? (o.tonight ? `Tonight vs ${o.opp}` : `Next vs ${o.opp}`)
      : 'discord.gg/uba'
    return {
      name: card.display_name, country: card.country||null, champ: belts.length>0,
      tag: belts.length ? belts.map(div).join(' & ')+' champion' : card.rank ? `#${card.rank} ${div(card.rank_weight_class)}` : div(card.weight_class),
      p4p: card.p4p ? `#${card.p4p} P4P` : '',
      record: gfl ? rec(card.am_wins,card.am_losses,card.am_draws) : rec(card.wins,card.losses,card.draws),
      recordLabel: gfl ? 'GFL record' : 'Record',
      form, formLabel: gfl ? 'GFL fights' : 'Recent fights',
      ko, facts: facts(card, ko),
      highlight }
  }
  // a name of several words goes on two lines, split where the halves are closest in length
  function lines(name){
    const n=String(name||'').trim(), w=n.split(/\s+/); let out=[n], best=1e9
    if(w.length>1 && n.length>12) for(let i=1;i<w.length;i++){
      const a=w.slice(0,i).join(' '), b=w.slice(i).join(' '), m=Math.max(a.length,b.length)
      if(m<best){ best=m; out=[a,b] } }
    return out
  }
  return { corner, complete, lines }
})
